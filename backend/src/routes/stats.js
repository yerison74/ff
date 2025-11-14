const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');

// GET /api/stats - Obtener estadísticas generales
router.get('/', statsController.obtenerEstadisticas);

// GET /api/stats/periodo - Obtener estadísticas por período
router.get('/periodo', statsController.obtenerEstadisticasPorPeriodo);

// GET /api/stats/responsables - Obtener obras por responsable
router.get('/responsables', statsController.obtenerObrasPorResponsable);

// GET /api/stats/proximas-inaugurar - Obtener obras próximas a inaugurar
router.get('/proximas-inaugurar', statsController.obtenerObrasProximasInaugurar);

// GET /api/stats/dashboard - Obtener resumen del dashboard
router.get('/dashboard', statsController.obtenerResumenDashboard.bind(statsController));

module.exports = router;

