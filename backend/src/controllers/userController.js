const bcrypt = require('bcryptjs');
const { getSupabase } = require('../utils/supabaseClient');
const logger = require('../utils/logger');

const SALT_ROUNDS = 10;

/**
 * GET /api/users - Listar usuarios (sin password_hash)
 */
async function list(req, res) {
  try {
    const supabase = getSupabase();
    if (!supabase) {
      return res.status(503).json({ error: 'Servicio no configurado.' });
    }

    const { data, error } = await supabase
      .from('users')
      .select('id, nombre, apellido, nombre_usuario, cargo, area, permisos, activo, created_at, updated_at')
      .order('nombre_usuario');

    if (error) {
      logger.error('Error listar usuarios:', error);
      return res.status(500).json({ error: error.message || 'Error al listar usuarios.' });
    }

    res.json({ data: data || [] });
  } catch (err) {
    logger.error('Error en list usuarios:', err);
    res.status(500).json({ error: 'Error al listar usuarios.' });
  }
}

/**
 * POST /api/users - Crear usuario (solo admin)
 * Body: { nombre, apellido, nombre_usuario, password, cargo?, area?, permisos? }
 */
async function create(req, res) {
  try {
    const { nombre, apellido, nombre_usuario, password, cargo, area, permisos } = req.body;

    if (!nombre || !apellido || !nombre_usuario || !password) {
      return res.status(400).json({
        error: 'Faltan campos requeridos: nombre, apellido, nombre_usuario, password.',
      });
    }

    const supabase = getSupabase();
    if (!supabase) {
      return res.status(503).json({ error: 'Servicio no configurado.' });
    }

    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

    const { data, error } = await supabase
      .from('users')
      .insert({
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        nombre_usuario: nombre_usuario.trim(),
        password_hash,
        cargo: (cargo || '').trim() || null,
        area: (area || '').trim() || null,
        permisos: Array.isArray(permisos) ? permisos : [],
        activo: true,
      })
      .select('id, nombre, apellido, nombre_usuario, cargo, area, permisos, activo, created_at')
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(409).json({ error: 'El nombre de usuario ya existe.' });
      }
      logger.error('Error crear usuario:', error);
      return res.status(500).json({ error: error.message || 'Error al crear usuario.' });
    }

    res.status(201).json({ data });
  } catch (err) {
    logger.error('Error en create usuario:', err);
    res.status(500).json({ error: 'Error al crear usuario.' });
  }
}

/**
 * PUT /api/users/:id - Actualizar usuario (solo admin)
 * Body: { nombre?, apellido?, nombre_usuario?, cargo?, area?, permisos?, activo?, password? }
 */
async function update(req, res) {
  try {
    const { id } = req.params;
    const { nombre, apellido, nombre_usuario, cargo, area, permisos, activo, password } = req.body;

    const supabase = getSupabase();
    if (!supabase) {
      return res.status(503).json({ error: 'Servicio no configurado.' });
    }

    const updates = {};
    if (nombre !== undefined) updates.nombre = nombre.trim();
    if (apellido !== undefined) updates.apellido = apellido.trim();
    if (nombre_usuario !== undefined) updates.nombre_usuario = nombre_usuario.trim();
    if (cargo !== undefined) updates.cargo = (cargo || '').trim() || null;
    if (area !== undefined) updates.area = (area || '').trim() || null;
    if (permisos !== undefined) updates.permisos = Array.isArray(permisos) ? permisos : [];
    if (activo !== undefined) updates.activo = !!activo;
    if (password && String(password).length >= 6) {
      updates.password_hash = await bcrypt.hash(password, SALT_ROUNDS);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No hay campos a actualizar.' });
    }

    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select('id, nombre, apellido, nombre_usuario, cargo, area, permisos, activo, updated_at')
      .single();

    if (error) {
      logger.error('Error actualizar usuario:', error);
      return res.status(500).json({ error: error.message || 'Error al actualizar.' });
    }

    if (!data) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }

    res.json({ data });
  } catch (err) {
    logger.error('Error en update usuario:', err);
    res.status(500).json({ error: 'Error al actualizar usuario.' });
  }
}

/**
 * DELETE /api/users/:id - Desactivar o eliminar (solo admin)
 * Por seguridad, desactivamos en lugar de borrar.
 */
async function remove(req, res) {
  try {
    const { id } = req.params;

    const supabase = getSupabase();
    if (!supabase) {
      return res.status(503).json({ error: 'Servicio no configurado.' });
    }

    const { error } = await supabase.from('users').update({ activo: false }).eq('id', id);

    if (error) {
      logger.error('Error desactivar usuario:', error);
      return res.status(500).json({ error: error.message || 'Error al desactivar usuario.' });
    }

    res.json({ success: true, message: 'Usuario desactivado.' });
  } catch (err) {
    logger.error('Error en remove usuario:', err);
    res.status(500).json({ error: 'Error al desactivar usuario.' });
  }
}

module.exports = { list, create, update, remove };
