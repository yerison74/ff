const xml2js = require('xml2js');
const fs = require('fs').promises;
const path = require('path');
const logger = require('../utils/logger');
const obraService = require('./obraService');

class XmlService {
  constructor() {
    this.parser = new xml2js.Parser({
      explicitArray: false,
      mergeAttrs: true,
      trim: true
    });
  }

  // Procesar archivo XML
  async procesarArchivoXml(filePath) {
    try {
      logger.info(`Iniciando procesamiento de archivo XML: ${filePath}`);
      
      // Leer archivo
      const xmlContent = await fs.readFile(filePath, 'utf8');
      
      // Parsear XML
      const resultado = await this.parser.parseStringPromise(xmlContent);
      
      // Validar estructura
      this.validarEstructuraXml(resultado);
      
      // Extraer obras
      const obras = this.extraerObras(resultado);
      
      logger.info(`Archivo XML procesado: ${obras.length} obras encontradas`);
      
      return obras;
    } catch (error) {
      logger.error('Error al procesar archivo XML:', error);
      throw new Error(`Error al procesar archivo XML: ${error.message}`);
    }
  }

  // Validar estructura del XML
  validarEstructuraXml(data) {
    if (!data || typeof data !== 'object') {
      throw new Error('El archivo XML no tiene una estructura válida. El archivo podría estar corrupto o vacío.');
    }

    if (!data.mantenimientos) {
      throw new Error('El archivo XML debe contener un elemento raíz llamado "mantenimientos".\n\n' +
        'Estructura esperada:\n' +
        '<mantenimientos>\n' +
        '  <obra>...</obra>\n' +
        '</mantenimientos>');
    }

    if (!data.mantenimientos.obra) {
      throw new Error('El archivo XML debe contener al menos una obra dentro del elemento "mantenimientos".\n\n' +
        'Estructura esperada:\n' +
        '<mantenimientos>\n' +
        '  <obra>\n' +
        '    <id>OB-0001</id>\n' +
        '    <codigo>...</codigo>\n' +
        '    <nombre>...</nombre>\n' +
        '    <estado>...</estado>\n' +
        '  </obra>\n' +
        '</mantenimientos>');
    }
  }

  // Extraer obras del XML parseado
  extraerObras(data) {
    const obras = [];
    const obrasData = Array.isArray(data.mantenimientos.obra) 
      ? data.mantenimientos.obra 
      : [data.mantenimientos.obra];

    const errores = [];
    
    for (let i = 0; i < obrasData.length; i++) {
      const obraData = obrasData[i];
      try {
        const obra = this.mapearObra(obraData);
        obras.push(obra);
      } catch (error) {
        const numObra = i + 1;
        logger.warn(`Error al mapear obra ${numObra}: ${error.message}`);
        if (errores.length < 10) { // Limitar a 10 ejemplos
          errores.push({
            numero: numObra,
            error: error.message
          });
        }
        // Continuar con las demás obras
      }
    }
    
    if (obras.length === 0 && errores.length > 0) {
      let mensaje = 'No se pudieron procesar las obras del archivo XML.\n\n';
      mensaje += `Errores encontrados:\n`;
      errores.forEach(e => {
        mensaje += `- Obra ${e.numero}: ${e.error}\n`;
      });
      if (errores.length >= 10) {
        mensaje += `\n... y más errores (mostrando solo los primeros 10)`;
      }
      throw new Error(mensaje);
    }

    return obras;
  }

  // Mapear datos de obra del XML al formato de la aplicación
  mapearObra(obraData) {
    // Validar campos requeridos
    if (!obraData.id || obraData.id.trim() === '') {
      throw new Error('El campo "id" es obligatorio. Formato requerido: OB-XXXX o MT-XXXX');
    }
    
    // Validar formato del ID
    const idPattern = /^(OB|MT)-\d{4}$/;
    if (!idPattern.test(obraData.id.trim())) {
      throw new Error(`Formato de ID inválido: ${obraData.id}. Debe ser OB-XXXX o MT-XXXX (ej: OB-0001, MT-0001)`);
    }
    
    if (!obraData.codigo) {
      throw new Error('El campo "codigo" es requerido');
    }
    if (!obraData.nombre) {
      throw new Error('El campo "nombre" es requerido');
    }
    if (!obraData.estado) {
      throw new Error('El campo "estado" es requerido');
    }

    return {
      id: obraData.id.trim(), // ID del archivo (obligatorio)
      codigo: obraData.codigo.trim(),
      nombre: obraData.nombre.trim(),
      estado: obraData.estado.trim(),
      fecha_inicio: obraData.fecha_inicio ? this.formatearFecha(obraData.fecha_inicio) : null,
      fecha_fin_estimada: obraData.fecha_fin_estimada ? this.formatearFecha(obraData.fecha_fin_estimada) : null,
      responsable: obraData.responsable ? obraData.responsable.trim() : null,
      descripcion: obraData.descripcion ? obraData.descripcion.trim() : null,
      provincia: obraData.provincia ? obraData.provincia.trim() : null,
      municipio: obraData.municipio ? obraData.municipio.trim() : null,
      nivel: obraData.nivel ? obraData.nivel.trim() : null,
      no_aula: obraData.no_aula ? parseInt(obraData.no_aula) : null,
      observacion_legal: obraData.observacion_legal ? obraData.observacion_legal.trim() : null,
      observacion_financiero: obraData.observacion_financiero ? obraData.observacion_financiero.trim() : null,
      latitud: obraData.latitud ? obraData.latitud.trim() : null,
      longitud: obraData.longitud ? obraData.longitud.trim() : null,
      distrito_minerd_sigede: obraData.distrito_minerd_sigede ? obraData.distrito_minerd_sigede.trim() : null,
      fecha_inauguracion: obraData.fecha_inauguracion ? this.formatearFecha(obraData.fecha_inauguracion) : null
    };
  }

  // Formatear fecha
  formatearFecha(fecha) {
    try {
      // Intentar parsear diferentes formatos de fecha
      const date = new Date(fecha);
      if (isNaN(date.getTime())) {
        throw new Error('Fecha inválida');
      }
      return date.toISOString().split('T')[0]; // YYYY-MM-DD
    } catch (error) {
      logger.warn(`Error al formatear fecha "${fecha}": ${error.message}`);
      return null;
    }
  }

  // Procesar y cargar obras masivamente
  async procesarYGuardarObras(filePath) {
    try {
      logger.info('Iniciando procesamiento y guardado masivo de obras');
      
      // Procesar archivo XML
      const obras = await this.procesarArchivoXml(filePath);
      
      if (obras.length === 0) {
        throw new Error('No se encontraron obras válidas en el archivo XML');
      }

      // Procesar obras masivamente
      const resultado = await obraService.procesarObrasMasivas(obras);
      
      logger.info(`Procesamiento masivo completado: ${resultado.exitosas} exitosas (${resultado.creadas || 0} creadas, ${resultado.actualizadas || 0} actualizadas), ${resultado.fallidas} fallidas`);
      
      return {
        total: obras.length,
        exitosas: resultado.exitosas,
        creadas: resultado.creadas || 0,
        actualizadas: resultado.actualizadas || 0,
        fallidas: resultado.fallidas,
        errores: resultado.errores
      };
    } catch (error) {
      logger.error('Error en procesarYGuardarObras:', error);
      throw error;
    }
  }

  // Validar archivo XML antes del procesamiento
  async validarArchivoXml(filePath) {
    try {
      // Verificar que el archivo exista
      try {
        await fs.access(filePath);
      } catch (error) {
        throw new Error(`El archivo no se pudo encontrar o no es accesible: ${filePath}`);
      }
      const xmlContent = await fs.readFile(filePath, 'utf8');
      
      // Verificar que sea XML válido
      await this.parser.parseStringPromise(xmlContent);
      
      return true;
    } catch (error) {
      throw new Error(`Archivo XML inválido: ${error.message}`);
    }
  }

  // Generar plantilla XML de ejemplo
  generarPlantillaXml() {
    const plantilla = `<?xml version="1.0" encoding="UTF-8"?>
<mantenimientos>
  <obra>
    <codigo>OBR001</codigo>
    <nombre>Mantenimiento Edificio A</nombre>
    <estado>En Progreso</estado>
    <fecha_inicio>2024-01-15</fecha_inicio>
    <fecha_fin_estimada>2024-03-15</fecha_fin_estimada>
    <responsable>Juan Pérez</responsable>
    <descripcion>Mantenimiento general del edificio</descripcion>
  </obra>
  <obra>
    <codigo>OBR002</codigo>
    <nombre>Reparación Sistema Eléctrico</nombre>
    <estado>Pendiente</estado>
    <fecha_inicio>2024-02-01</fecha_inicio>
    <fecha_fin_estimada>2024-02-28</fecha_fin_estimada>
    <responsable>María García</responsable>
    <descripcion>Reparación del sistema eléctrico principal</descripcion>
  </obra>
</mantenimientos>`;

    return plantilla;
  }
}

module.exports = new XmlService();

