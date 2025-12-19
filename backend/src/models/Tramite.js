const { getDatabase } = require('../utils/database');
const logger = require('../utils/logger');
const path = require('path');
const fs = require('fs').promises;

class Tramite {
  constructor(data) {
    this.id = data.id;
    this.titulo = data.titulo;
    this.nombre_destinatario = data.nombre_destinatario;
    this.area_destinatario = data.area_destinatario;
    this.area_destino_final = data.area_destino_final;
    this.fecha_creacion = data.fecha_creacion;
    this.estado = data.estado || 'en_transito';
    this.codigo_barras = data.codigo_barras;
    this.archivo_pdf = data.archivo_pdf;
    this.nombre_archivo = data.nombre_archivo;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  // Crear nuevo trámite
  static async create(data) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      const codigoBarras = data.id ? data.id.replace('TR-', '') : Date.now().toString();
      
      const sql = `
        INSERT INTO tramites (
          id, titulo, nombre_destinatario, area_destinatario, 
          area_destino_final, estado, codigo_barras, archivo_pdf, nombre_archivo
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      db.run(sql, [
        data.id,
        data.titulo,
        data.nombre_destinatario,
        data.area_destinatario,
        data.area_destino_final,
        data.estado || 'en_transito',
        codigoBarras,
        data.archivo_pdf || null,
        data.nombre_archivo || null
      ], function(err) {
        if (err) {
          logger.error('Error al crear trámite:', err);
          reject(err);
        } else {
          logger.info(`Trámite creado con ID: ${data.id}`);
          resolve(new Tramite({ ...data, codigo_barras: codigoBarras }));
        }
      });
    });
  }

  // Buscar trámite por ID
  static async findById(id) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      const sql = 'SELECT * FROM tramites WHERE id = ?';

      db.get(sql, [id], (err, row) => {
        if (err) {
          logger.error('Error al buscar trámite por ID:', err);
          reject(err);
        } else if (!row) {
          reject(new Error('Trámite no encontrado'));
        } else {
          resolve(new Tramite(row));
        }
      });
    });
  }

  // Buscar trámites con filtros
  static async find(filters = {}) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      let sql = 'SELECT * FROM tramites WHERE 1=1';
      const params = [];

      if (filters.search) {
        sql += ` AND (
          id LIKE ? OR 
          titulo LIKE ? OR 
          nombre_destinatario LIKE ? OR 
          area_destinatario LIKE ? OR 
          area_destino_final LIKE ?
        )`;
        const searchTerm = `%${filters.search}%`;
        params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
      }

      if (filters.estado) {
        sql += ' AND estado = ?';
        params.push(filters.estado);
      }

      if (filters.area) {
        sql += ' AND (area_destinatario = ? OR area_destino_final = ?)';
        params.push(filters.area, filters.area);
      }

      sql += ' ORDER BY fecha_creacion DESC';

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
          logger.error('Error al buscar trámites:', err);
          reject(err);
        } else {
          const tramites = rows.map(row => new Tramite(row));
          resolve(tramites);
        }
      });
    });
  }

  // Contar trámites
  static async count(filters = {}) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      let sql = 'SELECT COUNT(*) as total FROM tramites WHERE 1=1';
      const params = [];

      if (filters.search) {
        sql += ` AND (
          id LIKE ? OR 
          titulo LIKE ? OR 
          nombre_destinatario LIKE ? OR 
          area_destinatario LIKE ? OR 
          area_destino_final LIKE ?
        )`;
        const searchTerm = `%${filters.search}%`;
        params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
      }

      if (filters.estado) {
        sql += ' AND estado = ?';
        params.push(filters.estado);
      }

      if (filters.area) {
        sql += ' AND (area_destinatario = ? OR area_destino_final = ?)';
        params.push(filters.area, filters.area);
      }

      db.get(sql, params, (err, row) => {
        if (err) {
          logger.error('Error al contar trámites:', err);
          reject(err);
        } else {
          resolve(row.total);
        }
      });
    });
  }

  // Actualizar trámite
  async update(data) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      const sql = `
        UPDATE tramites SET
          titulo = ?,
          nombre_destinatario = ?,
          area_destinatario = ?,
          area_destino_final = ?,
          estado = ?,
          archivo_pdf = ?,
          nombre_archivo = ?,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `;

      db.run(sql, [
        data.titulo || this.titulo,
        data.nombre_destinatario || this.nombre_destinatario,
        data.area_destinatario || this.area_destinatario,
        data.area_destino_final || this.area_destino_final,
        data.estado || this.estado,
        data.archivo_pdf !== undefined ? data.archivo_pdf : this.archivo_pdf,
        data.nombre_archivo || this.nombre_archivo,
        this.id
      ], (err) => {
        if (err) {
          logger.error('Error al actualizar trámite:', err);
          reject(err);
        } else {
          logger.info(`Trámite ${this.id} actualizado`);
          Object.assign(this, data);
          resolve(this);
        }
      });
    });
  }

  // Eliminar trámite
  async delete() {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      
      // Eliminar archivo PDF si existe
      if (this.archivo_pdf) {
        const filePath = path.join(__dirname, '../../uploads/tramites', this.archivo_pdf);
        fs.unlink(filePath).catch(err => {
          logger.warn(`No se pudo eliminar archivo ${filePath}:`, err.message);
        });
      }

      // Eliminar movimientos asociados
      db.run('DELETE FROM movimientos_tramites WHERE tramite_id = ?', [this.id], (err) => {
        if (err) {
          logger.error('Error al eliminar movimientos:', err);
        }
      });

      // Eliminar trámite
      const sql = 'DELETE FROM tramites WHERE id = ?';
      db.run(sql, [this.id], (err) => {
        if (err) {
          logger.error('Error al eliminar trámite:', err);
          reject(err);
        } else {
          logger.info(`Trámite ${this.id} eliminado`);
          resolve();
        }
      });
    });
  }

  // Obtener historial de movimientos
  async getHistorial() {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      const sql = `
        SELECT * FROM movimientos_tramites 
        WHERE tramite_id = ? 
        ORDER BY fecha_movimiento DESC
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

  // Registrar movimiento
  async registrarMovimiento(data) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      const sql = `
        INSERT INTO movimientos_tramites (
          tramite_id, area_origen, area_destino, observaciones, usuario
        ) VALUES (?, ?, ?, ?, ?)
      `;

      db.run(sql, [
        this.id,
        data.area_origen,
        data.area_destino,
        data.observaciones || null,
        data.usuario || null
      ], function(err) {
        if (err) {
          logger.error('Error al registrar movimiento:', err);
          reject(err);
        } else {
          logger.info(`Movimiento registrado para trámite ${this.id}`);
          resolve({
            id: this.lastID,
            tramite_id: this.id,
            area_origen: data.area_origen,
            area_destino: data.area_destino,
            fecha_movimiento: new Date().toISOString(),
            observaciones: data.observaciones,
            usuario: data.usuario
          });
        }
      });
    });
  }
}

module.exports = Tramite;
