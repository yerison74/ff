const obraService = require('../services/obraService');
const logger = require('../utils/logger');

class StatsController {
  // Obtener estadísticas generales
  async obtenerEstadisticas(req, res) {
    try {
      const estadisticas = await obraService.obtenerEstadisticas();
      
      res.json({
        success: true,
        data: estadisticas
      });
    } catch (error) {
      logger.error('Error en obtenerEstadisticas:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Obtener estadísticas por período
  async obtenerEstadisticasPorPeriodo(req, res) {
    try {
      const { inicio, fin } = req.query;
      
      if (!inicio || !fin) {
        return res.status(400).json({
          success: false,
          error: 'Los parámetros inicio y fin son requeridos (formato: YYYY-MM-DD)'
        });
      }

      // Validar formato de fechas
      const fechaInicio = new Date(inicio);
      const fechaFin = new Date(fin);
      
      if (isNaN(fechaInicio.getTime()) || isNaN(fechaFin.getTime())) {
        return res.status(400).json({
          success: false,
          error: 'Formato de fecha inválido. Use YYYY-MM-DD'
        });
      }

      if (fechaInicio > fechaFin) {
        return res.status(400).json({
          success: false,
          error: 'La fecha de inicio debe ser anterior a la fecha de fin'
        });
      }

      const estadisticas = await this.obtenerEstadisticasPorFechas(inicio, fin);
      
      res.json({
        success: true,
        data: estadisticas,
        periodo: { inicio, fin }
      });
    } catch (error) {
      logger.error('Error en obtenerEstadisticasPorPeriodo:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Obtener estadísticas por fechas (método privado)
  async obtenerEstadisticasPorFechas(inicio, fin) {
    try {
      const db = require('../utils/database').getDatabase();
      
      const estadisticas = await new Promise((resolve, reject) => {
        const sql = `
          SELECT 
            estado,
            COUNT(*) as cantidad
          FROM obras 
          WHERE DATE(created_at) BETWEEN ? AND ?
          GROUP BY estado
          ORDER BY cantidad DESC
        `;
        
        db.all(sql, [inicio, fin], (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        });
      });

      const totalObras = await new Promise((resolve, reject) => {
        const sql = 'SELECT COUNT(*) as total FROM obras WHERE DATE(created_at) BETWEEN ? AND ?';
        db.get(sql, [inicio, fin], (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row.total);
          }
        });
      });

      return {
        totalObras,
        porEstado: estadisticas
      };
    } catch (error) {
      logger.error('Error en obtenerEstadisticasPorFechas:', error);
      throw error;
    }
  }

  // Obtener obras por responsable (método privado)
  async _obtenerObrasPorResponsable() {
    try {
      const db = require('../utils/database').getDatabase();
      
      const obras = await new Promise((resolve, reject) => {
        const sql = `
          SELECT 
            responsable,
            COUNT(*) as cantidad,
            GROUP_CONCAT(estado) as estados
          FROM obras 
          WHERE responsable IS NOT NULL
          GROUP BY responsable
          ORDER BY cantidad DESC
        `;
        
        db.all(sql, [], (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        });
      });

      return obras;
    } catch (error) {
      logger.error('Error en _obtenerObrasPorResponsable:', error);
      throw error;
    }
  }

  // Obtener obras por responsable (endpoint público)
  async obtenerObrasPorResponsable(req, res) {
    try {
      const obras = await this._obtenerObrasPorResponsable();

      res.json({
        success: true,
        data: obras
      });
    } catch (error) {
      logger.error('Error en obtenerObrasPorResponsable:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Obtener obras próximas a inaugurar (método privado)
  async _obtenerObrasProximasInaugurar() {
    try {
      const db = require('../utils/database').getDatabase();
      
      const obras = await new Promise((resolve, reject) => {
        const sql = `SELECT 
            id, codigo, nombre, estado, fecha_inauguracion, responsable
          FROM obras 
          WHERE fecha_inauguracion IS NOT NULL 
            AND DATE(fecha_inauguracion) >= DATE('now')
            AND DATE(fecha_inauguracion) < DATE('now', 'start of month', '+1 month')
          ORDER BY fecha_inauguracion ASC`;
        
        db.all(sql, [], (err, rows) => {
          if (err) {
            logger.error('Error SQL en _obtenerObrasProximasInaugurar:', err);
            reject(err);
          } else {
            resolve(rows || []);
          }
        });
      });

      return obras;
    } catch (error) {
      logger.error('Error en _obtenerObrasProximasInaugurar:', error);
      throw error;
    }
  }

  // Obtener obras próximas a inaugurar (endpoint público)
  async obtenerObrasProximasInaugurar(req, res) {
    try {
      const obras = await this._obtenerObrasProximasInaugurar();

      res.json({
        success: true,
        data: obras
      });
    } catch (error) {
      logger.error('Error en obtenerObrasProximasInaugurar:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Obtener resumen del dashboard
  async obtenerResumenDashboard(req, res) {
    try {
      logger.info('Obteniendo resumen del dashboard...');
      
      const [
        estadisticasGenerales,
        obrasProximasInaugurar,
        obrasPorResponsable
      ] = await Promise.all([
        obraService.obtenerEstadisticas(),
        this._obtenerObrasProximasInaugurar(),
        this._obtenerObrasPorResponsable()
      ]);

      logger.info('Dashboard data obtenido exitosamente');

      res.json({
        success: true,
        data: {
          estadisticas: estadisticasGenerales,
          obrasProximasInaugurar: obrasProximasInaugurar || [],
          obrasPorResponsable: obrasPorResponsable || []
        }
      });
    } catch (error) {
      logger.error('Error en obtenerResumenDashboard:', error);
      logger.error('Stack trace:', error.stack);
      res.status(500).json({
        success: false,
        error: error.message || 'Error interno del servidor',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  }
}

module.exports = new StatsController();

