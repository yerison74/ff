const obraService = require('../services/obraService');
const logger = require('../utils/logger');

class ObraController {
  // Obtener todas las obras con filtros
  async obtenerObras(req, res) {
    try {
      const { search, estado, responsable, limit, offset } = req.query;
      
      const filters = {
        search,
        estado,
        responsable,
        limit: limit ? parseInt(limit) : undefined,
        offset: offset ? parseInt(offset) : undefined
      };

      const { total, obras } = await obraService.buscarObras(filters);
      
      res.json({
        success: true,
        data: obras,
        count: total
      });
    } catch (error) {
      logger.error('Error en obtenerObras:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Obtener obra por ID
  async obtenerObraPorId(req, res) {
    try {
      const { id } = req.params;
      const obra = await obraService.obtenerObraPorId(id);
      
      res.json({
        success: true,
        data: obra
      });
    } catch (error) {
      logger.error('Error en obtenerObraPorId:', error);
      const statusCode = error.message === 'Obra no encontrada' ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message
      });
    }
  }

  // Obtener obra por código
  async obtenerObraPorCodigo(req, res) {
    try {
      const { codigo } = req.params;
      const obra = await obraService.obtenerObraPorCodigo(codigo);
      
      res.json({
        success: true,
        data: obra
      });
    } catch (error) {
      logger.error('Error en obtenerObraPorCodigo:', error);
      const statusCode = error.message === 'Obra no encontrada' ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message
      });
    }
  }

  // Crear nueva obra
  async crearObra(req, res) {
    try {
      const obra = await obraService.crearObra(req.body);
      
      res.status(201).json({
        success: true,
        data: obra,
        message: 'Obra creada exitosamente'
      });
    } catch (error) {
      logger.error('Error en crearObra:', error);
      const statusCode = error.message.includes('Ya existe') ? 409 : 400;
      res.status(statusCode).json({
        success: false,
        error: error.message
      });
    }
  }

  // Actualizar obra
  async actualizarObra(req, res) {
    try {
      const { id } = req.params;
      const obra = await obraService.actualizarObra(id, req.body);
      
      res.json({
        success: true,
        data: obra,
        message: 'Obra actualizada exitosamente'
      });
    } catch (error) {
      logger.error('Error en actualizarObra:', error);
      const statusCode = error.message === 'Obra no encontrada' ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message
      });
    }
  }

  // Eliminar obra
  async eliminarObra(req, res) {
    try {
      const { id } = req.params;
      await obraService.eliminarObra(id);
      
      res.json({
        success: true,
        message: 'Obra eliminada exitosamente'
      });
    } catch (error) {
      logger.error('Error en eliminarObra:', error);
      const statusCode = error.message === 'Obra no encontrada' ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message
      });
    }
  }

  // Cambiar estado de obra
  async cambiarEstadoObra(req, res) {
    try {
      const { id } = req.params;
      const { estado, usuario, observaciones } = req.body;
      
      if (!estado) {
        return res.status(400).json({
          success: false,
          error: 'El campo estado es requerido'
        });
      }

      const obra = await obraService.cambiarEstadoObra(id, estado, usuario, observaciones);
      
      res.json({
        success: true,
        data: obra,
        message: 'Estado de obra actualizado exitosamente'
      });
    } catch (error) {
      logger.error('Error en cambiarEstadoObra:', error);
      const statusCode = error.message === 'Obra no encontrada' ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        error: error.message
      });
    }
  }

  // Obtener historial de estados
  async obtenerHistorialEstados(req, res) {
    try {
      const { id } = req.params;
      const historial = await obraService.obtenerHistorialEstados(id);
      
      res.json({
        success: true,
        data: historial
      });
    } catch (error) {
      logger.error('Error en obtenerHistorialEstados:', error);
      const statusCode = error.message === 'Obra no encontrada' ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        error: error.message
      });
    }
  }

  // Buscar obras (endpoint específico para búsqueda)
  async buscarObras(req, res) {
    try {
      const { q } = req.query;
      
      if (!q) {
        return res.status(400).json({
          success: false,
          error: 'Parámetro de búsqueda requerido'
        });
      }

      const { total, obras } = await obraService.buscarObras({ search: q });
      
      res.json({
        success: true,
        data: obras,
        count: total,
        query: q
      });
    } catch (error) {
      logger.error('Error en buscarObras:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = new ObraController();

