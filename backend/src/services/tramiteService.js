const Tramite = require('../models/Tramite');
const logger = require('../utils/logger');
const path = require('path');
const fs = require('fs').promises;

class TramiteService {
  // Generar ID único para trámite con formato numérico para código de barras
  static generarIdTramite() {
    const timestamp = Date.now();
    // Formato: TR-{timestamp} donde timestamp es numérico para el código de barras
    return `TR-${timestamp}`;
  }

  // Crear nuevo trámite
  static async crearTramite(data) {
    try {
      if (!data.titulo || !data.nombre_destinatario || 
          !data.area_destinatario || !data.area_destino_final) {
        throw new Error('Faltan campos requeridos: titulo, nombre_destinatario, area_destinatario, area_destino_final');
      }

      // Usar el ID proporcionado o generar uno nuevo
      const nuevoId = data.id || this.generarIdTramite();
      const tramiteData = {
        id: nuevoId,
        titulo: data.titulo,
        nombre_destinatario: data.nombre_destinatario,
        area_destinatario: data.area_destinatario,
        area_destino_final: data.area_destino_final,
        estado: data.estado || 'en_transito',
        archivo_pdf: data.archivo_pdf || null,
        nombre_archivo: data.nombre_archivo || null
      };

      const tramite = await Tramite.create(tramiteData);
      logger.info(`Trámite creado exitosamente con ID: ${nuevoId}`);
      return tramite;
    } catch (error) {
      logger.error('Error en crearTramite:', error);
      throw error;
    }
  }

  // Obtener trámite por ID
  static async obtenerTramitePorId(id) {
    try {
      const tramite = await Tramite.findById(id);
      return tramite;
    } catch (error) {
      logger.error('Error en obtenerTramitePorId:', error);
      throw error;
    }
  }

  // Buscar trámites
  static async buscarTramites(filters = {}) {
    try {
      const tramites = await Tramite.find(filters);
      const total = await Tramite.count(filters);
      return { tramites, total };
    } catch (error) {
      logger.error('Error en buscarTramites:', error);
      throw error;
    }
  }

  // Actualizar trámite
  static async actualizarTramite(id, data) {
    try {
      const tramite = await Tramite.findById(id);
      await tramite.update(data);
      return tramite;
    } catch (error) {
      logger.error('Error en actualizarTramite:', error);
      throw error;
    }
  }

  // Eliminar trámite
  static async eliminarTramite(id) {
    try {
      const tramite = await Tramite.findById(id);
      await tramite.delete();
      return true;
    } catch (error) {
      logger.error('Error en eliminarTramite:', error);
      throw error;
    }
  }

  // Obtener historial de movimientos
  static async obtenerHistorialTramite(id) {
    try {
      const tramite = await Tramite.findById(id);
      const historial = await tramite.getHistorial();
      return historial;
    } catch (error) {
      logger.error('Error en obtenerHistorialTramite:', error);
      throw error;
    }
  }

  // Registrar movimiento
  static async registrarMovimiento(id, data) {
    try {
      const tramite = await Tramite.findById(id);
      const movimiento = await tramite.registrarMovimiento({
        area_origen: data.area_origen,
        area_destino: data.area_destino,
        usuario: data.usuario,
        observaciones: data.observaciones
      });
      
      // Actualizar estado y área destinatario si es necesario
      if (data.actualizar_estado || data.area_destino) {
        const updateData = {};
        if (data.actualizar_estado) {
          updateData.estado = data.actualizar_estado;
        }
        if (data.area_destino) {
          updateData.area_destinatario = data.area_destino;
        }
        await tramite.update(updateData);
      }
      
      return movimiento;
    } catch (error) {
      logger.error('Error en registrarMovimiento:', error);
      throw error;
    }
  }

  // Guardar archivo PDF
  static async guardarArchivoPdf(file, tramiteId) {
    try {
      const uploadsDir = path.join(__dirname, '../../uploads/tramites');
      
      // Crear directorio si no existe
      await fs.mkdir(uploadsDir, { recursive: true });
      logger.info(`Directorio de uploads verificado/creado: ${uploadsDir}`);

      const ext = path.extname(file.originalname) || '.pdf';
      const fileName = `${tramiteId}${ext}`;
      const filePath = path.join(uploadsDir, fileName);

      logger.info(`Guardando PDF: ${file.originalname} -> ${fileName} en ${filePath}`);
      logger.info(`Tamaño del archivo: ${file.buffer.length} bytes`);

      await fs.writeFile(filePath, file.buffer);
      
      // Verificar que el archivo se guardó correctamente
      const stats = await fs.stat(filePath);
      logger.info(`PDF guardado exitosamente. Tamaño en disco: ${stats.size} bytes`);
      
      return fileName;
    } catch (error) {
      logger.error('Error al guardar archivo PDF:', error);
      logger.error(`Detalles: ${error.message}`);
      logger.error(`Stack: ${error.stack}`);
      throw error;
    }
  }
}

module.exports = TramiteService;
