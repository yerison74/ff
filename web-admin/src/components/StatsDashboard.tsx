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
  Stack,
  LinearProgress
} from '@mui/material';
import {
  Assignment,
  CheckCircle,
  Pause,
  TrendingUp,
  LocationOn,
  People
} from '@mui/icons-material';
import { statsAPI, Obra } from '../services/api';

interface StatsDashboardProps {
  refreshTrigger?: number;
  onEstadoClick?: (estado: string) => void;
}

const COLORS = {
  'ACTIVA': '#00BCD4',
  'INAUGURADA': '#2196F3',
  'TERMINADA': '#4CAF50',
  'DETENIDA': '#FFC107',
  'PRELIMINARES': '#FF9800',
  'INTERVENIDA MANTENIMIENTO': '#9C27B0',
  'NO ESPECIFICADO': '#9E9E9E'
};

const StatsDashboard: React.FC<StatsDashboardProps> = ({ refreshTrigger, onEstadoClick }) => {
  const [stats, setStats] = useState<any>(null);
  const [proximasInaugurar, setProximasInaugurar] = useState<Obra[]>([]);
  const [obrasPorResponsable, setObrasPorResponsable] = useState<any[]>([]);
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
      setObrasPorResponsable(statsResponse.data.data.obrasPorResponsable || []);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al cargar estadísticas');
    } finally {
      setLoading(false);
    }
  };

  const getEstadoColor = (estado: string) => {
    return COLORS[estado.toUpperCase() as keyof typeof COLORS] || '#757575';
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

  // Preparar datos para visualización de estados
  const estadoData = stats?.estadisticas?.porEstado?.map((item: any) => ({
    estado: item.estado,
    cantidad: item.cantidad,
    color: getEstadoColor(item.estado)
  })) || [];

  // Calcular total para porcentajes
  const totalEstados = estadoData.reduce((sum: number, item: any) => sum + item.cantidad, 0);

  // Preparar datos para gráfico de barras (responsables - top 10)
  const barChartData = obrasPorResponsable
    .slice(0, 10)
    .map((item: any) => ({
      name: item.responsable?.length > 20 
        ? item.responsable.substring(0, 20) + '...' 
        : item.responsable || 'Sin responsable',
      cantidad: item.cantidad,
      fullName: item.responsable
    }));

  // Calcular máximo para normalizar barras
  const maxCantidad = barChartData.length > 0 
    ? Math.max(...barChartData.map((item: any) => item.cantidad))
    : 1;

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress size={60} />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
      </Alert>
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
        Dashboard de Obras
      </Typography>

      {/* Estadísticas generales - Tarjetas */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mb: 4 }}>
        {/* Obras Totales */}
        <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 calc(50% - 12px)', md: '1 1 calc(20% - 15px)' }, minWidth: { xs: '100%', sm: '200px' } }}>
          <Card 
            sx={{ 
              height: '100%',
              boxShadow: 3,
              transition: 'transform 0.2s, box-shadow 0.2s',
              '&:hover': { 
                transform: 'translateY(-4px)',
                boxShadow: 6
              },
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white'
            }}
          >
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5 }}>
                    {stats?.estadisticas?.totalObras || 0}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Obras Totales
                  </Typography>
                </Box>
                <Assignment sx={{ fontSize: 50, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* Activas */}
        {(() => {
          const activa = stats?.estadisticas?.porEstado?.find((e: any) => e.estado === 'ACTIVA');
          return (
            <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 calc(50% - 12px)', md: '1 1 calc(20% - 15px)' }, minWidth: { xs: '100%', sm: '200px' } }}>
              <Card 
                sx={{ 
                  height: '100%',
                  boxShadow: 3,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': { 
                    transform: 'translateY(-4px)',
                    boxShadow: 6,
                    cursor: 'pointer'
                  },
                  background: 'linear-gradient(135deg, #00BCD4 0%, #0097A7 100%)',
                  color: 'white'
                }}
                onClick={() => onEstadoClick && onEstadoClick('ACTIVA')}
              >
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5 }}>
                        {activa?.cantidad || 0}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        Activas
                      </Typography>
                    </Box>
                    <TrendingUp sx={{ fontSize: 50, opacity: 0.8 }} />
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
            <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 calc(50% - 12px)', md: '1 1 calc(20% - 15px)' }, minWidth: { xs: '100%', sm: '200px' } }}>
              <Card 
                sx={{ 
                  height: '100%',
                  boxShadow: 3,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': { 
                    transform: 'translateY(-4px)',
                    boxShadow: 6,
                    cursor: 'pointer'
                  },
                  background: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)',
                  color: 'white'
                }}
                onClick={() => onEstadoClick && onEstadoClick('INAUGURADA')}
              >
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5 }}>
                        {inaugurada?.cantidad || 0}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        Inauguradas
                      </Typography>
                    </Box>
                    <CheckCircle sx={{ fontSize: 50, opacity: 0.8 }} />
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
            <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 calc(50% - 12px)', md: '1 1 calc(20% - 15px)' }, minWidth: { xs: '100%', sm: '200px' } }}>
              <Card 
                sx={{ 
                  height: '100%',
                  boxShadow: 3,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': { 
                    transform: 'translateY(-4px)',
                    boxShadow: 6,
                    cursor: 'pointer'
                  },
                  background: 'linear-gradient(135deg, #4CAF50 0%, #388E3C 100%)',
                  color: 'white'
                }}
                onClick={() => onEstadoClick && onEstadoClick('TERMINADA')}
              >
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5 }}>
                        {terminada?.cantidad || 0}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        Terminadas
                      </Typography>
                    </Box>
                    <CheckCircle sx={{ fontSize: 50, opacity: 0.8 }} />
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
            <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 calc(50% - 12px)', md: '1 1 calc(20% - 15px)' }, minWidth: { xs: '100%', sm: '200px' } }}>
              <Card 
                sx={{ 
                  height: '100%',
                  boxShadow: 3,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': { 
                    transform: 'translateY(-4px)',
                    boxShadow: 6,
                    cursor: 'pointer'
                  },
                  background: 'linear-gradient(135deg, #FFC107 0%, #F57C00 100%)',
                  color: 'white'
                }}
                onClick={() => onEstadoClick && onEstadoClick('DETENIDA')}
              >
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5 }}>
                        {detenida?.cantidad || 0}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        Detenidas
                      </Typography>
                    </Box>
                    <Pause sx={{ fontSize: 50, opacity: 0.8 }} />
                  </Box>
                </CardContent>
              </Card>
            </Box>
          );
        })()}
      </Box>

      {/* Gráficos */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mb: 3 }}>
        {/* Gráfico de Pastel - Distribución por Estado */}
        <Box sx={{ flex: { xs: '1 1 100%', md: '1 1 calc(50% - 12px)' }, minWidth: { xs: '100%', md: '300px' } }}>
          <Paper sx={{ p: 3, boxShadow: 3, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
              Distribución por Estado
            </Typography>
            {estadoData.length > 0 ? (
              <Box sx={{ mt: 2 }}>
                {estadoData.map((item: any, index: number) => {
                  const porcentaje = totalEstados > 0 ? (item.cantidad / totalEstados) * 100 : 0;
                  return (
                    <Box key={index} sx={{ mb: 2.5 }}>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Box
                            sx={{
                              width: 16,
                              height: 16,
                              borderRadius: '50%',
                              bgcolor: item.color,
                              flexShrink: 0
                            }}
                          />
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {item.estado}
                          </Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                          {item.cantidad} ({porcentaje.toFixed(1)}%)
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={porcentaje}
                        sx={{
                          height: 10,
                          borderRadius: 5,
                          bgcolor: 'grey.200',
                          '& .MuiLinearProgress-bar': {
                            borderRadius: 5,
                            bgcolor: item.color
                          }
                        }}
                      />
                    </Box>
                  );
                })}
              </Box>
            ) : (
              <Box display="flex" justifyContent="center" alignItems="center" height={200}>
                <Typography color="text.secondary">No hay datos para mostrar</Typography>
              </Box>
            )}
          </Paper>
        </Box>

        {/* Gráfico de Barras - Top Responsables */}
        <Box sx={{ flex: { xs: '1 1 100%', md: '1 1 calc(50% - 12px)' }, minWidth: { xs: '100%', md: '300px' } }}>
          <Paper sx={{ p: 3, boxShadow: 3, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
              Top 10 Responsables / Contratistas
            </Typography>
            {barChartData.length > 0 ? (
              <Box sx={{ mt: 2 }}>
                {barChartData.map((item: any, index: number) => {
                  const porcentaje = maxCantidad > 0 ? (item.cantidad / maxCantidad) * 100 : 0;
                  return (
                    <Box key={index} sx={{ mb: 2.5 }}>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            fontWeight: 500,
                            flex: 1,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            mr: 2
                          }}
                          title={item.fullName}
                        >
                          {item.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600, minWidth: 60, textAlign: 'right' }}>
                          {item.cantidad} {item.cantidad === 1 ? 'obra' : 'obras'}
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={porcentaje}
                        sx={{
                          height: 10,
                          borderRadius: 5,
                          bgcolor: 'grey.200',
                          '& .MuiLinearProgress-bar': {
                            borderRadius: 5,
                            bgcolor: '#42A5F5'
                          }
                        }}
                      />
                    </Box>
                  );
                })}
              </Box>
            ) : (
              <Box display="flex" justifyContent="center" alignItems="center" height={200}>
                <Typography color="text.secondary">No hay datos para mostrar</Typography>
              </Box>
            )}
          </Paper>
        </Box>
      </Box>

      {/* Obras próximas a inaugurar */}
      <Paper sx={{ p: 3, boxShadow: 3, borderRadius: 2 }}>
        <Box display="flex" alignItems="center" mb={2}>
          <LocationOn color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Obras Próximas a Inaugurar (este mes)
          </Typography>
        </Box>
        
        {proximasInaugurar.length === 0 ? (
          <Alert severity="info">
            No hay obras próximas a inaugurar este mes
          </Alert>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: 'primary.main' }}>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Código</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Nombre</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Estado</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Responsable</TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 600 }}>Fecha Inauguración</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {proximasInaugurar.map((obra) => (
                  <TableRow 
                    key={obra.id}
                    sx={{
                      '&:hover': {
                        backgroundColor: 'action.hover'
                      }
                    }}
                  >
                    <TableCell sx={{ fontWeight: 500 }}>{obra.codigo}</TableCell>
                    <TableCell>{obra.nombre}</TableCell>
                    <TableCell>
                      <Chip
                        label={obra.estado}
                        size="small"
                        sx={{
                          backgroundColor: getEstadoColor(obra.estado),
                          color: 'white',
                          fontWeight: 600
                        }}
                      />
                    </TableCell>
                    <TableCell>{obra.responsable || '-'}</TableCell>
                    <TableCell>
                      {obra.fecha_inauguracion 
                        ? new Date(obra.fecha_inauguracion).toLocaleDateString('es-DO', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })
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
