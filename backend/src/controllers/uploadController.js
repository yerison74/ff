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
          error: 'No se proporcionó ningún archivo'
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

      const statusCode = error.message.includes('XML inválido') ? 400 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message
      });
    }
  }

  // Subir y procesar archivo Excel
  async subirArchivoExcel(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, error: 'No se proporcionó ningún archivo' });
      }

      logger.info(`Archivo Excel recibido: ${req.file.originalname}`);

      // Leer workbook
      const workbook = XLSX.readFile(req.file.path);
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

      // Mapear filas a obras
      const obras = [];
      for (const row of rows) {
        const obra = this.mapearFilaExcelAObra(row);
        if (obra) obras.push(obra);
      }

      if (obras.length === 0) {
        throw new Error('No se encontraron obras válidas en el archivo Excel');
      }

      const resultado = await obraService.procesarObrasMasivas(obras);

      // Limpiar archivo temporal
      await this.limpiarArchivoTemporal(req.file.path);

      res.json({
        success: true,
        message: 'Archivo Excel procesado exitosamente',
        data: {
          total: obras.length,
          exitosas: resultado.exitosas,
          fallidas: resultado.fallidas,
          errores: resultado.errores
        }
      });
    } catch (error) {
      logger.error('Error en subirArchivoExcel:', error);
      if (req.file) {
        await this.limpiarArchivoTemporal(req.file.path);
      }
      res.status(400).json({ success: false, error: error.message });
    }
  }

  // Validar archivo Excel sin procesarlo
  async validarArchivoExcel(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, error: 'No se proporcionó ningún archivo' });
      }

      // Intentar leer y mapear
      const workbook = XLSX.readFile(req.file.path);
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
      if (!rows || rows.length === 0) throw new Error('La hoja está vacía');

      // Validar columnas requeridas según DOC_PRUEBA.xlsx
      const sample = rows[0];
      const required = ['PLANTEL', 'NO. CONTRATO', 'ESTATUS DE OBRA'];
      const missing = [];
      for (const key of required) {
        if (!(key in sample)) {
          missing.push(key);
        }
      }
      
      if (missing.length > 0) {
        throw new Error(`Faltan las columnas requeridas: ${missing.join(', ')}`);
      }

      // Validar que al menos una fila tenga datos válidos
      let validRows = 0;
      for (const row of rows) {
        const obra = this.mapearFilaExcelAObra(row);
        if (obra) validRows++;
      }
      
      if (validRows === 0) {
        throw new Error('No se encontraron filas válidas en el archivo. Verifique que las columnas PLANTEL, NO. CONTRATO y ESTATUS DE OBRA contengan datos.');
      }

      await this.limpiarArchivoTemporal(req.file.path);
      res.json({ 
        success: true, 
        message: `Archivo Excel válido. ${validRows} fila(s) con datos válidos encontrada(s).` 
      });
    } catch (error) {
      logger.error('Error en validarArchivoExcel:', error);
      if (req.file) {
        await this.limpiarArchivoTemporal(req.file.path);
      }
      res.status(400).json({ success: false, error: error.message });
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
    // ID puede estar vacío, se generará automáticamente
    const codigo = get('NO. CONTRATO') || '';
    const nombre = get('PLANTEL') || '';
    const estado = get('ESTATUS DE OBRA') || '';
    
    // Validar campos requeridos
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
        'ID': '',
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
        message: 'Archivo XML válido'
      });
    } catch (error) {
      logger.error('Error en validarArchivoXml:', error);
      
      // Limpiar archivo temporal en caso de error
      if (req.file) {
        await this.limpiarArchivoTemporal(req.file.path);
      }

      res.status(400).json({
        success: false,
        error: error.message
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

