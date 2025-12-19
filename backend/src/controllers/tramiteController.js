const tramiteService = require('../services/tramiteService');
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

      const { tramites, total } = await tramiteService.buscarTramites(filters);
      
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
      const tramite = await tramiteService.obtenerTramitePorId(id);
      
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
      let archivoPdf = null;
      let nombreArchivo = null;

      // Generar ID primero
      const tramiteId = tramiteService.generarIdTramite();
      
      // Si hay archivo, guardarlo
      if (req.file) {
        archivoPdf = await tramiteService.guardarArchivoPdf(req.file, tramiteId);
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

      const tramite = await tramiteService.crearTramite(tramiteData);
      
      const tramiteObj = { ...tramite };
      if (tramiteObj.archivo_pdf) {
        tramiteObj.archivo_pdf = `/api/tramites/${tramiteObj.id}/archivo`;
      }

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
        archivoPdf = await tramiteService.guardarArchivoPdf(req.file, id);
        nombreArchivo = req.file.originalname;
      }

      const updateData = {
        ...req.body,
        archivo_pdf: archivoPdf,
        nombre_archivo: nombreArchivo
      };

      const tramite = await tramiteService.actualizarTramite(id, updateData);
      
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
      await tramiteService.eliminarTramite(id);
      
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
      const historial = await tramiteService.obtenerHistorialTramite(id);
      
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
      const movimiento = await tramiteService.registrarMovimiento(id, req.body);
      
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
      const tramite = await tramiteService.obtenerTramitePorId(id);
      
      if (!tramite.archivo_pdf) {
        return res.status(404).json({
          success: false,
          error: 'No hay archivo PDF asociado a este trámite'
        });
      }

      const filePath = path.join(__dirname, '../../uploads/tramites', tramite.archivo_pdf);
      const fs = require('fs');
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          success: false,
          error: 'Archivo no encontrado'
        });
      }

      // Configurar headers para abrir en el navegador, no forzar descarga
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${tramite.nombre_archivo || `tramite-${id}.pdf`}"`);
      res.sendFile(path.resolve(filePath));
    } catch (error) {
      logger.error('Error en descargarArchivo:', error);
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
