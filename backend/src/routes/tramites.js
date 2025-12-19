const express = require('express');
const router = express.Router();
const tramiteController = require('../controllers/tramiteController');
const { TramiteController } = require('../controllers/tramiteController');

// GET /api/tramites - Obtener todos los trámites con filtros
router.get('/', tramiteController.obtenerTramites.bind(tramiteController));

// POST /api/tramites - Crear nuevo trámite (con o sin archivo PDF)
router.post(
  '/',
  TramiteController.getUploadMiddleware(),
  tramiteController.crearTramite.bind(tramiteController)
);

// Rutas específicas deben ir antes de la ruta genérica /:id
// GET /api/tramites/:id/historial - Obtener historial de movimientos
router.get('/:id/historial', tramiteController.obtenerHistorialTramite.bind(tramiteController));

// GET /api/tramites/:id/archivo - Descargar archivo PDF
router.get('/:id/archivo', tramiteController.descargarArchivo.bind(tramiteController));

// POST /api/tramites/:id/movimiento - Registrar nuevo movimiento
router.post('/:id/movimiento', tramiteController.registrarMovimiento.bind(tramiteController));

// GET /api/tramites/:id - Obtener trámite por ID (debe ir después de las rutas específicas)
router.get('/:id', tramiteController.obtenerTramitePorId.bind(tramiteController));

// PUT /api/tramites/:id - Actualizar trámite
router.put(
  '/:id',
  TramiteController.getUploadMiddleware(),
  tramiteController.actualizarTramite.bind(tramiteController)
);

// DELETE /api/tramites/:id - Eliminar trámite
router.delete('/:id', tramiteController.eliminarTramite.bind(tramiteController));

module.exports = router;
