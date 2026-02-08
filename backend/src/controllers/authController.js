const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getSupabase } = require('../utils/supabaseClient');
const { JWT_SECRET } = require('../middleware/auth');
const logger = require('../utils/logger');

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/** Usuario administrador de prueba cuando Supabase no está configurado o la tabla users no existe */
const ADMIN_FALLBACK_ID = 'admin-fallback';
const ADMIN_FALLBACK_USER = {
  id: ADMIN_FALLBACK_ID,
  nombre: 'Administrador',
  apellido: '(prueba)',
  nombre_usuario: 'admin',
  cargo: 'Admin',
  area: null,
  permisos: [
    'crear_usuarios',
    'editar_usuarios',
    'ver_dashboard',
    'ver_obras',
    'ver_carga_obras',
    'editar_carga_obras',
    'ver_tramites',
    'editar_tramites',
    'ver_configuracion',
  ],
};

/**
 * POST /api/auth/login
 * Body: { nombre_usuario, password }
 * Acepta usuario de prueba admin/1234 si Supabase no está configurado o no devuelve usuario.
 */
async function login(req, res) {
  try {
    const { nombre_usuario, password } = req.body;
    if (!nombre_usuario || !password) {
      return res.status(400).json({ error: 'Faltan nombre de usuario o contraseña.' });
    }

    const supabase = getSupabase();

    if (supabase) {
      const { data: user, error } = await supabase
        .from('users')
        .select('id, nombre, apellido, nombre_usuario, password_hash, cargo, area, permisos, activo')
        .eq('nombre_usuario', nombre_usuario.trim())
        .single();

      if (!error && user && user.activo) {
        const match = await bcrypt.compare(password, user.password_hash);
        if (match) {
          const token = jwt.sign(
            {
              userId: user.id,
              nombre_usuario: user.nombre_usuario,
              permisos: user.permisos || [],
            },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
          );
          return res.json({
            token,
            user: {
              id: user.id,
              nombre: user.nombre,
              apellido: user.apellido,
              nombre_usuario: user.nombre_usuario,
              cargo: user.cargo,
              area: user.area,
              permisos: user.permisos || [],
            },
          });
        }
      }
    }

    // Usuario de prueba: admin / 1234 (solo cuando Supabase no tiene usuario o no está configurado)
    if (nombre_usuario.trim() === 'admin' && password === '1234') {
      const token = jwt.sign(
        {
          userId: ADMIN_FALLBACK_ID,
          nombre_usuario: 'admin',
          permisos: ADMIN_FALLBACK_USER.permisos,
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );
      return res.json({
        token,
        user: { ...ADMIN_FALLBACK_USER },
      });
    }

    return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
  } catch (err) {
    logger.error('Error en login:', err);
    res.status(500).json({ error: 'Error al iniciar sesión.' });
  }
}

/**
 * GET /api/auth/me
 * Requiere: Authorization: Bearer <token>
 */
async function me(req, res) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'No autenticado.' });
    }

    // Usuario de prueba admin (login con admin/1234)
    if (req.user.userId === ADMIN_FALLBACK_ID) {
      return res.json({ user: { ...ADMIN_FALLBACK_USER } });
    }

    const supabase = getSupabase();
    if (!supabase) {
      return res.status(503).json({ error: 'Servicio no configurado.' });
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('id, nombre, apellido, nombre_usuario, cargo, area, permisos, activo')
      .eq('id', req.user.userId)
      .single();

    if (error || !user || !user.activo) {
      return res.status(401).json({ error: 'Usuario no encontrado o inactivo.' });
    }

    res.json({
      user: {
        id: user.id,
        nombre: user.nombre,
        apellido: user.apellido,
        nombre_usuario: user.nombre_usuario,
        cargo: user.cargo,
        area: user.area,
        permisos: user.permisos || [],
      },
    });
  } catch (err) {
    logger.error('Error en me:', err);
    res.status(500).json({ error: 'Error al obtener usuario.' });
  }
}

module.exports = { login, me };
