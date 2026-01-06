const { getDatabase } = require('./database');
const logger = require('./logger');

/**
 * Genera el siguiente ID alfanumérico para obras o mantenimientos
 * @param {string} tipo - 'OB' para obras, 'MT' para mantenimientos
 * @returns {Promise<string>} - ID en formato "OB-0000" o "MT-0000"
 */
async function generarSiguienteId(tipo = 'OB') {
  return new Promise((resolve, reject) => {
    const db = getDatabase();
    const prefix = tipo.toUpperCase();
    
    // Buscar el último ID con este prefijo
    const sql = `
      SELECT id FROM obras 
      WHERE id LIKE ? 
      ORDER BY CAST(SUBSTR(id, 4) AS INTEGER) DESC 
      LIMIT 1
    `;
    
    db.get(sql, [`${prefix}-%`], (err, row) => {
      if (err) {
        logger.error('Error al buscar último ID:', err);
        reject(err);
        return;
      }
      
      let siguienteNumero = 1;
      
      if (row && row.id) {
        // Extraer el número del último ID (ej: "OB-0001" -> 1)
        const match = row.id.match(/-(\d+)$/);
        if (match) {
          siguienteNumero = parseInt(match[1], 10) + 1;
        }
      }
      
      // Formatear con 4 dígitos: "OB-0001", "OB-0002", etc.
      const nuevoId = `${prefix}-${String(siguienteNumero).padStart(4, '0')}`;
      
      logger.info(`ID generado: ${nuevoId}`);
      resolve(nuevoId);
    });
  });
}

/**
 * Determina el tipo de ID basado en el estado o tipo de registro
 * Por defecto, todas las obras usan 'OB'
 * @param {object} data - Datos de la obra/mantenimiento
 * @returns {string} - 'OB' o 'MT'
 */
function determinarTipoId(data) {
  // Por ahora, todas son obras (OB)
  // En el futuro se puede determinar basándose en el estado o un campo específico
  return 'OB';
}

module.exports = {
  generarSiguienteId,
  determinarTipoId
};






