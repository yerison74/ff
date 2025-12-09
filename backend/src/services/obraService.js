const Obra = require('../models/Obra');
const logger = require('../utils/logger');

class ObraService {
  // Crear nueva obra
  async crearObra(data) {
    try {
      // Validar datos requeridos
      if (!data.id || data.id.trim() === '') {
        throw new Error('El ID es obligatorio. Formato requerido: OB-XXXX o MT-XXXX');
      }
      
      if (!data.codigo || !data.nombre || !data.estado) {
        throw new Error('Código, nombre y estado son requeridos');
      }

      // Verificar si ya existe una obra con el mismo ID
      const obraExistentePorId = await Obra.findById(data.id.trim());
      if (obraExistentePorId) {
        throw new Error(`Ya existe una obra con el ID: ${data.id}`);
      }

      // Verificar si ya existe una obra con el mismo código
      const obraExistentePorCodigo = await Obra.findByCodigo(data.codigo);
      if (obraExistentePorCodigo) {
        throw new Error(`Ya existe una obra con el código: ${data.codigo}`);
      }

      const obraId = await Obra.create(data);
      logger.info(`Obra creada exitosamente con ID: ${obraId}`);
      
      return await Obra.findById(obraId);
    } catch (error) {
      logger.error('Error en crearObra:', error);
      throw error;
    }
  }

  // Buscar obra por ID
  async obtenerObraPorId(id) {
    try {
      const obra = await Obra.findById(id);
      if (!obra) {
        throw new Error('Obra no encontrada');
      }
      return obra;
    } catch (error) {
      logger.error('Error en obtenerObraPorId:', error);
      throw error;
    }
  }

  // Buscar obra por código
  async obtenerObraPorCodigo(codigo) {
    try {
      const obra = await Obra.findByCodigo(codigo);
      if (!obra) {
        throw new Error('Obra no encontrada');
      }
      return obra;
    } catch (error) {
      logger.error('Error en obtenerObraPorCodigo:', error);
      throw error;
    }
  }

  // Buscar obras con filtros
  async buscarObras(filters = {}) {
    try {
      const [total, obras] = await Promise.all([
        Obra.count(filters),
        Obra.find(filters)
      ]);
      logger.info(`Búsqueda realizada: ${total} obras encontradas`);
      return { total, obras };
    } catch (error) {
      logger.error('Error en buscarObras:', error);
      throw error;
    }
  }

  // Actualizar obra
  async actualizarObra(id, data) {
    try {
      const obra = await Obra.findById(id);
      if (!obra) {
        throw new Error('Obra no encontrada');
      }

      await obra.update(data);
      logger.info(`Obra ${id} actualizada exitosamente`);
      
      return await Obra.findById(id);
    } catch (error) {
      logger.error('Error en actualizarObra:', error);
      throw error;
    }
  }

  // Eliminar obra
  async eliminarObra(id) {
    try {
      const obra = await Obra.findById(id);
      if (!obra) {
        throw new Error('Obra no encontrada');
      }

      await obra.delete();
      logger.info(`Obra ${id} eliminada exitosamente`);
      
      return true;
    } catch (error) {
      logger.error('Error en eliminarObra:', error);
      throw error;
    }
  }

  // Cambiar estado de obra
  async cambiarEstadoObra(id, nuevoEstado, usuario, observaciones = '') {
    try {
      const obra = await Obra.findById(id);
      if (!obra) {
        throw new Error('Obra no encontrada');
      }

      // Validar que el nuevo estado sea diferente
      if (obra.estado === nuevoEstado) {
        throw new Error('El nuevo estado debe ser diferente al actual');
      }

      await obra.cambiarEstado(nuevoEstado, usuario, observaciones);
      logger.info(`Estado de obra ${id} cambiado de ${obra.estado} a ${nuevoEstado}`);
      
      return await Obra.findById(id);
    } catch (error) {
      logger.error('Error en cambiarEstadoObra:', error);
      throw error;
    }
  }

  // Obtener historial de estados de una obra
  async obtenerHistorialEstados(id) {
    try {
      const obra = await Obra.findById(id);
      if (!obra) {
        throw new Error('Obra no encontrada');
      }

      const historial = await obra.getHistorialEstados();
      logger.info(`Historial obtenido para obra ${id}: ${historial.length} registros`);
      
      return historial;
    } catch (error) {
      logger.error('Error en obtenerHistorialEstados:', error);
      throw error;
    }
  }

  // Obtener estadísticas generales
  async obtenerEstadisticas() {
    try {
      const db = require('../utils/database').getDatabase();
      
      // Estados específicos que se mostrarán en el dashboard
      const estadosEspecificos = ['ACTIVA', 'INAUGURADA', 'TERMINADA', 'DETENIDA'];
      
      const estadisticas = await new Promise((resolve, reject) => {
        const placeholders = estadosEspecificos.map(() => '?').join(',');
        const sql = `
          SELECT 
            estado,
            COUNT(*) as cantidad
          FROM obras 
          WHERE estado IN (${placeholders})
          GROUP BY estado
          ORDER BY 
            CASE estado
              WHEN 'ACTIVA' THEN 1
              WHEN 'INAUGURADA' THEN 2
              WHEN 'TERMINADA' THEN 3
              WHEN 'DETENIDA' THEN 4
              ELSE 5
            END
        `;
        
        db.all(sql, estadosEspecificos, (err, rows) => {
          if (err) {
            reject(err);
          } else {
            // Asegurar que todos los estados estén presentes, incluso si tienen 0 obras
            const estadisticasMap = new Map();
            rows.forEach(row => {
              estadisticasMap.set(row.estado, row.cantidad);
            });
            
            const estadisticasCompletas = estadosEspecificos.map(estado => ({
              estado: estado,
              cantidad: estadisticasMap.get(estado) || 0
            }));
            
            resolve(estadisticasCompletas);
          }
        });
      });

      const totalObras = await new Promise((resolve, reject) => {
        const sql = 'SELECT COUNT(*) as total FROM obras';
        db.get(sql, [], (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row.total);
          }
        });
      });

      logger.info('Estadísticas obtenidas exitosamente');
      
      return {
        totalObras,
        porEstado: estadisticas
      };
    } catch (error) {
      logger.error('Error en obtenerEstadisticas:', error);
      throw error;
    }
  }

  // Actualizar o crear obra (upsert) basado en ID
  async actualizarOCrearObra(data) {
    try {
      // Validar datos requeridos
      if (!data.codigo || !data.nombre || !data.estado) {
        throw new Error('Código, nombre y estado son requeridos');
      }

      // Si viene un ID, intentar actualizar; si no existe, crear
      if (data.id && data.id.trim() !== '') {
        const obraExistente = await Obra.findById(data.id.trim());
        if (obraExistente) {
          // Actualizar obra existente
          await obraExistente.update(data);
          logger.info(`Obra actualizada exitosamente con ID: ${data.id}`);
          return await Obra.findById(data.id);
        }
      }

      // Si no existe o no viene ID, crear nueva
      const obraId = await Obra.create(data);
      logger.info(`Obra creada exitosamente con ID: ${obraId}`);
      
      return await Obra.findById(obraId);
    } catch (error) {
      logger.error('Error en actualizarOCrearObra:', error);
      throw error;
    }
  }

  // Procesar múltiples obras (para carga masiva)
  async procesarObrasMasivas(obrasData) {
    try {
      const resultados = {
        exitosas: 0,
        fallidas: 0,
        actualizadas: 0,
        creadas: 0,
        errores: []
      };

      for (const obraData of obrasData) {
        try {
          // Validar que el ID esté presente (obligatorio)
          if (!obraData.id || obraData.id.trim() === '') {
            throw new Error('El ID es obligatorio. Formato requerido: OB-XXXX o MT-XXXX');
          }
          
          const id = obraData.id.trim();
          
          // Validar formato del ID
          const idPattern = /^(OB|MT)-\d{4}$/;
          if (!idPattern.test(id)) {
            throw new Error(`Formato de ID inválido: ${id}. Debe ser OB-XXXX o MT-XXXX (ej: OB-0001, MT-0001)`);
          }
          
          // Verificar si el ID ya existe para determinar si es actualización o creación
          const obraExistente = await Obra.findById(id);
          
          if (obraExistente) {
            // Actualizar obra existente
            await obraExistente.update(obraData);
            resultados.actualizadas++;
            resultados.exitosas++;
          } else {
            // Crear nueva obra con el ID del archivo
            await Obra.create(obraData);
            resultados.creadas++;
            resultados.exitosas++;
          }
        } catch (error) {
          resultados.fallidas++;
          const identificador = obraData.id || obraData.codigo || 'Desconocido';
          resultados.errores.push({
            id: obraData.id || null,
            codigo: obraData.codigo || null,
            error: error.message
          });
          logger.error(`Error al procesar obra ${identificador}:`, error.message);
        }
      }

      logger.info(`Procesamiento masivo completado: ${resultados.exitosas} exitosas (${resultados.creadas} creadas, ${resultados.actualizadas} actualizadas), ${resultados.fallidas} fallidas`);
      
      return resultados;
    } catch (error) {
      logger.error('Error en procesarObrasMasivas:', error);
      throw error;
    }
  }

  async obtenerObrasParaExport(filters = {}) {
    try {
      const rows = await Obra.findAllForExport(filters);
      return rows;
    } catch (error) {
      logger.error('Error en obtenerObrasParaExport:', error);
      throw error;
    }
  }
}

module.exports = new ObraService();

