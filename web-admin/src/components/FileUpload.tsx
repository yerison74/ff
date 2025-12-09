import React, { useState, useRef } from 'react';
import { Paper, Typography, Button, Alert, LinearProgress, Stack, TextField, MenuItem, Divider } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DownloadIcon from '@mui/icons-material/Download';
import { uploadAPI } from '../services/api';

interface FileUploadProps {
  onUploadComplete?: () => void;
  onError?: (error: unknown) => void;
}

const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

const ESTADOS_OPCIONES = [
  'ACTIVA',
  'INAUGURADA',
  'TERMINADA',
  'DETENIDA',
  'PENDIENTE',
  'EN PROGRESO',
  'COMPLETADO',
  'CANCELADO',
  'PAUSADO'
];

const FileUpload: React.FC<FileUploadProps> = ({ onUploadComplete, onError }) => {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [validMessage, setValidMessage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadFilters, setDownloadFilters] = useState({
    search: '',
    estado: '',
    responsable: '',
    provincia: '',
    municipio: '',
    nivel: '',
    fechaInauguracionDesde: '',
    fechaInauguracionHasta: ''
  });
  const inputRef = useRef<HTMLInputElement | null>(null);

  const resetMessages = () => {
    setError(null);
    setValidMessage(null);
  };

  const validateLocal = (f: File): string | null => {
    const name = f.name.toLowerCase();
    const type = f.type;
    const isXml = name.endsWith('.xml') || type === 'text/xml' || type === 'application/xml';
    const isExcel = name.endsWith('.xlsx') || name.endsWith('.xls') ||
      type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
      type === 'application/vnd.ms-excel';
    if (!isXml && !isExcel) return 'Solo se permiten archivos .xml, .xlsx o .xls';
    if (f.size > MAX_SIZE_BYTES) return 'El archivo es demasiado grande (límite 10MB)';
    return null;
  };

  const onChooseFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = e.target.files?.[0] || null;
    setFile(chosen);
    resetMessages();
    if (chosen) {
      const localError = validateLocal(chosen);
      if (localError) {
        setError(localError);
      }
    }
  };

  const handleValidate = async () => {
    if (!file) return;
    const localError = validateLocal(file);
    if (localError) return setError(localError);
    try {
      resetMessages();
      const isXml = file.name.toLowerCase().endsWith('.xml');
      if (isXml) {
        await uploadAPI.validarXml(file);
      } else {
        await uploadAPI.validarExcel(file);
      }
      setValidMessage('Archivo válido.');
    } catch (err: any) {
      const errorData = err?.response?.data;
      let msg = errorData?.error || 'El archivo no es válido.';
      
      // Si hay detalles, agregarlos al mensaje
      if (errorData?.detalles && Array.isArray(errorData.detalles)) {
        msg = errorData.detalles.join('\n');
      } else if (errorData?.detalles && typeof errorData.detalles === 'string') {
        msg = errorData.detalles;
      }
      
      setError(msg);
      if (onError) onError(err);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    const localError = validateLocal(file);
    if (localError) return setError(localError);
    try {
      resetMessages();
      setUploading(true);
      const isXml = file.name.toLowerCase().endsWith('.xml');
      if (isXml) {
        await uploadAPI.subirXml(file);
      } else {
        await uploadAPI.subirExcel(file);
      }
      setValidMessage('Archivo subido y procesado correctamente.');
      if (onUploadComplete) onUploadComplete();
      // Limpiar selección
      setFile(null);
      if (inputRef.current) inputRef.current.value = '';
    } catch (err: any) {
      const errorData = err?.response?.data;
      let msg = errorData?.error || 'Error al subir el archivo';
      
      // Si hay detalles, agregarlos al mensaje
      if (errorData?.detalles && Array.isArray(errorData.detalles)) {
        msg = errorData.detalles.join('\n');
      } else if (errorData?.detalles && typeof errorData.detalles === 'string') {
        msg = errorData.detalles;
      }
      
      setError(msg);
      if (onError) onError(err);
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const resp = await uploadAPI.descargarPlantilla();
      const blob = new Blob([resp.data], { type: 'application/xml' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'plantilla-mantenimientos.xml';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      setError('No se pudo descargar la plantilla.');
      if (onError) onError(err);
    }
  };

  const handleDownloadTemplateExcel = async () => {
    try {
      const resp = await uploadAPI.descargarPlantillaExcel();
      const blob = new Blob([resp.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'plantilla-mantenimientos.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      setError('No se pudo descargar la plantilla Excel.');
      if (onError) onError(err);
    }
  };

  const handleDownloadData = async () => {
    try {
      resetMessages();
      setDownloading(true);

      const params = Object.fromEntries(
        Object.entries(downloadFilters).filter(([, value]) => value && value !== '')
      );

      const response = await uploadAPI.descargarDatos(params);
      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'obras-export.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      setValidMessage('Archivo de obras descargado correctamente.');
    } catch (err: any) {
      const msg = err?.response?.data?.error || 'No se pudo descargar la información de las obras.';
      setError(msg);
      if (onError) onError(err);
    } finally {
      setDownloading(false);
    }
  };

  const handleFilterChange = (field: keyof typeof downloadFilters) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = event.target.value;
    setDownloadFilters((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={2}>
        <Typography variant="h6">Carga de archivo</Typography>

        <Stack direction="row" spacing={2} alignItems="center">
          <Button variant="outlined" component="label" startIcon={<CloudUploadIcon />}>
            Seleccionar archivo (XML/Excel)
            <input ref={inputRef} hidden type="file" accept=".xml,.xlsx,.xls,application/xml,text/xml,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel" onChange={onChooseFile} />
          </Button>
          <Typography variant="body2" color="text.secondary">
            {file ? `${file.name} (${(file.size / 1024).toFixed(1)} KB)` : 'Ningún archivo seleccionado'}
          </Typography>
        </Stack>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <Button variant="contained" onClick={handleValidate} disabled={!file || uploading || downloading} startIcon={<CheckCircleIcon />}>
            Validar archivo
          </Button>
          <Button variant="contained" color="primary" onClick={handleUpload} disabled={!file || uploading || downloading} startIcon={<CloudUploadIcon />}>
            Subir y procesar
          </Button>
        </Stack>

        <Divider sx={{ my: 1 }} />

        <Stack spacing={1}>
          <Typography variant="subtitle1">Descarga de datos</Typography>
          <Typography variant="body2" color="text.secondary">
            Selecciona los filtros para exportar las obras en formato Excel.
          </Typography>
        </Stack>

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <TextField
            label="Buscar (nombre, código, estado, responsable)"
            value={downloadFilters.search}
            onChange={handleFilterChange('search')}
            fullWidth
            size="small"
          />
          <TextField
            select
            label="Estado"
            value={downloadFilters.estado}
            onChange={handleFilterChange('estado')}
            fullWidth
            size="small"
          >
            <MenuItem value="">
              Todos
            </MenuItem>
            {ESTADOS_OPCIONES.map((estado) => (
              <MenuItem key={estado} value={estado}>
                {estado}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Responsable / Contratista"
            value={downloadFilters.responsable}
            onChange={handleFilterChange('responsable')}
            fullWidth
            size="small"
          />
        </Stack>

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <TextField
            label="Provincia"
            value={downloadFilters.provincia}
            onChange={handleFilterChange('provincia')}
            fullWidth
            size="small"
          />
          <TextField
            label="Municipio"
            value={downloadFilters.municipio}
            onChange={handleFilterChange('municipio')}
            fullWidth
            size="small"
          />
          <TextField
            label="Nivel"
            value={downloadFilters.nivel}
            onChange={handleFilterChange('nivel')}
            fullWidth
            size="small"
          />
        </Stack>

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <TextField
            label="Fecha inauguración desde"
            type="date"
            value={downloadFilters.fechaInauguracionDesde}
            onChange={handleFilterChange('fechaInauguracionDesde')}
            InputLabelProps={{ shrink: true }}
            fullWidth
            size="small"
          />
          <TextField
            label="Fecha inauguración hasta"
            type="date"
            value={downloadFilters.fechaInauguracionHasta}
            onChange={handleFilterChange('fechaInauguracionHasta')}
            InputLabelProps={{ shrink: true }}
            fullWidth
            size="small"
          />
          <Button
            variant="contained"
            color="secondary"
            onClick={handleDownloadData}
            startIcon={<DownloadIcon />}
            disabled={downloading}
            sx={{ minWidth: { md: 220 }, mt: { xs: 1, md: 0 } }}
          >
            {downloading ? 'Generando archivo...' : 'Descargar obras'}
          </Button>
        </Stack>

        {(uploading || downloading) && <LinearProgress />}
        {error && (
          <Alert severity="error" sx={{ whiteSpace: 'pre-line' }}>
            {error}
          </Alert>
        )}
        {validMessage && <Alert severity="success">{validMessage}</Alert>}

        <Typography variant="body2" color="text.secondary">
          Archivos permitidos: .xml, .xlsx, .xls. Tamaño máximo: 10MB.
        </Typography>

        <Divider sx={{ my: 2 }} />

        <Stack spacing={1}>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
            <strong>Plantillas vacías:</strong> Descarga archivos con el formato correcto para crear nuevas obras desde cero. 
            Útil si necesitas preparar un archivo manualmente con la estructura adecuada.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <Button 
              variant="text" 
              size="small"
              onClick={handleDownloadTemplate} 
              startIcon={<DownloadIcon />}
              sx={{ 
                textTransform: 'none',
                fontSize: '0.75rem',
                color: 'text.secondary',
                '&:hover': { backgroundColor: 'action.hover' }
              }}
            >
              Plantilla XML
            </Button>
            <Button 
              variant="text" 
              size="small"
              onClick={handleDownloadTemplateExcel} 
              startIcon={<DownloadIcon />}
              sx={{ 
                textTransform: 'none',
                fontSize: '0.75rem',
                color: 'text.secondary',
                '&:hover': { backgroundColor: 'action.hover' }
              }}
            >
              Plantilla Excel
            </Button>
          </Stack>
        </Stack>
      </Stack>
    </Paper>
  );
};

export default FileUpload;


