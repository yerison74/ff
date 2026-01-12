import React, { useState, useRef } from 'react';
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
      let resultado;
      if (isXml) {
        resultado = await uploadAPI.subirXml(file);
      } else {
        resultado = await uploadAPI.subirExcel(file);
      }
      
      // Mostrar información detallada del procesamiento
      const data = resultado?.data?.data;
      if (data) {
        const mensaje = `Archivo procesado exitosamente.\n` +
          `Total: ${data.total || 0} | ` +
          `Exitosas: ${data.exitosas || 0} | ` +
          `Creadas: ${data.creadas || 0} | ` +
          `Actualizadas: ${data.actualizadas || 0}` +
          (data.fallidas > 0 ? ` | Fallidas: ${data.fallidas}` : '');
        setValidMessage(mensaje);
      } else {
        setValidMessage('Archivo subido y procesado correctamente.');
      }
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

  const handleFilterChange = (field: keyof typeof downloadFilters) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = event.target.value;
    setDownloadFilters((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-0">
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-lg sm:text-xl font-semibold">Carga de archivo</h3>

        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <label className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 cursor-pointer">
            <CloudUploadIcon className="mr-2" />
            Seleccionar archivo (XML/Excel)
            <input 
              ref={inputRef} 
              hidden 
              type="file" 
              accept=".xml,.xlsx,.xls,application/xml,text/xml,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel" 
              onChange={onChooseFile} 
            />
          </label>
          <span className="text-sm text-gray-600">
            {file ? `${file.name} (${(file.size / 1024).toFixed(1)} KB)` : 'Ningún archivo seleccionado'}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleValidate}
            disabled={!file || uploading || downloading}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#42A5F5] hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#42A5F5] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CheckCircleIcon className="mr-2" />
            Validar archivo
          </button>
          <button
            onClick={handleUpload}
            disabled={!file || uploading || downloading}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#42A5F5] hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#42A5F5] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CloudUploadIcon className="mr-2" />
            Subir y procesar
          </button>
        </div>

        <hr className="my-4 border-gray-200" />

        <div className="space-y-2">
          <h4 className="text-lg font-medium">Descarga de datos</h4>
          <p className="text-sm text-gray-600">
            Selecciona los filtros para exportar las obras en formato Excel.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Buscar (nombre, código, estado, responsable)"
            value={downloadFilters.search}
            onChange={handleFilterChange('search')}
            className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#42A5F5] focus:border-transparent"
          />
          <select
            value={downloadFilters.estado}
            onChange={handleFilterChange('estado')}
            className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#42A5F5] focus:border-transparent"
          >
            <option value="">Todos</option>
            {ESTADOS_OPCIONES.map((estado) => (
              <option key={estado} value={estado}>
                {estado}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Responsable / Contratista"
            value={downloadFilters.responsable}
            onChange={handleFilterChange('responsable')}
            className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#42A5F5] focus:border-transparent"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Provincia"
            value={downloadFilters.provincia}
            onChange={handleFilterChange('provincia')}
            className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#42A5F5] focus:border-transparent"
          />
          <input
            type="text"
            placeholder="Municipio"
            value={downloadFilters.municipio}
            onChange={handleFilterChange('municipio')}
            className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#42A5F5] focus:border-transparent"
          />
          <input
            type="text"
            placeholder="Nivel"
            value={downloadFilters.nivel}
            onChange={handleFilterChange('nivel')}
            className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#42A5F5] focus:border-transparent"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="date"
            value={downloadFilters.fechaInauguracionDesde}
            onChange={handleFilterChange('fechaInauguracionDesde')}
            className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#42A5F5] focus:border-transparent"
          />
          <input
            type="date"
            value={downloadFilters.fechaInauguracionHasta}
            onChange={handleFilterChange('fechaInauguracionHasta')}
            className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#42A5F5] focus:border-transparent"
          />
          <button
            onClick={handleDownloadData}
            disabled={downloading}
            className="inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#FFA726] hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFA726] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <DownloadIcon className="mr-2" />
            {downloading ? 'Generando archivo...' : 'Descargar obras'}
          </button>
        </div>

        {(uploading || downloading) && (
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-[#42A5F5] h-2 rounded-full animate-pulse" style={{ width: '100%' }}></div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded whitespace-pre-line">
            {error}
          </div>
        )}
        {validMessage && (
          <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded">
            {validMessage}
          </div>
        )}

        <p className="text-sm text-gray-600">
          Archivos permitidos: .xml, .xlsx, .xls. Tamaño máximo: 10MB.
        </p>

        <hr className="my-4 border-gray-200" />

        <div className="space-y-2">
          <p className="text-sm text-gray-600">
            <strong>Plantillas vacías:</strong> Descarga archivos con el formato correcto para crear nuevas obras desde cero. 
            Útil si necesitas preparar un archivo manualmente con la estructura adecuada.
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              onClick={handleDownloadTemplate}
              className="inline-flex items-center px-3 py-1.5 text-xs text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded transition-colors"
            >
              <DownloadIcon className="mr-1 text-sm" />
              Plantilla XML
            </button>
            <button
              onClick={handleDownloadTemplateExcel}
              className="inline-flex items-center px-3 py-1.5 text-xs text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded transition-colors"
            >
              <DownloadIcon className="mr-1 text-sm" />
              Plantilla Excel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;
