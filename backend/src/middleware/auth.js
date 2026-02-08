const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-cambiar-en-produccion';

/**
 * Middleware: verifica JWT y adjunta req.user (id, nombre_usuario, permisos).
 * No bloquea si no hay token (req.user queda undefined).
 */
function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    logger.debug('Token inválido o expirado:', err.message);
    next();
  }
}

/**
 * Middleware: exige autenticación. Responde 401 si no hay usuario.
 */
function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'No autenticado. Inicia sesión.' });
  }
  next();
}

/**
 * Middleware: exige que el usuario tenga al menos uno de los permisos indicados.
 * Debe usarse después de requireAuth.
 */
function requirePermiso(...permisosRequeridos) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'No autenticado.' });
    }
    const userPermisos = req.user.permisos || [];
    const tiene = permisosRequeridos.some((p) => userPermisos.includes(p));
    if (!tiene) {
      return res.status(403).json({ error: 'Sin permiso para esta acción.' });
    }
    next();
  };
}

/**
 * Exige permiso de administración de usuarios (crear o editar).
 */
const requireAdminUsuarios = requirePermiso('crear_usuarios', 'editar_usuarios');

module.exports = {
  optionalAuth,
  requireAuth,
  requirePermiso,
  requireAdminUsuarios,
  JWT_SECRET,
};
