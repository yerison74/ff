const TramiteService = require('../services/tramiteService');
const logger = require('../utils/logger');
const multer = require('multer');
const path = require('path');

// Configurar multer para upload de PDFs
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isPdf = ext === '.pdf' || file.mimetype === 'application/pdf';
    if (isPdf) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten archivos PDF'), false);
    }
  }
});

class TramiteController {
  // Middleware para upload de archivo
  static getUploadMiddleware() {
    return upload.single('archivo_pdf');
  }

  // Obtener todos los trámites con filtros
  async obtenerTramites(req, res) {
    try {
      const { search, estado, area, limit, offset } = req.query;
      
      const filters = {
        search,
        estado,
        area,
        limit: limit ? parseInt(limit) : undefined,
        offset: offset ? parseInt(offset) : undefined
      };

      const { tramites, total } = await TramiteService.buscarTramites(filters);
      
      // Convertir rutas de archivos a URLs
      const tramitesConUrl = tramites.map(tramite => {
        const tramiteObj = { ...tramite };
        if (tramiteObj.archivo_pdf) {
          tramiteObj.archivo_pdf = `/api/tramites/${tramiteObj.id}/archivo`;
        }
        return tramiteObj;
      });
      
      res.json({
        success: true,
        data: tramitesConUrl,
        count: total
      });
    } catch (error) {
      logger.error('Error en obtenerTramites:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Obtener trámite por ID
  async obtenerTramitePorId(req, res) {
    try {
      const { id } = req.params;
      const tramite = await TramiteService.obtenerTramitePorId(id);
      
      const tramiteObj = { ...tramite };
      if (tramiteObj.archivo_pdf) {
        tramiteObj.archivo_pdf = `/api/tramites/${tramiteObj.id}/archivo`;
      }
      
      res.json({
        success: true,
        data: tramiteObj
      });
    } catch (error) {
      logger.error('Error en obtenerTramitePorId:', error);
      const statusCode = error.message === 'Trámite no encontrado' ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message
      });
    }
  }

  // Crear nuevo trámite
  async crearTramite(req, res) {
    try {
      // Generar ID primero
      const tramiteId = TramiteService.generarIdTramite();
      let archivoPdf = null;
      let nombreArchivo = null;
      
      // Si hay archivo, guardarlo
      if (req.file) {
        archivoPdf = await TramiteService.guardarArchivoPdf(req.file, tramiteId);
        nombreArchivo = req.file.originalname;
      }

      const tramiteData = {
        id: tramiteId,
        titulo: req.body.titulo,
        nombre_destinatario: req.body.nombre_destinatario,
        area_destinatario: req.body.area_destinatario,
        area_destino_final: req.body.area_destino_final,
        estado: req.body.estado || 'en_transito',
        archivo_pdf: archivoPdf,
        nombre_archivo: nombreArchivo
      };

      logger.info(`Datos del trámite a crear: ${JSON.stringify(tramiteData)}`);
      
      const tramite = await TramiteService.crearTramite(tramiteData);
      
      logger.info(`Trámite creado en servicio: ${JSON.stringify(tramite)}`);
      
      // Convertir el objeto Tramite a un objeto plano para la respuesta
      const tramiteObj = {
        id: tramite.id,
        titulo: tramite.titulo,
        nombre_destinatario: tramite.nombre_destinatario,
        area_destinatario: tramite.area_destinatario,
        area_destino_final: tramite.area_destino_final,
        estado: tramite.estado,
        codigo_barras: tramite.codigo_barras,
        nombre_archivo: tramite.nombre_archivo,
        fecha_creacion: tramite.fecha_creacion || tramite.created_at,
        created_at: tramite.created_at,
        updated_at: tramite.updated_at
      };
      
      if (tramite.archivo_pdf) {
        tramiteObj.archivo_pdf = `/api/tramites/${tramiteObj.id}/archivo`;
      }

      logger.info(`Trámite creado exitosamente: ${tramiteObj.id}, fecha_creacion: ${tramiteObj.fecha_creacion}`);
      logger.info(`Respuesta completa: ${JSON.stringify(tramiteObj)}`);
      
      res.status(201).json({
        success: true,
        data: tramiteObj
      });
    } catch (error) {
      logger.error('Error en crearTramite:', error);
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  // Actualizar trámite
  async actualizarTramite(req, res) {
    try {
      const { id } = req.params;
      let archivoPdf = undefined;
      let nombreArchivo = undefined;

      // Si hay nuevo archivo, guardarlo
      if (req.file) {
        archivoPdf = await TramiteService.guardarArchivoPdf(req.file, id);
        nombreArchivo = req.file.originalname;
      }

      const updateData = {
        ...req.body,
        archivo_pdf: archivoPdf,
        nombre_archivo: nombreArchivo
      };

      const tramite = await TramiteService.actualizarTramite(id, updateData);
      
      const tramiteObj = { ...tramite };
      if (tramiteObj.archivo_pdf) {
        tramiteObj.archivo_pdf = `/api/tramites/${tramiteObj.id}/archivo`;
      }

      res.json({
        success: true,
        data: tramiteObj
      });
    } catch (error) {
      logger.error('Error en actualizarTramite:', error);
      const statusCode = error.message === 'Trámite no encontrado' ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message
      });
    }
  }

  // Eliminar trámite
  async eliminarTramite(req, res) {
    try {
      const { id } = req.params;
      await TramiteService.eliminarTramite(id);
      
      res.json({
        success: true,
        message: 'Trámite eliminado exitosamente'
      });
    } catch (error) {
      logger.error('Error en eliminarTramite:', error);
      const statusCode = error.message === 'Trámite no encontrado' ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message
      });
    }
  }

  // Obtener historial de movimientos
  async obtenerHistorialTramite(req, res) {
    try {
      const { id } = req.params;
      const historial = await TramiteService.obtenerHistorialTramite(id);
      
      res.json({
        success: true,
        data: historial
      });
    } catch (error) {
      logger.error('Error en obtenerHistorialTramite:', error);
      const statusCode = error.message === 'Trámite no encontrado' ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message
      });
    }
  }

  // Registrar movimiento
  async registrarMovimiento(req, res) {
    try {
      const { id } = req.params;
      const movimiento = await TramiteService.registrarMovimiento(id, req.body);
      
      res.status(201).json({
        success: true,
        data: movimiento
      });
    } catch (error) {
      logger.error('Error en registrarMovimiento:', error);
      const statusCode = error.message === 'Trámite no encontrado' ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message
      });
    }
  }

  // Ver/Descargar archivo PDF (solo abrir, no forzar descarga)
  async descargarArchivo(req, res) {
    try {
      const { id } = req.params;
      logger.info(`Solicitando archivo PDF para trámite: ${id}`);
      
      const tramite = await TramiteService.obtenerTramitePorId(id);
      
      if (!tramite.archivo_pdf) {
        logger.warn(`Trámite ${id} no tiene archivo PDF asociado`);
        return res.status(404).json({
          success: false,
          error: 'No hay archivo PDF asociado a este trámite'
        });
      }

      const filePath = path.join(__dirname, '../../uploads/tramites', tramite.archivo_pdf);
      const fs = require('fs');
      
      logger.info(`Buscando archivo en: ${filePath}`);
      logger.info(`Nombre de archivo en BD: ${tramite.archivo_pdf}`);
      
      if (!fs.existsSync(filePath)) {
        logger.error(`Archivo no encontrado en: ${filePath}`);
        // Listar archivos en el directorio para debugging
        const uploadsDir = path.join(__dirname, '../../uploads/tramites');
        if (fs.existsSync(uploadsDir)) {
          const files = fs.readdirSync(uploadsDir);
          logger.info(`Archivos en directorio uploads/tramites: ${files.join(', ')}`);
        } else {
          logger.error(`Directorio uploads/tramites no existe`);
        }
        
        return res.status(404).json({
          success: false,
          error: 'Archivo no encontrado en el servidor'
        });
      }

      logger.info(`Enviando archivo PDF: ${filePath}`);
      // Configurar headers para abrir en el navegador, no forzar descarga
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${tramite.nombre_archivo || `tramite-${id}.pdf`}"`);
      res.sendFile(path.resolve(filePath));
    } catch (error) {
      logger.error('Error en descargarArchivo:', error);
      logger.error(`Stack: ${error.stack}`);
      const statusCode = error.message === 'Trámite no encontrado' ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message
      });
    }
  }
}

const controller = new TramiteController();
module.exports = controller;
module.exports.TramiteController = TramiteController;
