import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Alert,
  TablePagination
} from '@mui/material';
import {
  CheckCircle,
  Error as ErrorIcon,
  CloudUpload,
  Description
} from '@mui/icons-material';
import { uploadAPI } from '../services/api';

interface UploadRecord {
  id: number;
  filename: string;
  tipo: string;
  fecha: string;
  estado: 'exitoso' | 'error';
  obras_procesadas?: number;
  obras_creadas?: number;
  obras_actualizadas?: number;
  error?: string;
}

const UploadHistory: React.FC = () => {
  const [uploads, setUploads] = useState<UploadRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await uploadAPI.obtenerHistorial();
      if (response.data.success) {
        setUploads(response.data.data || []);
      } else {
        setError(response.data.message || 'Error al cargar historial');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al cargar historial de uploads');
      // Si el endpoint está en desarrollo, mostrar mensaje informativo
      if (err.response?.data?.message?.includes('desarrollo')) {
        setUploads([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getEstadoIcon = (estado: string) => {
    if (estado === 'exitoso') {
      return <CheckCircle color="success" sx={{ fontSize: 20 }} />;
    }
    return <ErrorIcon color="error" sx={{ fontSize: 20 }} />;
  };

  const getTipoIcon = (tipo: string) => {
    if (tipo?.toLowerCase().includes('xml')) {
      return <Description color="primary" sx={{ fontSize: 20 }} />;
    }
    return <Description color="secondary" sx={{ fontSize: 20 }} />;
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <CloudUpload sx={{ mr: 2, fontSize: 32, color: 'primary.main' }} />
        <Typography 
          variant="h4" 
          sx={{ 
            fontWeight: 600,
            color: 'primary.main'
          }}
        >
          Seguimiento de Archivos
        </Typography>
      </Box>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Historial de archivos cargados al sistema. Aquí puedes ver todos los uploads realizados,
        su estado y los resultados del procesamiento.
      </Typography>

      {error && (
        <Alert severity="info" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
          <CircularProgress />
        </Box>
      ) : uploads.length === 0 ? (
        <Paper elevation={2} sx={{ p: 4, textAlign: 'center' }}>
          <CloudUpload sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No hay historial de uploads
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {error?.includes('desarrollo') 
              ? 'Esta funcionalidad está en desarrollo. Pronto podrás ver el historial de todos los archivos cargados.'
              : 'Aún no se han cargado archivos al sistema.'}
          </Typography>
        </Paper>
      ) : (
        <>
          <TableContainer component={Paper} sx={{ boxShadow: 3, borderRadius: 2 }}>
            <Table>
              <TableHead>
                <TableRow sx={{ 
                  backgroundColor: 'primary.main',
                  '& .MuiTableCell-head': {
                    color: 'white',
                    fontWeight: 600
                  }
                }}>
                  <TableCell>Archivo</TableCell>
                  <TableCell>Tipo</TableCell>
                  <TableCell>Fecha</TableCell>
                  <TableCell>Estado</TableCell>
                  <TableCell align="right">Obras Procesadas</TableCell>
                  <TableCell align="right">Creadas</TableCell>
                  <TableCell align="right">Actualizadas</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {uploads
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((upload) => (
                    <TableRow 
                      key={upload.id}
                      sx={{
                        '&:hover': {
                          backgroundColor: 'action.hover'
                        }
                      }}
                    >
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {getTipoIcon(upload.tipo)}
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {upload.filename}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={upload.tipo?.toUpperCase() || 'N/A'} 
                          size="small" 
                          color={upload.tipo?.toLowerCase().includes('xml') ? 'primary' : 'secondary'}
                        />
                      </TableCell>
                      <TableCell>
                        {new Date(upload.fecha).toLocaleDateString('es-DO', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {getEstadoIcon(upload.estado)}
                          <Chip
                            label={upload.estado === 'exitoso' ? 'Exitoso' : 'Error'}
                            size="small"
                            color={upload.estado === 'exitoso' ? 'success' : 'error'}
                          />
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {upload.obras_procesadas || 0}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" color="success.main" sx={{ fontWeight: 500 }}>
                          {upload.obras_creadas || 0}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" color="info.main" sx={{ fontWeight: 500 }}>
                          {upload.obras_actualizadas || 0}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={uploads.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25, 50]}
            labelRowsPerPage="Filas por página:"
            labelDisplayedRows={({ from, to, count }) => 
              `${from}-${to} de ${count !== -1 ? count : `más de ${to}`}`
            }
            sx={{ mt: 2 }}
          />
        </>
      )}
    </Box>
  );
};

export default UploadHistory;
