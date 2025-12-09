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
        obra_id VARCHAR(10) NOT NULL,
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
          // Ejecutar migración de ID a alfanumérico primero (esto puede recrear la tabla)
          migrateIdToAlphanumeric().then(() => {
            // Agregar nuevas columnas si no existen (migración)
            addNewColumns().then(() => {
              // Migrar historial_estados también
              migrateHistorialEstados().then(() => {
                db.run(createHistorialTable, (err) => {
                  if (err) {
                    logger.error('Error al crear tabla historial_estados:', err);
                    reject(err);
                  } else {
                    logger.info('Tabla historial_estados creada/verificada');
                  }
                });

                db.run(createIndices, (err) => {
                  if (err) {
                    logger.error('Error al crear índices:', err);
                    reject(err);
                  } else {
                    logger.info('Índices creados/verificados');
                    resolve();
                  }
                });
              }).catch(reject);
            }).catch(reject);
          }).catch(reject);
        }
      });
    });
  });
}

// Migración: Cambiar id de INTEGER a VARCHAR y regenerar IDs
function migrateIdToAlphanumeric() {
  return new Promise((resolve, reject) => {
    // Verificar si la tabla existe
    db.all("SELECT name FROM sqlite_master WHERE type='table' AND name='obras'", (err, tables) => {
      if (err) {
        logger.error('Error al verificar tabla obras:', err);
        reject(err);
        return;
      }
      
      if (tables.length === 0) {
        // La tabla no existe, se creará con el nuevo esquema
        logger.info('Tabla obras no existe, se creará con nuevo esquema');
        resolve();
        return;
      }
      
      // Verificar si la migración ya se realizó
      db.all("PRAGMA table_info(obras)", (err, columns) => {
        if (err) {
          logger.error('Error al verificar estructura de tabla:', err);
          reject(err);
          return;
        }
        
        if (!columns || columns.length === 0) {
          logger.info('Tabla obras vacía, se recreará con nuevo esquema');
          recreateObrasTable().then(resolve).catch(reject);
          return;
        }
        
        const idColumn = columns.find(col => col.name === 'id');
        // En SQLite, el tipo puede venir como 'VARCHAR' o 'TEXT' dependiendo de cómo se creó
        // También verificamos si el tipo NO es INTEGER (que sería el tipo antiguo)
        if (idColumn) {
          const tipoId = (idColumn.type || '').toUpperCase();
          // Si el tipo no es INTEGER, asumimos que ya está migrado
          if (tipoId !== 'INTEGER' && tipoId !== 'INT') {
            logger.info('Migración de ID ya realizada, omitiendo...');
            resolve();
            return;
          }
        }
        
        logger.info('Iniciando migración de ID a formato alfanumérico...');
        
        // Obtener todos los registros actuales
        db.all("SELECT * FROM obras ORDER BY id ASC", (err, rows) => {
        if (err) {
          logger.error('Error al obtener obras:', err);
          reject(err);
          return;
        }
        
        if (rows.length === 0) {
          logger.info('No hay obras para migrar');
          // Solo necesitamos recrear la tabla con el nuevo esquema
          recreateObrasTable().then(resolve).catch(reject);
          return;
        }
        
        logger.info(`Migrando ${rows.length} obras...`);
        
        // Crear tabla temporal con nuevo esquema
        db.serialize(() => {
          // 1. Crear tabla temporal con nuevo esquema
          const createTempTable = `
            CREATE TABLE IF NOT EXISTS obras_new (
              id VARCHAR(10) PRIMARY KEY,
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
          
          db.run(createTempTable, (err) => {
            if (err) {
              logger.error('Error al crear tabla temporal:', err);
              reject(err);
              return;
            }
            
            // 2. Migrar datos con nuevos IDs
            let processed = 0;
            const total = rows.length;
            
            const processNext = () => {
              if (processed >= total) {
                // 3. Eliminar tabla antigua
                db.run("DROP TABLE IF EXISTS obras", (err) => {
                  if (err) {
                    logger.error('Error al eliminar tabla antigua:', err);
                    reject(err);
                    return;
                  }
                  
                  // 4. Renombrar tabla nueva
                  db.run("ALTER TABLE obras_new RENAME TO obras", (err) => {
                    if (err) {
                      logger.error('Error al renombrar tabla:', err);
                      reject(err);
                      return;
                    }
                    
                    // 5. Recrear índices
                    const createIndices = `
                      CREATE INDEX IF NOT EXISTS idx_obras_codigo ON obras(codigo);
                      CREATE INDEX IF NOT EXISTS idx_obras_estado ON obras(estado);
                      CREATE INDEX IF NOT EXISTS idx_obras_nombre ON obras(nombre);
                    `;
                    
                    db.run(createIndices, (err) => {
                      if (err) {
                        logger.error('Error al recrear índices:', err);
                        reject(err);
                        return;
                      }
                      
                      logger.info(`Migración completada: ${total} obras migradas`);
                      resolve();
                    });
                  });
                });
                return;
              }
              
              const row = rows[processed];
              // Generar ID secuencial durante la migración: OB-0001, OB-0002, etc.
              const nuevoId = `OB-${String(processed + 1).padStart(4, '0')}`;
              
              const insertSql = `
                INSERT INTO obras_new (
                  id, codigo, nombre, estado, fecha_inicio, fecha_fin_estimada, responsable, descripcion,
                  provincia, municipio, nivel, no_aula, observacion_legal, observacion_financiero,
                  latitud, longitud, distrito_minerd_sigede, fecha_inauguracion, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              `;
              
              db.run(insertSql, [
                nuevoId,
                row.codigo,
                row.nombre,
                row.estado,
                row.fecha_inicio,
                row.fecha_fin_estimada,
                row.responsable,
                row.descripcion,
                row.provincia,
                row.municipio,
                row.nivel,
                row.no_aula,
                row.observacion_legal,
                row.observacion_financiero,
                row.latitud,
                row.longitud,
                row.distrito_minerd_sigede,
                row.fecha_inauguracion,
                row.created_at,
                row.updated_at
              ], (err) => {
                if (err) {
                  logger.error(`Error al migrar obra ${row.id}:`, err);
                  reject(err);
                  return;
                }
                
                processed++;
                processNext();
              });
            };
            
            processNext();
          });
        });
      });
      });
    });
  });
}

// Migrar tabla historial_estados para usar VARCHAR en obra_id
function migrateHistorialEstados() {
  return new Promise((resolve, reject) => {
    // Verificar si la tabla existe
    db.all("SELECT name FROM sqlite_master WHERE type='table' AND name='historial_estados'", (err, tables) => {
      if (err) {
        logger.error('Error al verificar tabla historial_estados:', err);
        reject(err);
        return;
      }
      
      if (tables.length === 0) {
        // La tabla no existe, se creará con el nuevo esquema
        logger.info('Tabla historial_estados no existe, se creará con nuevo esquema');
        resolve();
        return;
      }
      
      // Verificar si ya está migrada
      db.all("PRAGMA table_info(historial_estados)", (err, columns) => {
        if (err) {
          logger.error('Error al verificar estructura de historial_estados:', err);
          reject(err);
          return;
        }
        
        const obraIdColumn = columns.find(col => col.name === 'obra_id');
        if (obraIdColumn) {
          const tipoObraId = (obraIdColumn.type || '').toUpperCase();
          // Si el tipo no es INTEGER, asumimos que ya está migrado
          if (tipoObraId !== 'INTEGER' && tipoObraId !== 'INT') {
            logger.info('Migración de historial_estados ya realizada, omitiendo...');
            resolve();
            return;
          }
        }
        
        logger.info('Migrando tabla historial_estados...');
        
        // Obtener todos los registros
        db.all("SELECT * FROM historial_estados", (err, rows) => {
          if (err) {
            logger.error('Error al obtener registros de historial:', err);
            reject(err);
            return;
          }
          
          db.serialize(() => {
            // Crear tabla temporal
            const createTempTable = `
              CREATE TABLE IF NOT EXISTS historial_estados_new (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                obra_id VARCHAR(10) NOT NULL,
                estado_anterior VARCHAR(50),
                estado_nuevo VARCHAR(50) NOT NULL,
                fecha_cambio DATETIME DEFAULT CURRENT_TIMESTAMP,
                usuario VARCHAR(100),
                observaciones TEXT,
                FOREIGN KEY (obra_id) REFERENCES obras (id)
              )
            `;
            
            db.run(createTempTable, (err) => {
              if (err) {
                logger.error('Error al crear tabla temporal historial:', err);
                reject(err);
                return;
              }
              
              if (rows.length === 0) {
                // No hay datos, solo recrear la tabla
                db.run("DROP TABLE IF EXISTS historial_estados", (err) => {
                  if (err) {
                    reject(err);
                    return;
                  }
                  db.run("ALTER TABLE historial_estados_new RENAME TO historial_estados", (err) => {
                    if (err) {
                      reject(err);
                      return;
                    }
                    logger.info('Tabla historial_estados migrada (sin datos)');
                    resolve();
                  });
                });
                return;
              }
              
              // Como los IDs han cambiado, no podemos mapear el historial antiguo
              // Eliminamos el historial existente y lo recreamos vacío
              // Se recreará automáticamente cuando haya nuevos cambios de estado
              logger.warn('Eliminando historial existente (se recreará con nuevos IDs cuando se generen cambios)');
              
              db.run("DROP TABLE IF EXISTS historial_estados", (err) => {
                if (err) {
                  reject(err);
                  return;
                }
                db.run("ALTER TABLE historial_estados_new RENAME TO historial_estados", (err) => {
                  if (err) {
                    reject(err);
                    return;
                  }
                  logger.info('Tabla historial_estados migrada');
                  resolve();
                });
              });
            });
          });
        });
      });
    });
  });
}

// Recrear tabla obras con nuevo esquema (para tablas vacías)
function recreateObrasTable() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run("DROP TABLE IF EXISTS obras", (err) => {
        if (err) {
          reject(err);
          return;
        }
        
        const createObrasTable = `
          CREATE TABLE IF NOT EXISTS obras (
            id VARCHAR(10) PRIMARY KEY,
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
        
        db.run(createObrasTable, (err) => {
          if (err) {
            reject(err);
            return;
          }
          
          const createIndices = `
            CREATE INDEX IF NOT EXISTS idx_obras_codigo ON obras(codigo);
            CREATE INDEX IF NOT EXISTS idx_obras_estado ON obras(estado);
            CREATE INDEX IF NOT EXISTS idx_obras_nombre ON obras(nombre);
          `;
          
          db.run(createIndices, (err) => {
            if (err) {
              reject(err);
              return;
            }
            resolve();
          });
        });
      });
    });
  });
}

// Agregar nuevas columnas a la tabla obras si no existen (migración)
function addNewColumns() {
  return new Promise((resolve, reject) => {
    // Verificar si la tabla existe
    db.all("SELECT name FROM sqlite_master WHERE type='table' AND name='obras'", (err, tables) => {
      if (err) {
        logger.error('Error al verificar tabla obras:', err);
        reject(err);
        return;
      }
      
      if (tables.length === 0) {
        // La tabla no existe, no hay columnas que agregar
        logger.info('Tabla obras no existe, omitiendo agregar columnas');
        resolve();
        return;
      }
      
      const columns = [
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

