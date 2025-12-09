const { getDatabase } = require('../utils/database');
const logger = require('../utils/logger');
const { generarSiguienteId, determinarTipoId } = require('../utils/idGenerator');

class Obra {
  constructor(data) {
    this.id = data.id;
    this.codigo = data.codigo;
    this.nombre = data.nombre;
    this.estado = data.estado;
    this.fecha_inicio = data.fecha_inicio;
    this.fecha_fin_estimada = data.fecha_fin_estimada;
    this.responsable = data.responsable;
    this.descripcion = data.descripcion;
    this.provincia = data.provincia;
    this.municipio = data.municipio;
    this.nivel = data.nivel;
    this.no_aula = data.no_aula;
    this.observacion_legal = data.observacion_legal;
    this.observacion_financiero = data.observacion_financiero;
    this.latitud = data.latitud;
    this.longitud = data.longitud;
    this.distrito_minerd_sigede = data.distrito_minerd_sigede;
    this.fecha_inauguracion = data.fecha_inauguracion;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  // Crear nueva obra
  static async create(data) {
    return new Promise(async (resolve, reject) => {
      try {
        // El ID es OBLIGATORIO y debe venir en los datos
        if (!data.id || data.id.trim() === '') {
          reject(new Error('El ID es obligatorio y debe venir en los datos. Formato requerido: OB-XXXX o MT-XXXX'));
          return;
        }
        
        const nuevoId = data.id.trim();
        
        // Validar formato del ID (OB-XXXX o MT-XXXX)
        const idPattern = /^(OB|MT)-\d{4}$/;
        if (!idPattern.test(nuevoId)) {
          reject(new Error(`Formato de ID inválido: ${nuevoId}. Debe ser OB-XXXX o MT-XXXX (ej: OB-0001, MT-0001)`));
          return;
        }
        
        // Nota: La verificación de ID duplicado se hace en el servicio
        // para permitir que procesarObrasMasivas maneje actualizaciones
        
        const db = getDatabase();
        const sql = `
          INSERT INTO obras (
            id, codigo, nombre, estado, fecha_inicio, fecha_fin_estimada, responsable, descripcion,
            provincia, municipio, nivel, no_aula, observacion_legal, observacion_financiero,
            latitud, longitud, distrito_minerd_sigede, fecha_inauguracion
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        const params = [
          nuevoId,
          data.codigo,
          data.nombre,
          data.estado,
          data.fecha_inicio,
          data.fecha_fin_estimada,
          data.responsable,
          data.descripcion,
          data.provincia || null,
          data.municipio || null,
          data.nivel || null,
          data.no_aula || null,
          data.observacion_legal || null,
          data.observacion_financiero || null,
          data.latitud || null,
          data.longitud || null,
          data.distrito_minerd_sigede || null,
          data.fecha_inauguracion || null
        ];

        db.run(sql, params, function(err) {
          if (err) {
            logger.error('Error al crear obra:', err);
            reject(err);
          } else {
            logger.info(`Obra creada con ID: ${nuevoId}`);
            resolve(nuevoId);
          }
        });
      } catch (error) {
        logger.error('Error al generar ID para obra:', error);
        reject(error);
      }
    });
  }

  // Buscar obra por ID
  static async findById(id) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      const sql = 'SELECT * FROM obras WHERE id = ?';
      
      db.get(sql, [id], (err, row) => {
        if (err) {
          logger.error('Error al buscar obra por ID:', err);
          reject(err);
        } else if (row) {
          resolve(new Obra(row));
        } else {
          resolve(null);
        }
      });
    });
  }

  // Buscar obra por código
  static async findByCodigo(codigo) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      const sql = 'SELECT * FROM obras WHERE codigo = ?';
      
      db.get(sql, [codigo], (err, row) => {
        if (err) {
          logger.error('Error al buscar obra por código:', err);
          reject(err);
        } else if (row) {
          resolve(new Obra(row));
        } else {
          resolve(null);
        }
      });
    });
  }

  static _buildWhere(filters = {}) {
    let where = ' WHERE 1=1';
    const params = [];

    if (filters.search) {
      where += ' AND (LOWER(nombre) LIKE LOWER(?) OR LOWER(codigo) LIKE LOWER(?) OR LOWER(responsable) LIKE LOWER(?) OR LOWER(estado) LIKE LOWER(?) OR LOWER(descripcion) LIKE LOWER(?) OR LOWER(id) LIKE LOWER(?))';
      const searchTerm = `%${filters.search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
    }

    if (filters.estado) {
      where += ' AND estado = ?';
      params.push(filters.estado);
    }

    if (filters.responsable) {
      where += ' AND responsable LIKE ?';
      params.push(`%${filters.responsable}%`);
    }

    if (filters.provincia) {
      where += ' AND provincia LIKE ?';
      params.push(`%${filters.provincia}%`);
    }

    if (filters.municipio) {
      where += ' AND municipio LIKE ?';
      params.push(`%${filters.municipio}%`);
    }

    if (filters.nivel) {
      where += ' AND nivel LIKE ?';
      params.push(`%${filters.nivel}%`);
    }

    if (filters.fechaInauguracionDesde) {
      where += ' AND fecha_inauguracion IS NOT NULL AND DATE(fecha_inauguracion) >= DATE(?)';
      params.push(filters.fechaInauguracionDesde);
    }

    if (filters.fechaInauguracionHasta) {
      where += ' AND fecha_inauguracion IS NOT NULL AND DATE(fecha_inauguracion) <= DATE(?)';
      params.push(filters.fechaInauguracionHasta);
    }

    return { where, params };
  }

  static async findAllForExport(filters = {}) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      const built = Obra._buildWhere(filters);
      const sql = `SELECT * FROM obras${built.where} ORDER BY codigo ASC`;

      db.all(sql, built.params, (err, rows) => {
        if (err) {
          logger.error('Error al obtener obras para exportación:', err);
          reject(err);
        } else {
          resolve(rows || []);
        }
      });
    });
  }

  // Contar total con filtros (sin paginar)
  static async count(filters = {}) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      const built = Obra._buildWhere(filters);
      const sql = `SELECT COUNT(*) as total FROM obras${built.where}`;
      db.get(sql, built.params, (err, row) => {
        if (err) {
          logger.error('Error al contar obras:', err);
          reject(err);
        } else {
          resolve(row.total || 0);
        }
      });
    });
  }

  // Buscar obras con filtros
  static async find(filters = {}) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      const built = Obra._buildWhere(filters);
      let sql = `SELECT * FROM obras${built.where}`;
      const params = [...built.params];

      // Ordenamiento
      sql += ' ORDER BY created_at DESC';

      // Paginación
      if (filters.limit) {
        sql += ' LIMIT ?';
        params.push(filters.limit);
        
        if (filters.offset) {
          sql += ' OFFSET ?';
          params.push(filters.offset);
        }
      }

      db.all(sql, params, (err, rows) => {
        if (err) {
          logger.error('Error al buscar obras:', err);
          reject(err);
        } else {
          const obras = rows.map(row => new Obra(row));
          resolve(obras);
        }
      });
    });
  }

  // Actualizar obra
  async update(data) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      const sql = `
        UPDATE obras 
        SET codigo = ?, nombre = ?, estado = ?, fecha_inicio = ?, fecha_fin_estimada = ?, 
            responsable = ?, descripcion = ?, provincia = ?, municipio = ?, nivel = ?,
            no_aula = ?, observacion_legal = ?, observacion_financiero = ?,
            latitud = ?, longitud = ?, distrito_minerd_sigede = ?, fecha_inauguracion = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `;
      
      const params = [
        data.codigo !== undefined ? data.codigo : this.codigo,
        data.nombre !== undefined ? data.nombre : this.nombre,
        data.estado !== undefined ? data.estado : this.estado,
        data.fecha_inicio !== undefined ? data.fecha_inicio : this.fecha_inicio,
        data.fecha_fin_estimada !== undefined ? data.fecha_fin_estimada : this.fecha_fin_estimada,
        data.responsable !== undefined ? data.responsable : this.responsable,
        data.descripcion !== undefined ? data.descripcion : this.descripcion,
        data.provincia !== undefined ? data.provincia : this.provincia,
        data.municipio !== undefined ? data.municipio : this.municipio,
        data.nivel !== undefined ? data.nivel : this.nivel,
        data.no_aula !== undefined ? data.no_aula : this.no_aula,
        data.observacion_legal !== undefined ? data.observacion_legal : this.observacion_legal,
        data.observacion_financiero !== undefined ? data.observacion_financiero : this.observacion_financiero,
        data.latitud !== undefined ? data.latitud : this.latitud,
        data.longitud !== undefined ? data.longitud : this.longitud,
        data.distrito_minerd_sigede !== undefined ? data.distrito_minerd_sigede : this.distrito_minerd_sigede,
        data.fecha_inauguracion !== undefined ? data.fecha_inauguracion : this.fecha_inauguracion,
        this.id
      ];

      db.run(sql, params, function(err) {
        if (err) {
          logger.error('Error al actualizar obra:', err);
          reject(err);
        } else {
          logger.info(`Obra actualizada: ${this.changes} filas afectadas`);
          resolve(this.changes);
        }
      });
    });
  }

  // Eliminar obra
  async delete() {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      const sql = 'DELETE FROM obras WHERE id = ?';
      
      db.run(sql, [this.id], function(err) {
        if (err) {
          logger.error('Error al eliminar obra:', err);
          reject(err);
        } else {
          logger.info(`Obra eliminada: ${this.changes} filas afectadas`);
          resolve(this.changes);
        }
      });
    });
  }

  // Obtener historial de estados
  async getHistorialEstados() {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      const sql = `
        SELECT * FROM historial_estados 
        WHERE obra_id = ? 
        ORDER BY fecha_cambio DESC
      `;
      
      db.all(sql, [this.id], (err, rows) => {
        if (err) {
          logger.error('Error al obtener historial:', err);
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  // Cambiar estado y registrar en historial
  async cambiarEstado(nuevoEstado, usuario, observaciones = '') {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      
      db.serialize(() => {
        // Registrar cambio en historial
        const historialSql = `
          INSERT INTO historial_estados (obra_id, estado_anterior, estado_nuevo, usuario, observaciones)
          VALUES (?, ?, ?, ?, ?)
        `;
        
        db.run(historialSql, [this.id, this.estado, nuevoEstado, usuario, observaciones], (err) => {
          if (err) {
            logger.error('Error al registrar cambio de estado:', err);
            reject(err);
          }
        });

        // Actualizar estado de la obra
        const updateSql = 'UPDATE obras SET estado = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
        
        db.run(updateSql, [nuevoEstado, this.id], function(err) {
          if (err) {
            logger.error('Error al actualizar estado:', err);
            reject(err);
          } else {
            logger.info(`Estado de obra ${this.id} cambiado a ${nuevoEstado}`);
            resolve(this.changes);
          }
        });
      });
    });
  }

  // Convertir a objeto JSON
  toJSON() {
    return {
      id: this.id,
      codigo: this.codigo,
      nombre: this.nombre,
      estado: this.estado,
      fecha_inicio: this.fecha_inicio,
      fecha_fin_estimada: this.fecha_fin_estimada,
      responsable: this.responsable,
      descripcion: this.descripcion,
      provincia: this.provincia,
      municipio: this.municipio,
      nivel: this.nivel,
      no_aula: this.no_aula,
      observacion_legal: this.observacion_legal,
      observacion_financiero: this.observacion_financiero,
      latitud: this.latitud,
      longitud: this.longitud,
      distrito_minerd_sigede: this.distrito_minerd_sigede,
      fecha_inauguracion: this.fecha_inauguracion,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}

module.exports = Obra;

