const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const logger = require('../utils/logger');
const xmlService = require('../services/xmlService');
const XLSX = require('xlsx');
const obraService = require('./../services/obraService');

// Configuración de multer para upload de archivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname).toLowerCase() || '.dat';
    cb(null, `mantenimientos-${uniqueSuffix}${ext}`);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB límite
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isXml = file.mimetype === 'text/xml' || file.mimetype === 'application/xml' || ext === '.xml';
    const isExcel =
      ext === '.xlsx' || ext === '.xls' ||
      file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
      file.mimetype === 'application/vnd.ms-excel';

    if (isXml || isExcel) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten archivos XML o Excel (.xlsx, .xls)'), false);
    }
  }
});

class UploadController {
  // Configurar multer para esta clase
  static getUploadMiddleware() {
    return upload.single('xmlFile');
  }

  // Subir y procesar archivo XML
  async subirArchivoXml(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No se proporcionó ningún archivo. Por favor, seleccione un archivo XML para subir.'
        });
      }

      logger.info(`Archivo recibido: ${req.file.originalname}`);

      // Validar archivo XML
      await xmlService.validarArchivoXml(req.file.path);

      // Procesar y guardar obras
      const resultado = await xmlService.procesarYGuardarObras(req.file.path);

      // Limpiar archivo temporal
      await this.limpiarArchivoTemporal(req.file.path);

      logger.info(`Archivo procesado exitosamente: ${resultado.exitosas} obras cargadas`);

      res.json({
        success: true,
        message: 'Archivo XML procesado exitosamente',
        data: {
          total: resultado.total,
          exitosas: resultado.exitosas,
          creadas: resultado.creadas || 0,
          actualizadas: resultado.actualizadas || 0,
          fallidas: resultado.fallidas,
          errores: resultado.errores
        }
      });
    } catch (error) {
      logger.error('Error en subirArchivoXml:', error);
      
      // Limpiar archivo temporal en caso de error
      if (req.file) {
        await this.limpiarArchivoTemporal(req.file.path);
      }

      const statusCode = error.message.includes('XML') || error.message.includes('XML inválido') ? 400 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message,
        detalles: error.message.split('\n').filter(line => line.trim() !== '')
      });
    }
  }

  // Subir y procesar archivo Excel
  async subirArchivoExcel(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ 
          success: false, 
          error: 'No se proporcionó ningún archivo. Por favor, seleccione un archivo Excel (.xlsx o .xls) para subir.' 
        });
      }

      logger.info(`Archivo Excel recibido: ${req.file.originalname}`);

      // Leer workbook
      let workbook;
      try {
        workbook = XLSX.readFile(req.file.path);
      } catch (error) {
        throw new Error(`No se pudo leer el archivo Excel. Verifique que el archivo no esté corrupto y que sea un formato válido (.xlsx o .xls). Error: ${error.message}`);
      }

      if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
        throw new Error('El archivo Excel no contiene hojas. Asegúrese de que el archivo tenga al menos una hoja con datos.');
      }

      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

      if (!rows || rows.length === 0) {
        throw new Error(`La hoja "${sheetName}" está vacía. El archivo debe contener al menos una fila de datos (sin contar el encabezado).`);
      }

      // Validar columnas requeridas
      const sample = rows[0];
      const required = ['ID', 'PLANTEL', 'NO. CONTRATO', 'ESTATUS DE OBRA'];
      const missing = [];
      const availableColumns = Object.keys(sample);
      
      for (const key of required) {
        if (!(key in sample)) {
          missing.push(key);
        }
      }
      
      if (missing.length > 0) {
        const mensaje = `Faltan las siguientes columnas requeridas: ${missing.join(', ')}.\n\n` +
          `Columnas encontradas: ${availableColumns.length > 0 ? availableColumns.join(', ') : 'Ninguna'}.\n\n` +
          `Columnas requeridas: ID, PLANTEL, NO. CONTRATO, ESTATUS DE OBRA.\n\n` +
          `Nota: Los nombres de las columnas deben coincidir exactamente.`;
        throw new Error(mensaje);
      }

      // Mapear filas a obras y contar problemas
      const obras = [];
      const filasOmitidas = [];
      
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const rowNum = i + 2; // +2 porque empieza en 0 y hay encabezado
        const obra = this.mapearFilaExcelAObra(row);
        
        if (obra) {
          obras.push(obra);
        } else {
          // Analizar por qué se omitió
          let razon = [];
          const id = row['ID'] || row['ID SIGEDE']; // Aceptar ambos nombres
          if (!id || id.toString().trim() === '') {
            razon.push('ID faltante');
          } else {
            const idStr = id.toString().trim();
            const idPattern = /^(OB|MT)-\d{4}$/;
            if (!idPattern.test(idStr)) {
              razon.push(`ID inválido: "${idStr}" (debe ser OB-XXXX o MT-XXXX)`);
            }
          }
          if (!row['NO. CONTRATO'] || row['NO. CONTRATO'].toString().trim() === '') {
            razon.push('NO. CONTRATO faltante');
          }
          if (!row['PLANTEL'] || row['PLANTEL'].toString().trim() === '') {
            razon.push('PLANTEL faltante');
          }
          if (!row['ESTATUS DE OBRA'] || row['ESTATUS DE OBRA'].toString().trim() === '') {
            razon.push('ESTATUS DE OBRA faltante');
          }
          
          if (filasOmitidas.length < 10) { // Mostrar máximo 10 ejemplos
            filasOmitidas.push({
              fila: rowNum,
              razones: razon.join(', ')
            });
          }
        }
      }

      if (obras.length === 0) {
        let mensaje = 'No se encontraron obras válidas en el archivo Excel.\n\n';
        mensaje += `Total de filas en el archivo: ${rows.length}\n`;
        mensaje += `Filas omitidas: ${rows.length}\n\n`;
        
        if (filasOmitidas.length > 0) {
          mensaje += `Ejemplos de filas omitidas:\n`;
          filasOmitidas.forEach(f => {
            mensaje += `- Fila ${f.fila}: ${f.razones}\n`;
          });
          mensaje += '\n';
        }
        
        mensaje += `Todas las filas deben tener:\n`;
        mensaje += `- ID con formato válido (OB-XXXX o MT-XXXX)\n`;
        mensaje += `- PLANTEL con valor\n`;
        mensaje += `- NO. CONTRATO con valor\n`;
        mensaje += `- ESTATUS DE OBRA con valor`;
        
        throw new Error(mensaje);
      }

      const resultado = await obraService.procesarObrasMasivas(obras);

      // Limpiar archivo temporal
      await this.limpiarArchivoTemporal(req.file.path);

      // Preparar mensaje con detalles
      let mensaje = 'Archivo Excel procesado exitosamente.';
      if (filasOmitidas.length > 0) {
        mensaje += ` Nota: ${rows.length - obras.length} fila(s) fueron omitidas por datos incompletos o inválidos.`;
      }

      res.json({
        success: true,
        message: mensaje,
        data: {
          total: rows.length,
          procesadas: obras.length,
          omitidas: rows.length - obras.length,
          exitosas: resultado.exitosas,
          creadas: resultado.creadas || 0,
          actualizadas: resultado.actualizadas || 0,
          fallidas: resultado.fallidas,
          errores: resultado.errores,
          ...(filasOmitidas.length > 0 && { filasOmitidas: filasOmitidas.slice(0, 10) })
        }
      });
    } catch (error) {
      logger.error('Error en subirArchivoExcel:', error);
      if (req.file) {
        await this.limpiarArchivoTemporal(req.file.path);
      }
      res.status(400).json({ 
        success: false, 
        error: error.message,
        detalles: error.message.split('\n').filter(line => line.trim() !== '')
      });
    }
  }

  // Validar archivo Excel sin procesarlo
  async validarArchivoExcel(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ 
          success: false, 
          error: 'No se proporcionó ningún archivo. Por favor, seleccione un archivo Excel (.xlsx o .xls) para subir.' 
        });
      }

      // Intentar leer el archivo
      let workbook;
      try {
        workbook = XLSX.readFile(req.file.path);
      } catch (error) {
        throw new Error(`No se pudo leer el archivo Excel. Verifique que el archivo no esté corrupto y que sea un formato válido (.xlsx o .xls). Error: ${error.message}`);
      }

      if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
        throw new Error('El archivo Excel no contiene hojas. Asegúrese de que el archivo tenga al menos una hoja con datos.');
      }

      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
      
      if (!rows || rows.length === 0) {
        throw new Error(`La hoja "${sheetName}" está vacía. El archivo debe contener al menos una fila de datos (sin contar el encabezado).`);
      }

      // Validar columnas requeridas según DOC_PRUEBA.xlsx
      const sample = rows[0];
      const required = ['ID', 'PLANTEL', 'NO. CONTRATO', 'ESTATUS DE OBRA'];
      const missing = [];
      const availableColumns = Object.keys(sample);
      
      for (const key of required) {
        if (!(key in sample)) {
          missing.push(key);
        }
      }
      
      if (missing.length > 0) {
        const mensaje = `Faltan las siguientes columnas requeridas: ${missing.join(', ')}.\n\n` +
          `Columnas encontradas en el archivo: ${availableColumns.length > 0 ? availableColumns.join(', ') : 'Ninguna'}.\n\n` +
          `Columnas requeridas: ID, PLANTEL, NO. CONTRATO, ESTATUS DE OBRA.\n\n` +
          `Nota: Los nombres de las columnas deben coincidir exactamente (incluyendo mayúsculas, minúsculas y espacios).`;
        throw new Error(mensaje);
      }
      
      // Validar IDs: contar problemas
      let filasConIdValido = 0;
      let filasSinId = 0;
      let filasConIdInvalido = 0;
      const idsInvalidos = [];
      
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const id = row['ID'] || row['ID SIGEDE']; // Aceptar ambos nombres
        const rowNum = i + 2; // +2 porque empieza en 0 y hay encabezado
        
        if (!id || id.toString().trim() === '') {
          filasSinId++;
          continue;
        }
        
        let idStr = id.toString().trim();
        
        // Normalizar ID: aceptar OB-XXX, OB-XX, OB-X y normalizarlos a OB-XXXX
        const idMatch = idStr.match(/^(OB|MT)-(\d+)$/i);
        if (idMatch) {
          const prefix = idMatch[1].toUpperCase();
          const number = idMatch[2];
          if (number.length <= 4) {
            idStr = `${prefix}-${number.padStart(4, '0')}`;
            filasConIdValido++;
          } else {
            filasConIdInvalido++;
            if (idsInvalidos.length < 5) {
              idsInvalidos.push(`Fila ${rowNum}: "${id.toString().trim()}" (más de 4 dígitos)`);
            }
          }
        } else {
          filasConIdInvalido++;
          if (idsInvalidos.length < 5) { // Mostrar máximo 5 ejemplos
            idsInvalidos.push(`Fila ${rowNum}: "${idStr}" (formato inválido)`);
          }
        }
      }
      
      if (filasConIdValido === 0) {
        let mensaje = 'No se encontraron filas con ID válido.\n\n';
        mensaje += `Problemas encontrados:\n`;
        mensaje += `- Filas sin ID: ${filasSinId}\n`;
        mensaje += `- Filas con ID inválido: ${filasConIdInvalido}\n\n`;
        
        if (idsInvalidos.length > 0) {
          mensaje += `Ejemplos de IDs inválidos:\n${idsInvalidos.join('\n')}\n\n`;
        }
        
        mensaje += `El ID debe tener el formato: OB-XXXX o MT-XXXX\n`;
        mensaje += `Donde XXXX son exactamente 4 dígitos (ej: OB-0001, OB-1234, MT-0001, MT-9999)`;
        
        throw new Error(mensaje);
      }

      // Validar que al menos una fila tenga datos válidos completos
      let validRows = 0;
      let filasInvalidas = [];
      const problemas = {
        sinCodigo: 0,
        sinNombre: 0,
        sinEstado: 0
      };
      
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const rowNum = i + 2;
        
        const obra = this.mapearFilaExcelAObra(row);
        if (obra) {
          validRows++;
        } else {
          // Analizar por qué es inválida
          if (!row['NO. CONTRATO'] || row['NO. CONTRATO'].toString().trim() === '') {
            problemas.sinCodigo++;
            if (filasInvalidas.length < 5) {
              filasInvalidas.push(`Fila ${rowNum}: falta "NO. CONTRATO"`);
            }
          }
          if (!row['PLANTEL'] || row['PLANTEL'].toString().trim() === '') {
            problemas.sinNombre++;
            if (filasInvalidas.length < 5) {
              filasInvalidas.push(`Fila ${rowNum}: falta "PLANTEL"`);
            }
          }
          if (!row['ESTATUS DE OBRA'] || row['ESTATUS DE OBRA'].toString().trim() === '') {
            problemas.sinEstado++;
            if (filasInvalidas.length < 5) {
              filasInvalidas.push(`Fila ${rowNum}: falta "ESTATUS DE OBRA"`);
            }
          }
        }
      }
      
      if (validRows === 0) {
        let mensaje = 'No se encontraron filas válidas en el archivo.\n\n';
        mensaje += `Problemas encontrados:\n`;
        if (problemas.sinCodigo > 0) mensaje += `- Filas sin "NO. CONTRATO": ${problemas.sinCodigo}\n`;
        if (problemas.sinNombre > 0) mensaje += `- Filas sin "PLANTEL": ${problemas.sinNombre}\n`;
        if (problemas.sinEstado > 0) mensaje += `- Filas sin "ESTATUS DE OBRA": ${problemas.sinEstado}\n\n`;
        
        if (filasInvalidas.length > 0) {
          mensaje += `Ejemplos de filas con problemas:\n${filasInvalidas.join('\n')}\n\n`;
        }
        
        mensaje += `Todas las filas deben tener: ID, PLANTEL, NO. CONTRATO y ESTATUS DE OBRA con valores válidos.`;
        
        throw new Error(mensaje);
      }

      // Advertencias si hay problemas pero también filas válidas
      let advertencias = [];
      if (filasSinId > 0) {
        advertencias.push(`${filasSinId} fila(s) sin ID serán omitidas`);
      }
      if (filasConIdInvalido > 0) {
        advertencias.push(`${filasConIdInvalido} fila(s) con ID inválido serán omitidas`);
      }
      const totalInvalidas = rows.length - validRows;
      if (totalInvalidas > 0 && validRows > 0) {
        advertencias.push(`${totalInvalidas} fila(s) serán omitidas por datos incompletos`);
      }

      await this.limpiarArchivoTemporal(req.file.path);
      
      const respuesta = { 
        success: true, 
        message: `Archivo Excel válido. ${validRows} fila(s) con datos válidos encontrada(s).`
      };
      
      if (advertencias.length > 0) {
        respuesta.advertencias = advertencias;
      }
      
      res.json(respuesta);
    } catch (error) {
      logger.error('Error en validarArchivoExcel:', error);
      if (req.file) {
        await this.limpiarArchivoTemporal(req.file.path);
      }
      res.status(400).json({ 
        success: false, 
        error: error.message,
        detalles: error.message.split('\n')
      });
    }
  }

  // Mapear fila de Excel a obra (basado en DOC_PRUEBA.xlsx)
  mapearFilaExcelAObra(row) {
    const get = (k) => {
      const value = row[k];
      if (value === undefined || value === null) return '';
      return value.toString().trim();
    };
    
    // Mapeo según estructura de DOC_PRUEBA.xlsx
    // ID es OBLIGATORIO y debe venir del archivo
    // Aceptar tanto "ID" como "ID SIGEDE" como nombre de columna
    let id = get('ID') || get('ID SIGEDE'); // ID del archivo (OB-0001, MT-0001, etc.)
    const codigo = get('NO. CONTRATO') || '';
    const nombre = get('PLANTEL') || '';
    const estado = get('ESTATUS DE OBRA') || '';
    
    // Validar campos requeridos (ID es obligatorio)
    if (!id || id.trim() === '') {
      return null; // Omitir filas sin ID
    }
    
    // Normalizar ID: aceptar OB-XXX, OB-XX, OB-X y normalizarlos a OB-XXXX
    id = id.trim();
    const idMatch = id.match(/^(OB|MT)-(\d+)$/i);
    if (!idMatch) {
      return null; // Omitir filas con ID inválido (debe ser OB-XXXX o MT-XXXX)
    }
    
    const prefix = idMatch[1].toUpperCase(); // OB o MT
    const number = idMatch[2];
    
    // Normalizar a 4 dígitos rellenando con ceros a la izquierda
    if (number.length > 4) {
      return null; // No aceptar números con más de 4 dígitos
    }
    const normalizedId = `${prefix}-${number.padStart(4, '0')}`;
    id = normalizedId;
    
    if (!codigo || !nombre || !estado) {
      return null;
    }
    
    const normalizarFecha = (v) => {
      if (!v || v === '') return null;
      // XLSX puede dar fechas como números (días desde 1899) o strings
      let d;
      if (typeof v === 'number') {
        d = XLSX.SSF.parse_date_code(v);
        if (!d) return null;
        const mm = String(d.m).padStart(2, '0');
        const dd = String(d.d).padStart(2, '0');
        return `${d.y}-${mm}-${dd}`;
      } else {
        const str = v.toString().trim();
        if (!str) return null;
        const dt = new Date(str);
        if (isNaN(dt.getTime())) return null;
        return dt.toISOString().split('T')[0];
      }
    };
    
    const normalizarNumero = (v) => {
      if (!v || v === '') return null;
      const num = typeof v === 'number' ? v : parseFloat(v);
      return isNaN(num) ? null : num;
    };
    
    return {
      id: id, // ID normalizado (obligatorio)
      codigo,
      nombre,
      estado,
      responsable: get('CONTRATISTA') || null,
      provincia: get('PROVINCIA') || null,
      municipio: get('MUNICIPIO') || null,
      nivel: get('NIVEL') || null,
      no_aula: normalizarNumero(get('NO. AULA')),
      observacion_legal: get('OBSERVACION LEGAL') || null,
      observacion_financiero: get('OBSERVACION FINANCIERO') || null,
      latitud: get('LATITUD') || null,
      longitud: get('LONGITUD') || null,
      distrito_minerd_sigede: get('DISTRITO MINERD SIGEDE') || null,
      fecha_inauguracion: normalizarFecha(get('FECHA INAUGURACION ')),
      // Campos opcionales que pueden no estar en el Excel
      fecha_inicio: null,
      fecha_fin_estimada: null,
      descripcion: null,
    };
  }

  // Obtener plantilla XML
  async obtenerPlantillaXml(req, res) {
    try {
      const plantilla = xmlService.generarPlantillaXml();
      
      res.setHeader('Content-Type', 'application/xml');
      res.setHeader('Content-Disposition', 'attachment; filename="plantilla-mantenimientos.xml"');
      res.send(plantilla);
    } catch (error) {
      logger.error('Error en obtenerPlantillaXml:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Obtener plantilla Excel (basada en DOC_PRUEBA.xlsx)
  async obtenerPlantillaExcel(req, res) {
    try {
      // Crear un libro con una hoja y encabezados según DOC_PRUEBA.xlsx
      const headers = [
        'ID',
        'PLANTEL',
        'CONTRATISTA',
        'NO. CONTRATO',
        'PROVINCIA',
        'MUNICIPIO',
        'NIVEL',
        'ESTATUS DE OBRA',
        'NO. AULA',
        'OBSERVACION LEGAL',
        'OBSERVACION FINANCIERO',
        'LATITUD',
        'LONGITUD',
        'DISTRITO MINERD SIGEDE',
        'FECHA INAUGURACION '
      ];

      const example = [{
        'ID': 'OB-0001', // OBLIGATORIO: Formato OB-XXXX o MT-XXXX
        'PLANTEL': 'AULA INICIAL C.E. EJEMPLO',
        'CONTRATISTA': 'EMPRESA CONTRATISTA SRL',
        'NO. CONTRATO': '0001-2024',
        'PROVINCIA': 'SANTO DOMINGO',
        'MUNICIPIO': 'SANTO DOMINGO ESTE',
        'NIVEL': 'BASICA',
        'ESTATUS DE OBRA': 'ACTIVA',
        'NO. AULA': 3,
        'OBSERVACION LEGAL': '',
        'OBSERVACION FINANCIERO': '',
        'LATITUD': '18.486058',
        'LONGITUD': '-69.931212',
        'DISTRITO MINERD SIGEDE': '01-01',
        'FECHA INAUGURACION ': ''
      }];

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(example, { header: headers });
      XLSX.utils.book_append_sheet(wb, ws, 'Mantenimientos');

      const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="plantilla-mantenimientos.xlsx"');
      return res.send(buffer);
    } catch (error) {
      logger.error('Error en obtenerPlantillaExcel:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // Validar archivo XML sin procesarlo
  async validarArchivoXml(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No se proporcionó ningún archivo'
        });
      }

      // Validar archivo XML
      await xmlService.validarArchivoXml(req.file.path);

      // Limpiar archivo temporal
      await this.limpiarArchivoTemporal(req.file.path);

      res.json({
        success: true,
        message: 'Archivo XML válido. El archivo tiene la estructura correcta y puede ser procesado.'
      });
    } catch (error) {
      logger.error('Error en validarArchivoXml:', error);
      
      // Limpiar archivo temporal en caso de error
      if (req.file) {
        await this.limpiarArchivoTemporal(req.file.path);
      }

      res.status(400).json({
        success: false,
        error: error.message,
        detalles: error.message.split('\n').filter(line => line.trim() !== '')
      });
    }
  }

  // Obtener historial de uploads
  async obtenerHistorialUploads(req, res) {
    try {
      // Esta funcionalidad se puede implementar con una tabla de historial
      // Por ahora retornamos un mensaje informativo
      res.json({
        success: true,
        message: 'Funcionalidad de historial en desarrollo',
        data: []
      });
    } catch (error) {
      logger.error('Error en obtenerHistorialUploads:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Exportar obras con filtros a Excel
  async exportarObras(req, res) {
    try {
      const {
        estado,
        responsable,
        search,
        provincia,
        municipio,
        nivel,
        fechaInauguracionDesde,
        fechaInauguracionHasta
      } = req.query;

      const filters = {};
      if (estado) filters.estado = estado;
      if (responsable) filters.responsable = responsable;
      if (search) filters.search = search;
      if (provincia) filters.provincia = provincia;
      if (municipio) filters.municipio = municipio;
      if (nivel) filters.nivel = nivel;
      if (fechaInauguracionDesde) filters.fechaInauguracionDesde = fechaInauguracionDesde;
      if (fechaInauguracionHasta) filters.fechaInauguracionHasta = fechaInauguracionHasta;

      const obras = await obraService.obtenerObrasParaExport(filters);

      const headers = [
        'ID',
        'NO. CONTRATO',
        'PLANTEL',
        'ESTATUS DE OBRA',
        'RESPONSABLE',
        'CONTRATISTA',
        'PROVINCIA',
        'MUNICIPIO',
        'NIVEL',
        'NO. AULA',
        'DESCRIPCION',
        'OBSERVACION LEGAL',
        'OBSERVACION FINANCIERO',
        'LATITUD',
        'LONGITUD',
        'DISTRITO MINERD SIGEDE',
        'FECHA INICIO',
        'FECHA FIN ESTIMADA',
        'FECHA INAUGURACION',
        'CREATED AT',
        'UPDATED AT'
      ];

      const rows = obras.map((obra) => {
        const formatDate = (value) => {
          if (!value) return '';
          const date = new Date(value);
          return Number.isNaN(date.getTime()) ? value : date.toISOString().split('T')[0];
        };

        return {
          'ID': obra.id || '',
          'NO. CONTRATO': obra.codigo || '',
          'PLANTEL': obra.nombre || '',
          'ESTATUS DE OBRA': obra.estado || '',
          'RESPONSABLE': obra.responsable || '',
          'CONTRATISTA': obra.responsable || '',
          'PROVINCIA': obra.provincia || '',
          'MUNICIPIO': obra.municipio || '',
          'NIVEL': obra.nivel || '',
          'NO. AULA': obra.no_aula ?? '',
          'DESCRIPCION': obra.descripcion || '',
          'OBSERVACION LEGAL': obra.observacion_legal || '',
          'OBSERVACION FINANCIERO': obra.observacion_financiero || '',
          'LATITUD': obra.latitud || '',
          'LONGITUD': obra.longitud || '',
          'DISTRITO MINERD SIGEDE': obra.distrito_minerd_sigede || '',
          'FECHA INICIO': formatDate(obra.fecha_inicio),
          'FECHA FIN ESTIMADA': formatDate(obra.fecha_fin_estimada),
          'FECHA INAUGURACION': formatDate(obra.fecha_inauguracion),
          'CREATED AT': formatDate(obra.created_at),
          'UPDATED AT': formatDate(obra.updated_at)
        };
      });

      let worksheet;
      if (rows.length === 0) {
        worksheet = XLSX.utils.aoa_to_sheet([headers]);
      } else {
        worksheet = XLSX.utils.aoa_to_sheet([headers]);
        XLSX.utils.sheet_add_json(worksheet, rows, { origin: 'A2', skipHeader: true, header: headers });
      }

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Obras');

      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

      const timestamp = new Date().toISOString().split('T')[0];
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="obras-export-${timestamp}.xlsx"`);
      return res.send(buffer);
    } catch (error) {
      logger.error('Error en exportarObras:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'No se pudo exportar la información'
      });
    }
  }

  // Limpiar archivo temporal
  async limpiarArchivoTemporal(filePath) {
    try {
      await fs.unlink(filePath);
      logger.info(`Archivo temporal eliminado: ${filePath}`);
    } catch (error) {
      logger.warn(`No se pudo eliminar archivo temporal ${filePath}:`, error.message);
    }
  }
}

module.exports = new UploadController();

