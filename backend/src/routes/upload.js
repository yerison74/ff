const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/uploadController');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

// Crear directorio de uploads si no existe
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middleware para manejo de errores de multer
const handleMulterError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        success: false,
        error: 'El archivo es demasiado grande. Límite: 10MB'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        error: 'Demasiados archivos. Solo se permite un archivo a la vez'
      });
    }
  }
  
  if (error.message === 'Solo se permiten archivos XML') {
    return res.status(400).json({
      success: false,
      error: 'Solo se permiten archivos XML'
    });
  }
  
  next(error);
};

// POST /api/upload/xml - Subir y procesar archivo XML
router.post('/xml', 
  uploadController.constructor.getUploadMiddleware(),
  handleMulterError,
  uploadController.subirArchivoXml.bind(uploadController)
);

// POST /api/upload/validate - Validar archivo XML sin procesarlo
router.post('/validate',
  uploadController.constructor.getUploadMiddleware(),
  handleMulterError,
  uploadController.validarArchivoXml.bind(uploadController)
);

// POST /api/upload/excel - Subir y procesar archivo Excel
router.post('/excel',
  uploadController.constructor.getUploadMiddleware(),
  handleMulterError,
  uploadController.subirArchivoExcel.bind(uploadController)
);

// POST /api/upload/validate-excel - Validar archivo Excel sin procesarlo
router.post('/validate-excel',
  uploadController.constructor.getUploadMiddleware(),
  handleMulterError,
  uploadController.validarArchivoExcel.bind(uploadController)
);

// GET /api/upload/template - Obtener plantilla XML
router.get('/template', uploadController.obtenerPlantillaXml.bind(uploadController));

// GET /api/upload/template-excel - Obtener plantilla Excel
router.get('/template-excel', uploadController.obtenerPlantillaExcel.bind(uploadController));

// GET /api/upload/export - Exportar obras con filtros
router.get('/export', uploadController.exportarObras.bind(uploadController));

// GET /api/upload/history - Obtener historial de uploads
router.get('/history', uploadController.obtenerHistorialUploads);

module.exports = router;

