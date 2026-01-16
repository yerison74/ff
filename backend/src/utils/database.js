const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const logger = require('./logger');

const DB_PATH = path.join(__dirname, '../../database/mantenimientos.db');

let db;

// Inicializar conexión a la base de datos
function initializeDatabase() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        logger.error('Error al conectar con la base de datos:', err);
        reject(err);
      } else {
        logger.info('Conectado a la base de datos SQLite');
        createTables().then(resolve).catch(reject);
      }
    });
  });
}

// Crear tablas si no existen
function createTables() {
  return new Promise((resolve, reject) => {
    const createObrasTable = `
      CREATE TABLE IF NOT EXISTS obras (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        id_obra VARCHAR(50) UNIQUE, -- ID de la obra (formato: OB-0000 o MT-0000)
        codigo VARCHAR(50) UNIQUE NOT NULL,
        nombre VARCHAR(255) NOT NULL,
        estado VARCHAR(50) NOT NULL,
        fecha_inicio DATE,
        fecha_fin_estimada DATE,
        responsable VARCHAR(100),
        descripcion TEXT,
        provincia VARCHAR(100),
        municipio VARCHAR(100),
        nivel VARCHAR(50),
        no_aula INTEGER,
        observacion_legal TEXT,
        observacion_financiero TEXT,
        latitud VARCHAR(20),
        longitud VARCHAR(20),
        distrito_minerd_sigede VARCHAR(20),
        fecha_inauguracion DATE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    const createHistorialTable = `
      CREATE TABLE IF NOT EXISTS historial_estados (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        obra_id INTEGER NOT NULL,
        estado_anterior VARCHAR(50),
        estado_nuevo VARCHAR(50) NOT NULL,
        fecha_cambio DATETIME DEFAULT CURRENT_TIMESTAMP,
        usuario VARCHAR(100),
        observaciones TEXT,
        FOREIGN KEY (obra_id) REFERENCES obras (id)
      )
    `;

    const createIndices = `
      CREATE INDEX IF NOT EXISTS idx_obras_codigo ON obras(codigo);
      CREATE INDEX IF NOT EXISTS idx_obras_estado ON obras(estado);
      CREATE INDEX IF NOT EXISTS idx_obras_nombre ON obras(nombre);
      CREATE INDEX IF NOT EXISTS idx_historial_obra_id ON historial_estados(obra_id);
    `;

    db.serialize(() => {
      db.run(createObrasTable, (err) => {
        if (err) {
          logger.error('Error al crear tabla obras:', err);
          reject(err);
        } else {
          logger.info('Tabla obras creada/verificada');
          // Agregar nuevas columnas si no existen (migración)
          addNewColumns().then(() => {
            db.run(createHistorialTable, (err) => {
              if (err) {
                logger.error('Error al crear tabla historial_estados:', err);
                reject(err);
              } else {
                logger.info('Tabla historial_estados creada/verificada');
              }
            });

            // Crear tablas de trámites
            const createTramitesTable = `
              CREATE TABLE IF NOT EXISTS tramites (
                id VARCHAR(50) PRIMARY KEY,
                titulo VARCHAR(255) NOT NULL,
                nombre_destinatario VARCHAR(255) NOT NULL,
                area_destinatario VARCHAR(100) NOT NULL,
                area_destino_final VARCHAR(100) NOT NULL,
                estado VARCHAR(50) DEFAULT 'en_transito',
                codigo_barras VARCHAR(50),
                archivo_pdf VARCHAR(255),
                nombre_archivo VARCHAR(255),
                fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
              )
            `;

            const createMovimientosTable = `
              CREATE TABLE IF NOT EXISTS movimientos_tramites (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                tramite_id VARCHAR(50) NOT NULL,
                area_origen VARCHAR(100) NOT NULL,
                area_destino VARCHAR(100) NOT NULL,
                fecha_movimiento DATETIME DEFAULT CURRENT_TIMESTAMP,
                observaciones TEXT,
                usuario VARCHAR(100),
                FOREIGN KEY (tramite_id) REFERENCES tramites (id)
              )
            `;

            db.run(createTramitesTable, (err) => {
              if (err) {
                logger.error('Error al crear tabla tramites:', err);
                reject(err);
              } else {
                logger.info('Tabla tramites creada/verificada');
                db.run(createMovimientosTable, (err) => {
                  if (err) {
                    logger.error('Error al crear tabla movimientos_tramites:', err);
                    reject(err);
                  } else {
                    logger.info('Tabla movimientos_tramites creada/verificada');
                  }
                });
              }
            });

            db.run(createIndices, (err) => {
              if (err) {
                logger.error('Error al crear índices:', err);
                reject(err);
              } else {
                logger.info('Índices creados/verificados');
                
                // Crear índices para trámites
                const createTramitesIndices = `
                  CREATE INDEX IF NOT EXISTS idx_tramites_id ON tramites(id);
                  CREATE INDEX IF NOT EXISTS idx_tramites_estado ON tramites(estado);
                  CREATE INDEX IF NOT EXISTS idx_tramites_area_destinatario ON tramites(area_destinatario);
                  CREATE INDEX IF NOT EXISTS idx_movimientos_tramite_id ON movimientos_tramites(tramite_id);
                `;
                
                db.run(createTramitesIndices, (err) => {
                  if (err) {
                    logger.error('Error al crear índices de trámites:', err);
                  } else {
                    logger.info('Índices de trámites creados/verificados');
                  }
                  resolve();
                });
              }
            });
          }).catch(reject);
        }
      });
    });
  });
}

// Agregar nuevas columnas a la tabla obras si no existen (migración)
function addNewColumns() {
  return new Promise((resolve, reject) => {
    const columns = [
      { name: 'id_obra', type: 'VARCHAR(50)' },
      { name: 'provincia', type: 'VARCHAR(100)' },
      { name: 'municipio', type: 'VARCHAR(100)' },
      { name: 'nivel', type: 'VARCHAR(50)' },
      { name: 'no_aula', type: 'INTEGER' },
      { name: 'observacion_legal', type: 'TEXT' },
      { name: 'observacion_financiero', type: 'TEXT' },
      { name: 'latitud', type: 'VARCHAR(20)' },
      { name: 'longitud', type: 'VARCHAR(20)' },
      { name: 'distrito_minerd_sigede', type: 'VARCHAR(20)' },
      { name: 'fecha_inauguracion', type: 'DATE' }
    ];

    const checkColumnExists = (columnName) => {
      return new Promise((resolve, reject) => {
        db.all("PRAGMA table_info(obras)", (err, rows) => {
          if (err) {
            reject(err);
          } else {
            const exists = rows.some(row => row.name === columnName);
            resolve(exists);
          }
        });
      });
    };

    const addColumn = (column) => {
      return new Promise((resolve, reject) => {
        checkColumnExists(column.name).then(exists => {
          if (!exists) {
            const sql = `ALTER TABLE obras ADD COLUMN ${column.name} ${column.type}`;
            db.run(sql, (err) => {
              if (err) {
                logger.error(`Error al agregar columna ${column.name}:`, err);
                reject(err);
              } else {
                logger.info(`Columna ${column.name} agregada exitosamente`);
                resolve();
              }
            });
          } else {
            resolve();
          }
        }).catch(reject);
      });
    };

    // Agregar todas las columnas secuencialmente
    let promise = Promise.resolve();
    columns.forEach(column => {
      promise = promise.then(() => addColumn(column));
    });

    promise.then(() => resolve()).catch(reject);
  });
}

// Obtener instancia de la base de datos
function getDatabase() {
  if (!db) {
    throw new Error('Base de datos no inicializada');
  }
  return db;
}

// Cerrar conexión a la base de datos
function closeDatabase() {
  return new Promise((resolve, reject) => {
    if (db) {
      db.close((err) => {
        if (err) {
          logger.error('Error al cerrar la base de datos:', err);
          reject(err);
        } else {
          logger.info('Conexión a la base de datos cerrada');
          resolve();
        }
      });
    } else {
      resolve();
    }
  });
}

module.exports = {
  initializeDatabase,
  getDatabase,
  closeDatabase
};

