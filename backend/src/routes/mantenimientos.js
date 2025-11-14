const express = require('express');
const router = express.Router();
const obraController = require('../controllers/obraController');

// Middleware para validar parámetros de consulta
const validateQuery = (req, res, next) => {
  const { limit, offset } = req.query;
  
  if (limit && (isNaN(limit) || parseInt(limit) < 1 || parseInt(limit) > 100)) {
    return res.status(400).json({
      success: false,
      error: 'El parámetro limit debe ser un número entre 1 y 100'
    });
  }
  
  if (offset && (isNaN(offset) || parseInt(offset) < 0)) {
    return res.status(400).json({
      success: false,
      error: 'El parámetro offset debe ser un número mayor o igual a 0'
    });
  }
  
  next();
};

// GET /api/mantenimientos - Obtener todas las obras con filtros
router.get('/', validateQuery, obraController.obtenerObras);

// GET /api/mantenimientos/search - Buscar obras por texto
router.get('/search', obraController.buscarObras);

// GET /api/mantenimientos/:id - Obtener obra por ID
router.get('/:id', obraController.obtenerObraPorId);

// GET /api/mantenimientos/codigo/:codigo - Obtener obra por código
router.get('/codigo/:codigo', obraController.obtenerObraPorCodigo);

// POST /api/mantenimientos - Crear nueva obra
router.post('/', obraController.crearObra);

// PUT /api/mantenimientos/:id - Actualizar obra
router.put('/:id', obraController.actualizarObra);

// DELETE /api/mantenimientos/:id - Eliminar obra
router.delete('/:id', obraController.eliminarObra);

// PUT /api/mantenimientos/:id/estado - Cambiar estado de obra
router.put('/:id/estado', obraController.cambiarEstadoObra);

// GET /api/mantenimientos/:id/historial - Obtener historial de estados
router.get('/:id/historial', obraController.obtenerHistorialEstados);

module.exports = router;

