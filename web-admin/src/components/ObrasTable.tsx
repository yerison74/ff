import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select
} from '@mui/material';
import {
  Search,
  FilterList,
  Edit,
  Delete,
  Visibility,
  MoreVert
} from '@mui/icons-material';
import { mantenimientosAPI, Obra } from '../services/api';
import ObraMap from './ObraMap';

interface ObrasTableProps {
  refreshTrigger?: number;
}

const ObrasTable: React.FC<ObrasTableProps> = ({ refreshTrigger }) => {
  const [obras, setObras] = useState<Obra[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [estadoFilter, setEstadoFilter] = useState<string>('');
  const [responsableFilter, setResponsableFilter] = useState<string>('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedObra, setSelectedObra] = useState<Obra | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    loadObras();
  }, [page, rowsPerPage, refreshTrigger]);

  // Escuchar eventos desde el Dashboard para aplicar filtros
  useEffect(() => {
    const handler = (e: any) => {
      const { estado } = e.detail || {};
      if (estado) {
        setEstadoFilter(estado);
        setPage(0);
        loadObras();
      }
    };
    window.addEventListener('setObrasFilters', handler);
    return () => window.removeEventListener('setObrasFilters', handler);
  }, []);

  const loadObras = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await mantenimientosAPI.obtenerObras({
        limit: rowsPerPage,
        offset: page * rowsPerPage,
        search: searchQuery || undefined,
        estado: estadoFilter || undefined,
        responsable: responsableFilter || undefined
      });
      
      setObras(response.data.data);
      setTotalCount(response.data.count);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al cargar obras');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPage(0);
    loadObras();
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setEstadoFilter('');
    setResponsableFilter('');
    setPage(0);
    loadObras();
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, obraId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedId(obraId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedId(null);
  };

  const handleViewDetails = (obra: Obra) => {
    setSelectedObra(obra);
    setShowDetails(true);
    handleMenuClose();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta obra?')) {
      try {
        await mantenimientosAPI.eliminarObra(id);
        loadObras();
      } catch (err: any) {
        setError(err.response?.data?.error || 'Error al eliminar obra');
      }
    }
    handleMenuClose();
  };

  const getEstadoColor = (estado: string) => {
    // Colores según los estados reales del sistema basado en DOC_PRUEBA.xlsx
    const colores: { [key: string]: { bg: string; text: string } } = {
      'INAUGURADA': { bg: '#2196F3', text: '#FFFFFF' }, // Azul
      'TERMINADA': { bg: '#4CAF50', text: '#FFFFFF' }, // Verde
      'DETENIDA': { bg: '#FFC107', text: '#000000' }, // Amarillo
      'NO INICIADA': { bg: '#F44336', text: '#FFFFFF' }, // Rojo
      'ACTIVA': { bg: '#00BCD4', text: '#FFFFFF' }, // Cyan/Azul claro
      'PRELIMINARES': { bg: '#FF9800', text: '#FFFFFF' }, // Naranja
      'INTERVENIDA MANTENIMIENTO': { bg: '#9C27B0', text: '#FFFFFF' }, // Púrpura
      'NO ESPECIFICADO': { bg: '#9E9E9E', text: '#FFFFFF' } // Gris
    };
    
    const estadoConfig = colores[estado.toUpperCase()] || { bg: '#757575', text: '#FFFFFF' };
    return estadoConfig;
  };

  if (loading && obras.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography 
        variant="h4" 
        gutterBottom
        sx={{ 
          fontWeight: 600,
          mb: 3,
          color: 'primary.main'
        }}
      >
        Gestión de Obras
      </Typography>

      {/* Barra de búsqueda */}
      <Paper 
        sx={{ 
          p: 3, 
          mb: 3,
          boxShadow: 2,
          borderRadius: 2,
          background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
        }}
      >
        <Box display="flex" flexWrap="wrap" gap={2} alignItems="center">
          <TextField
            label="Buscar (ID, código, nombre, estado, responsable, descripción)"
            variant="outlined"
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Ej: OB-0001, código, nombre..."
            sx={{ flexGrow: 1, minWidth: 260 }}
          />

          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel id="estado-filter-label">Estado</InputLabel>
            <Select
              labelId="estado-filter-label"
              label="Estado"
              value={estadoFilter}
              onChange={(e) => setEstadoFilter(e.target.value)}
            >
              <MenuItem value="">
                <em>Todos</em>
              </MenuItem>
              <MenuItem value="INAUGURADA">Inaugurada</MenuItem>
              <MenuItem value="TERMINADA">Terminada</MenuItem>
              <MenuItem value="DETENIDA">Detenida</MenuItem>
              <MenuItem value="NO INICIADA">No Iniciada</MenuItem>
              <MenuItem value="ACTIVA">Activa</MenuItem>
              <MenuItem value="PRELIMINARES">Preliminares</MenuItem>
              <MenuItem value="INTERVENIDA MANTENIMIENTO">Intervenida Mantenimiento</MenuItem>
              <MenuItem value="NO ESPECIFICADO">No Especificado</MenuItem>
            </Select>
          </FormControl>

          <TextField
            label="Responsable contiene..."
            variant="outlined"
            size="small"
            value={responsableFilter}
            onChange={(e) => setResponsableFilter(e.target.value)}
            sx={{ minWidth: 220 }}
          />

          <Button
            variant="contained"
            startIcon={<Search />}
            onClick={handleSearch}
            sx={{
              px: 3,
              py: 1.5,
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600,
              boxShadow: 2,
              '&:hover': {
                boxShadow: 4
              }
            }}
          >
            Buscar
          </Button>
          <Button
            variant="outlined"
            startIcon={<FilterList />}
            onClick={handleClearFilters}
            sx={{
              px: 3,
              py: 1.5,
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600
            }}
          >
            Limpiar filtros
          </Button>
        </Box>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Tabla de obras */}
      <TableContainer 
        component={Paper}
        sx={{
          boxShadow: 3,
          borderRadius: 2,
          overflow: 'hidden'
        }}
      >
        <Table sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow sx={{ 
              backgroundColor: 'primary.main',
              '& .MuiTableCell-head': {
                color: 'white',
                fontWeight: 600,
                fontSize: '0.95rem'
              }
            }}>
              <TableCell>Código</TableCell>
              <TableCell>Nombre / Plantel</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell>Contratista</TableCell>
              <TableCell>Provincia</TableCell>
              <TableCell>Municipio</TableCell>
              <TableCell>Fecha Inauguración</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {obras.length === 0 && !loading ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    No se encontraron obras
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              obras.map((obra, index) => {
                const estadoConfig = getEstadoColor(obra.estado);
                return (
                  <TableRow 
                    key={obra.id}
                    sx={{
                      '&:hover': {
                        backgroundColor: 'action.hover',
                        cursor: 'pointer'
                      },
                      '&:nth-of-type(even)': {
                        backgroundColor: 'action.selected'
                      }
                    }}
                  >
                    <TableCell sx={{ fontWeight: 500 }}>{obra.codigo || '-'}</TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {obra.nombre || '-'}
                      </Typography>
                      {obra.nivel && (
                        <Typography variant="caption" color="text.secondary">
                          {obra.nivel}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={obra.estado}
                        size="small"
                        sx={{
                          backgroundColor: estadoConfig.bg,
                          color: estadoConfig.text,
                          fontWeight: 600,
                          minWidth: 120,
                          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {obra.responsable || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {obra.provincia || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {obra.municipio || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {obra.fecha_inauguracion 
                        ? new Date(obra.fecha_inauguracion).toLocaleDateString('es-DO', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })
                        : obra.fecha_inicio 
                          ? new Date(obra.fecha_inicio).toLocaleDateString('es-DO', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })
                          : '-'
                      }
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        onClick={(e) => handleMenuClick(e, obra.id)}
                        size="small"
                        sx={{
                          '&:hover': {
                            backgroundColor: 'action.hover',
                            transform: 'scale(1.1)'
                          },
                          transition: 'transform 0.2s'
                        }}
                      >
                        <MoreVert />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
            {loading && obras.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                  <CircularProgress />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Paginación */}
      <Paper sx={{ mt: 2, boxShadow: 2 }}>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={totalCount}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage="Filas por página:"
          labelDisplayedRows={({ from, to, count }) => 
            `${from}-${to} de ${count !== -1 ? count : `más de ${to}`}`
          }
        />
      </Paper>

      {/* Menú contextual */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => selectedId && handleViewDetails(obras.find(o => o.id === selectedId)!)}>
          <Visibility sx={{ mr: 1 }} />
          Ver Detalles
        </MenuItem>
        <MenuItem onClick={() => selectedId && handleDelete(selectedId)}>
          <Delete sx={{ mr: 1 }} />
          Eliminar
        </MenuItem>
      </Menu>

      {/* Dialog de detalles */}
      <Dialog
        open={showDetails}
        onClose={() => setShowDetails(false)}
        maxWidth="lg"
        fullWidth
        TransitionProps={{
          onEntered: () => {
            // Forzar actualización del mapa cuando el diálogo se abre completamente
            window.dispatchEvent(new Event('resize'));
          }
        }}
      >
        <DialogTitle>Detalles de la Obra</DialogTitle>
        <DialogContent>
          {selectedObra && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
                {selectedObra.nombre}
              </Typography>
              
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 3 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">ID</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, color: 'primary.main' }}>
                    {selectedObra.id}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">Código</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>{selectedObra.codigo || '-'}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">Estado</Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip
                      label={selectedObra.estado}
                      size="small"
                      sx={{
                        backgroundColor: getEstadoColor(selectedObra.estado).bg,
                        color: getEstadoColor(selectedObra.estado).text,
                        fontWeight: 600
                      }}
                    />
                  </Box>
                </Box>
                {selectedObra.responsable && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">Contratista / Responsable</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>{selectedObra.responsable}</Typography>
                  </Box>
                )}
                {selectedObra.provincia && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">Provincia</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>{selectedObra.provincia}</Typography>
                  </Box>
                )}
                {selectedObra.municipio && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">Municipio</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>{selectedObra.municipio}</Typography>
                  </Box>
                )}
                {selectedObra.nivel && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">Nivel</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>{selectedObra.nivel}</Typography>
                  </Box>
                )}
                {selectedObra.no_aula && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">No. Aulas</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>{selectedObra.no_aula}</Typography>
                  </Box>
                )}
                {selectedObra.fecha_inicio && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">Fecha Inicio</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {new Date(selectedObra.fecha_inicio).toLocaleDateString('es-DO', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </Typography>
                  </Box>
                )}
                {selectedObra.fecha_fin_estimada && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">Fecha Fin Estimada</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {new Date(selectedObra.fecha_fin_estimada).toLocaleDateString('es-DO', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </Typography>
                  </Box>
                )}
                {selectedObra.fecha_inauguracion && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">Fecha Inauguración</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {new Date(selectedObra.fecha_inauguracion).toLocaleDateString('es-DO', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </Typography>
                  </Box>
                )}
                {selectedObra.distrito_minerd_sigede && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">Distrito MINERD SIGEDE</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>{selectedObra.distrito_minerd_sigede}</Typography>
                  </Box>
                )}
              </Box>

              {selectedObra.observacion_legal && (
                <Box sx={{ mb: 2, p: 2, bgcolor: 'warning.light', borderRadius: 1 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                    Observación Legal
                  </Typography>
                  <Typography variant="body2">{selectedObra.observacion_legal}</Typography>
                </Box>
              )}

              {selectedObra.observacion_financiero && (
                <Box sx={{ mb: 2, p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                    Observación Financiera
                  </Typography>
                  <Typography variant="body2">{selectedObra.observacion_financiero}</Typography>
                </Box>
              )}

              {selectedObra.descripcion && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                    Descripción
                  </Typography>
                  <Typography variant="body2">{selectedObra.descripcion}</Typography>
                </Box>
              )}

              {/* Mapa interactivo */}
              <Box sx={{ mt: 3, mb: 3 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5 }}>
                  Ubicación en el Mapa
                </Typography>
                {(selectedObra.latitud || selectedObra.longitud) && (
                  <Box sx={{ mb: 1 }}>
                    <Typography variant="caption" color="text.secondary">
                      Coordenadas: {selectedObra.latitud && selectedObra.longitud 
                        ? `${selectedObra.latitud}, ${selectedObra.longitud}`
                        : selectedObra.latitud || selectedObra.longitud || 'No disponibles'
                      }
                    </Typography>
                  </Box>
                )}
                <ObraMap
                  latitud={selectedObra.latitud}
                  longitud={selectedObra.longitud}
                  nombre={selectedObra.nombre}
                  height="400px"
                />
              </Box>

              {/* Información de auditoría */}
              <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, color: 'text.secondary' }}>
                  Información del Sistema
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                  {selectedObra.created_at && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">Fecha de Creación</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {new Date(selectedObra.created_at).toLocaleDateString('es-DO', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </Typography>
                    </Box>
                  )}
                  {selectedObra.updated_at && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">Última Actualización</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {new Date(selectedObra.updated_at).toLocaleDateString('es-DO', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDetails(false)}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ObrasTable;




