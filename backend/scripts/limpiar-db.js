/**
 * Script para limpiar la base de datos
 * Elimina todos los datos pero mantiene la estructura de las tablas
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const logger = require('../src/utils/logger');

const DB_PATH = path.join(__dirname, '../database/mantenimientos.db');

function limpiarBaseDatos() {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        logger.error('Error al conectar con la base de datos:', err);
        reject(err);
        return;
      }

      logger.info('Conectado a la base de datos');
      logger.info('Iniciando limpieza de datos...');

      db.serialize(() => {
        // Desactivar foreign keys temporalmente
        db.run('PRAGMA foreign_keys = OFF', (err) => {
          if (err) {
            logger.error('Error al desactivar foreign keys:', err);
            reject(err);
            return;
          }

          // Eliminar datos de historial_estados primero (por foreign key)
          db.run('DELETE FROM historial_estados', (err) => {
            if (err) {
              logger.error('Error al limpiar historial_estados:', err);
              reject(err);
              return;
            }
            logger.info('✓ Tabla historial_estados limpiada');

            // Eliminar datos de obras
            db.run('DELETE FROM obras', (err) => {
              if (err) {
                logger.error('Error al limpiar obras:', err);
                reject(err);
                return;
              }
              logger.info('✓ Tabla obras limpiada');

              // Reactivar foreign keys
              db.run('PRAGMA foreign_keys = ON', (err) => {
                if (err) {
                  logger.error('Error al reactivar foreign keys:', err);
                  reject(err);
                  return;
                }

                // Verificar que las tablas estén vacías
                db.get('SELECT COUNT(*) as count FROM obras', (err, row) => {
                  if (err) {
                    logger.error('Error al verificar obras:', err);
                    reject(err);
                    return;
                  }

                  db.get('SELECT COUNT(*) as count FROM historial_estados', (err, row2) => {
                    if (err) {
                      logger.error('Error al verificar historial:', err);
                      reject(err);
                      return;
                    }

                    logger.info(`\n✓ Base de datos limpiada exitosamente`);
                    logger.info(`  - Obras: ${row.count} registros`);
                    logger.info(`  - Historial: ${row2.count} registros`);
                    logger.info('\nLa base de datos está lista para nuevas pruebas.\n');

                    db.close((err) => {
                      if (err) {
                        reject(err);
                      } else {
                        resolve();
                      }
                    });
                  });
                });
              });
            });
          });
        });
      });
    });
  });
}

// Ejecutar limpieza
limpiarBaseDatos()
  .then(() => {
    console.log('✓ Proceso completado exitosamente');
    process.exit(0);
  })
  .catch((error) => {
    console.error('✗ Error al limpiar la base de datos:', error);
    process.exit(1);
  });






