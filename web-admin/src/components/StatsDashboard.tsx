import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Card,
  CardContent,
  Chip,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Stack
} from '@mui/material';
import {
  Assignment,
  CheckCircle,
  Pause
} from '@mui/icons-material';
import { statsAPI, Obra } from '../services/api';

interface StatsDashboardProps {
  refreshTrigger?: number;
  onEstadoClick?: (estado: string) => void;
}

const StatsDashboard: React.FC<StatsDashboardProps> = ({ refreshTrigger, onEstadoClick }) => {
  const [stats, setStats] = useState<any>(null);
  const [proximasInaugurar, setProximasInaugurar] = useState<Obra[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, [refreshTrigger]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const statsResponse = await statsAPI.obtenerResumenDashboard();

      setStats(statsResponse.data.data);
      setProximasInaugurar(statsResponse.data.data.obrasProximasInaugurar || []);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al cargar estadísticas');
    } finally {
      setLoading(false);
    }
  };

  const getEstadoColor = (estado: string) => {
    const colores: { [key: string]: string } = {
      'ACTIVA': '#00BCD4', // Cyan/Azul claro
      'INAUGURADA': '#2196F3', // Azul
      'TERMINADA': '#4CAF50', // Verde
      'DETENIDA': '#FFC107' // Amarillo
    };
    return colores[estado.toUpperCase()] || '#757575';
  };

  const getEstadoIcon = (estado: string) => {
    const estadoUpper = estado.toUpperCase();
    const iconos: { [key: string]: React.ReactElement } = {
      'ACTIVA': <Assignment />,
      'INAUGURADA': <CheckCircle />,
      'TERMINADA': <CheckCircle />,
      'DETENIDA': <Pause />
    };
    return iconos[estadoUpper] || <Assignment />;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error">
        {error}
      </Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>

      {/* Estadísticas generales */}
      <Box sx={{ mb: 3 }}>
        <Stack direction="row" spacing={3} flexWrap="wrap" useFlexGap>
          {/* Obras Totales */}
          <Box sx={{ minWidth: 200, flex: '1 1 200px' }}>
            <Card sx={{ 
              height: '100%',
              boxShadow: 3,
              transition: 'transform 0.2s',
              '&:hover': { transform: 'translateY(-4px)' }
            }}>
              <CardContent>
                <Box display="flex" alignItems="center">
                  <Assignment color="primary" sx={{ mr: 2, fontSize: 40 }} />
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 600 }}>
                      {stats?.estadisticas?.totalObras || 0}
                    </Typography>
                    <Typography color="text.secondary" variant="body1">
                      Obras Totales
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Box>

          {/* Activas */}
          {(() => {
            const activa = stats?.estadisticas?.porEstado?.find((e: any) => e.estado === 'ACTIVA');
            return (
              <Box sx={{ minWidth: 200, flex: '1 1 200px', cursor: 'pointer' }}
                onClick={() => onEstadoClick && onEstadoClick('ACTIVA')}
              >
                <Card sx={{ 
                  height: '100%',
                  boxShadow: 3,
                  transition: 'transform 0.2s',
                  '&:hover': { transform: 'translateY(-4px)' }
                }}>
                  <CardContent>
                    <Box display="flex" alignItems="center">
                      <Box sx={{ color: getEstadoColor('ACTIVA'), mr: 2 }}>
                        <Assignment sx={{ fontSize: 40 }} />
                      </Box>
                      <Box>
                        <Typography variant="h4" sx={{ fontWeight: 600 }}>
                          {activa?.cantidad || 0}
                        </Typography>
                        <Typography color="text.secondary" variant="body1">
                          Activas
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Box>
            );
          })()}

          {/* Inauguradas */}
          {(() => {
            const inaugurada = stats?.estadisticas?.porEstado?.find((e: any) => e.estado === 'INAUGURADA');
            return (
              <Box sx={{ minWidth: 200, flex: '1 1 200px', cursor: 'pointer' }}
                onClick={() => onEstadoClick && onEstadoClick('INAUGURADA')}
              >
                <Card sx={{ 
                  height: '100%',
                  boxShadow: 3,
                  transition: 'transform 0.2s',
                  '&:hover': { transform: 'translateY(-4px)' }
                }}>
                  <CardContent>
                    <Box display="flex" alignItems="center">
                      <Box sx={{ color: getEstadoColor('INAUGURADA'), mr: 2 }}>
                        <CheckCircle sx={{ fontSize: 40 }} />
                      </Box>
                      <Box>
                        <Typography variant="h4" sx={{ fontWeight: 600 }}>
                          {inaugurada?.cantidad || 0}
                        </Typography>
                        <Typography color="text.secondary" variant="body1">
                          Inauguradas
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Box>
            );
          })()}

          {/* Terminadas */}
          {(() => {
            const terminada = stats?.estadisticas?.porEstado?.find((e: any) => e.estado === 'TERMINADA');
            return (
              <Box sx={{ minWidth: 200, flex: '1 1 200px', cursor: 'pointer' }}
                onClick={() => onEstadoClick && onEstadoClick('TERMINADA')}
              >
                <Card sx={{ 
                  height: '100%',
                  boxShadow: 3,
                  transition: 'transform 0.2s',
                  '&:hover': { transform: 'translateY(-4px)' }
                }}>
                  <CardContent>
                    <Box display="flex" alignItems="center">
                      <Box sx={{ color: getEstadoColor('TERMINADA'), mr: 2 }}>
                        <CheckCircle sx={{ fontSize: 40 }} />
                      </Box>
                      <Box>
                        <Typography variant="h4" sx={{ fontWeight: 600 }}>
                          {terminada?.cantidad || 0}
                        </Typography>
                        <Typography color="text.secondary" variant="body1">
                          Terminadas
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Box>
            );
          })()}

          {/* Detenidas */}
          {(() => {
            const detenida = stats?.estadisticas?.porEstado?.find((e: any) => e.estado === 'DETENIDA');
            return (
              <Box sx={{ minWidth: 200, flex: '1 1 200px', cursor: 'pointer' }}
                onClick={() => onEstadoClick && onEstadoClick('DETENIDA')}
              >
                <Card sx={{ 
                  height: '100%',
                  boxShadow: 3,
                  transition: 'transform 0.2s',
                  '&:hover': { transform: 'translateY(-4px)' }
                }}>
                  <CardContent>
                    <Box display="flex" alignItems="center">
                      <Box sx={{ color: getEstadoColor('DETENIDA'), mr: 2 }}>
                        <Pause sx={{ fontSize: 40 }} />
                      </Box>
                      <Box>
                        <Typography variant="h4" sx={{ fontWeight: 600 }}>
                          {detenida?.cantidad || 0}
                        </Typography>
                        <Typography color="text.secondary" variant="body1">
                          Detenidas
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Box>
            );
          })()}
        </Stack>
      </Box>

      {/* Obras próximas a inaugurar */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Obras Próximas a Inaugurar (este mes)
        </Typography>
        
        {proximasInaugurar.length === 0 ? (
          <Typography color="text.secondary">
            No hay obras próximas a inaugurar
          </Typography>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Código</TableCell>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Estado</TableCell>
                  <TableCell>Responsable</TableCell>
                  <TableCell>Fecha Inauguración</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {proximasInaugurar.map((obra) => (
                  <TableRow key={obra.id}>
                    <TableCell>{obra.codigo}</TableCell>
                    <TableCell>{obra.nombre}</TableCell>
                    <TableCell>
                      <Chip
                        label={obra.estado}
                        size="small"
                        sx={{
                          backgroundColor: getEstadoColor(obra.estado),
                          color: 'white'
                        }}
                      />
                    </TableCell>
                    <TableCell>{obra.responsable || '-'}</TableCell>
                    <TableCell>
                      {obra.fecha_inauguracion 
                        ? new Date(obra.fecha_inauguracion).toLocaleDateString()
                        : '-'
                      }
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Box>
  );
};

export default StatsDashboard;

