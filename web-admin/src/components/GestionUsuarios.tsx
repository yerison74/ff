import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControlLabel,
  Checkbox,
  Alert,
  CircularProgress,
  Chip,
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { Add, Edit, PersonOff } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { authAPI, User } from '../services/authApi';
import { PERMISOS_LISTA } from '../constants/permisos';
import { AREAS_TRAMITES } from '../constants/areas';

type UserRow = User & { activo?: boolean; created_at?: string; updated_at?: string };

const emptyForm = {
  nombre: '',
  apellido: '',
  nombre_usuario: '',
  password: '',
  cargo: '',
  area: '',
  permisos: [] as string[],
};

export default function GestionUsuarios() {
  const { hasPermission } = useAuth();
  const canCreate = hasPermission('crear_usuarios');
  const canEdit = hasPermission('editar_usuarios');

  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formPassword, setFormPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const loadUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await authAPI.listUsers();
      setUsers(data || []);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { error?: string } }; message?: string })?.response?.data?.error
        || (e as Error)?.message
        || 'Error al cargar usuarios';
      setError(msg);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setFormPassword('');
    setSaveError(null);
    setEditingId(null);
  };

  const handleOpenCreate = () => {
    resetForm();
    setOpenCreate(true);
  };

  const handleOpenEdit = (u: UserRow) => {
    if (!canEdit) return;
    setForm({
      nombre: u.nombre,
      apellido: u.apellido,
      nombre_usuario: u.nombre_usuario,
      password: '',
      cargo: u.cargo || '',
      area: u.area || '',
      permisos: Array.isArray(u.permisos) ? [...u.permisos] : [],
    });
    setFormPassword('');
    setEditingId(u.id);
    setSaveError(null);
    setOpenEdit(true);
  };

  const handleTogglePermiso = (codigo: string) => {
    setForm((prev) => ({
      ...prev,
      permisos: prev.permisos.includes(codigo)
        ? prev.permisos.filter((p) => p !== codigo)
        : [...prev.permisos, codigo],
    }));
  };

  const handleCreate = async () => {
    if (!form.nombre.trim() || !form.apellido.trim() || !form.nombre_usuario.trim() || !form.password.trim()) {
      setSaveError('Nombre, apellido, usuario y contraseña son obligatorios. Mínimo 6 caracteres en contraseña.');
      return;
    }
    if (form.password.length < 6) {
      setSaveError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      await authAPI.createUser({
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        nombre_usuario: form.nombre_usuario.trim(),
        password: form.password,
        cargo: form.cargo.trim() || undefined,
        area: form.area.trim() || undefined,
        permisos: form.permisos,
      });
      setSuccess('Usuario creado correctamente.');
      setOpenCreate(false);
      resetForm();
      loadUsers();
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { error?: string } } })?.response?.data?.error
        || (e as Error)?.message
        || 'Error al crear usuario';
      setSaveError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async () => {
    if (!editingId) return;
    if (!form.nombre.trim() || !form.apellido.trim() || !form.nombre_usuario.trim()) {
      setSaveError('Nombre, apellido y usuario son obligatorios.');
      return;
    }
    if (formPassword && formPassword.length < 6) {
      setSaveError('Si cambia la contraseña, debe tener al menos 6 caracteres.');
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      await authAPI.updateUser(editingId, {
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        nombre_usuario: form.nombre_usuario.trim(),
        cargo: form.cargo.trim() || undefined,
        area: form.area.trim() || undefined,
        permisos: form.permisos,
        ...(formPassword ? { password: formPassword } : {}),
      });
      setSuccess('Usuario actualizado correctamente.');
      setOpenEdit(false);
      resetForm();
      loadUsers();
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { error?: string } } })?.response?.data?.error
        || (e as Error)?.message
        || 'Error al actualizar usuario';
      setSaveError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (id: string) => {
    if (!canEdit) return;
    if (!window.confirm('¿Desactivar este usuario? No podrá iniciar sesión.')) return;
    setError(null);
    try {
      await authAPI.deleteUser(id);
      setSuccess('Usuario desactivado.');
      loadUsers();
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { error?: string } } })?.response?.data?.error
        || (e as Error)?.message
        || 'Error al desactivar usuario';
      setError(msg);
    }
  };

  if (!canCreate && !canEdit) {
    return (
      <Box sx={{ py: 2 }}>
        <Alert severity="info">
          No tienes permisos para crear ni editar usuarios. Solo puedes ver esta sección.
        </Alert>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <TableContainer component={Paper} sx={{ mt: 2 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Usuario</TableCell>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Cargo</TableCell>
                  <TableCell>Área</TableCell>
                  <TableCell>Estado</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>{u.nombre_usuario}</TableCell>
                    <TableCell>{u.nombre} {u.apellido}</TableCell>
                    <TableCell>{u.cargo || '—'}</TableCell>
                    <TableCell>{u.area || '—'}</TableCell>
                    <TableCell>
                      {u.activo !== false ? (
                        <Chip label="Activo" size="small" color="success" />
                      ) : (
                        <Chip label="Inactivo" size="small" color="default" />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>
    );
  }

  return (
    <Box sx={{ py: 2 }}>
      {success && (
        <Alert severity="success" onClose={() => setSuccess(null)} sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}
      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">Gestión de usuarios</Typography>
        {canCreate && (
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleOpenCreate}
            sx={{ textTransform: 'none' }}
          >
            Nuevo usuario
          </Button>
        )}
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Usuario</TableCell>
                <TableCell>Nombre</TableCell>
                <TableCell>Cargo</TableCell>
                <TableCell>Área</TableCell>
                <TableCell>Estado</TableCell>
                {canEdit && <TableCell align="right">Acciones</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>{u.nombre_usuario}</TableCell>
                  <TableCell>{u.nombre} {u.apellido}</TableCell>
                  <TableCell>{u.cargo || '—'}</TableCell>
                  <TableCell>{u.area || '—'}</TableCell>
                  <TableCell>
                    {u.activo !== false ? (
                      <Chip label="Activo" size="small" color="success" />
                    ) : (
                      <Chip label="Inactivo" size="small" color="default" />
                    )}
                  </TableCell>
                  {canEdit && (
                    <TableCell align="right">
                      <Tooltip title="Editar">
                        <IconButton
                          size="small"
                          onClick={() => handleOpenEdit(u)}
                          disabled={u.activo === false}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      {u.activo !== false && (
                        <Tooltip title="Desactivar usuario">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDeactivate(u.id)}
                          >
                            <PersonOff fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Dialog Crear */}
      <Dialog open={openCreate} onClose={() => setOpenCreate(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Nuevo usuario</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {saveError && <Alert severity="error">{saveError}</Alert>}
            <TextField
              label="Nombre"
              required
              fullWidth
              value={form.nombre}
              onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
            />
            <TextField
              label="Apellido"
              required
              fullWidth
              value={form.apellido}
              onChange={(e) => setForm((f) => ({ ...f, apellido: e.target.value }))}
            />
            <TextField
              label="Nombre de usuario"
              required
              fullWidth
              value={form.nombre_usuario}
              onChange={(e) => setForm((f) => ({ ...f, nombre_usuario: e.target.value }))}
            />
            <TextField
              label="Contraseña"
              type="password"
              required
              fullWidth
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              helperText="Mínimo 6 caracteres"
            />
            <TextField
              label="Cargo"
              fullWidth
              value={form.cargo}
              onChange={(e) => setForm((f) => ({ ...f, cargo: e.target.value }))}
            />
            <FormControl fullWidth>
              <InputLabel id="area-create-label">Área</InputLabel>
              <Select
                labelId="area-create-label"
                label="Área"
                value={form.area}
                onChange={(e) => setForm((f) => ({ ...f, area: e.target.value }))}
              >
                <MenuItem value="">Ninguna</MenuItem>
                {AREAS_TRAMITES.map((area) => (
                  <MenuItem key={area.codigo} value={area.nombre}>{area.nombre}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography variant="subtitle2" sx={{ mt: 1 }}>Permisos</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {PERMISOS_LISTA.map(({ codigo, label }) => (
                <FormControlLabel
                  key={codigo}
                  control={
                    <Checkbox
                      checked={form.permisos.includes(codigo)}
                      onChange={() => handleTogglePermiso(codigo)}
                    />
                  }
                  label={label}
                />
              ))}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCreate(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleCreate} disabled={saving}>
            {saving ? 'Creando...' : 'Crear'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Editar */}
      <Dialog open={openEdit} onClose={() => setOpenEdit(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Editar usuario</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {saveError && <Alert severity="error">{saveError}</Alert>}
            <TextField
              label="Nombre"
              required
              fullWidth
              value={form.nombre}
              onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
            />
            <TextField
              label="Apellido"
              required
              fullWidth
              value={form.apellido}
              onChange={(e) => setForm((f) => ({ ...f, apellido: e.target.value }))}
            />
            <TextField
              label="Nombre de usuario"
              required
              fullWidth
              value={form.nombre_usuario}
              onChange={(e) => setForm((f) => ({ ...f, nombre_usuario: e.target.value }))}
            />
            <TextField
              label="Nueva contraseña (dejar en blanco para no cambiar)"
              type="password"
              fullWidth
              value={formPassword}
              onChange={(e) => setFormPassword(e.target.value)}
              helperText="Mínimo 6 caracteres si desea cambiar"
            />
            <TextField
              label="Cargo"
              fullWidth
              value={form.cargo}
              onChange={(e) => setForm((f) => ({ ...f, cargo: e.target.value }))}
            />
            <FormControl fullWidth>
              <InputLabel id="area-edit-label">Área</InputLabel>
              <Select
                labelId="area-edit-label"
                label="Área"
                value={form.area}
                onChange={(e) => setForm((f) => ({ ...f, area: e.target.value }))}
              >
                <MenuItem value="">Ninguna</MenuItem>
                {AREAS_TRAMITES.map((area) => (
                  <MenuItem key={area.codigo} value={area.nombre}>{area.nombre}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography variant="subtitle2" sx={{ mt: 1 }}>Permisos</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {PERMISOS_LISTA.map(({ codigo, label }) => (
                <FormControlLabel
                  key={codigo}
                  control={
                    <Checkbox
                      checked={form.permisos.includes(codigo)}
                      onChange={() => handleTogglePermiso(codigo)}
                    />
                  }
                  label={label}
                />
              ))}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEdit(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleUpdate} disabled={saving}>
            {saving ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
