import axios, { AxiosInstance, AxiosResponse } from 'axios';

export interface Obra {
  id: number;
  codigo: string;
  nombre: string;
  estado: string;
  responsable?: string | null;
  descripcion?: string | null;
  fecha_inicio?: string | null;
  fecha_fin_estimada?: string | null;
  provincia?: string | null;
  municipio?: string | null;
  nivel?: string | null;
  no_aula?: number | null;
  observacion_legal?: string | null;
  observacion_financiero?: string | null;
  latitud?: string | null;
  longitud?: string | null;
  distrito_minerd_sigede?: string | null;
  fecha_inauguracion?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

const apiClient: AxiosInstance = axios.create({
  baseURL: 'http://localhost:3001',
  headers: { 'Content-Type': 'application/json' },
});

export const mantenimientosAPI = {
  obtenerObras: (params: { limit?: number; offset?: number; search?: string; estado?: string; responsable?: string }) =>
    apiClient.get('/api/mantenimientos', { params }) as Promise<AxiosResponse<{ data: Obra[]; count: number }>>,

  eliminarObra: (id: number) => apiClient.delete(`/api/mantenimientos/${id}`),
};

export const statsAPI = {
  obtenerResumenDashboard: () =>
    apiClient.get('/api/stats/dashboard') as Promise<AxiosResponse<{ data: any }>>,

  obtenerObrasProximasInaugurar: () =>
    apiClient.get('/api/stats/proximas-inaugurar') as Promise<AxiosResponse<{ data: Obra[] }>>,
};

// Upload API
export const uploadAPI = {
  descargarDatos: (params: {
    estado?: string;
    responsable?: string;
    search?: string;
    provincia?: string;
    municipio?: string;
    nivel?: string;
    fechaInauguracionDesde?: string;
    fechaInauguracionHasta?: string;
  }) =>
    apiClient.get('/api/upload/export', {
      params,
      responseType: 'blob',
    }),

  subirXml: (file: File) => {
    const form = new FormData();
    // Nombre del campo que espera el backend: xmlFile
    form.append('xmlFile', file);
    return apiClient.post('/api/upload/xml', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      maxBodyLength: 10 * 1024 * 1024,
    });
  },

  validarXml: (file: File) => {
    const form = new FormData();
    form.append('xmlFile', file);
    return apiClient.post('/api/upload/validate', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      maxBodyLength: 10 * 1024 * 1024,
    });
  },

  descargarPlantilla: () => apiClient.get('/api/upload/template', { responseType: 'blob' }),
  descargarPlantillaExcel: () => apiClient.get('/api/upload/template-excel', { responseType: 'blob' }),

  subirExcel: (file: File) => {
    const form = new FormData();
    form.append('xmlFile', file);
    return apiClient.post('/api/upload/excel', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      maxBodyLength: 10 * 1024 * 1024,
    });
  },

  validarExcel: (file: File) => {
    const form = new FormData();
    form.append('xmlFile', file);
    return apiClient.post('/api/upload/validate-excel', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      maxBodyLength: 10 * 1024 * 1024,
    });
  },

  obtenerHistorial: () =>
    apiClient.get('/api/upload/history') as Promise<AxiosResponse<{ success: boolean; data: any[]; message?: string }>>,
};

// Trámites API
export interface Tramite {
  id: string;
  titulo: string;
  nombre_destinatario: string;
  area_destinatario: string;
  area_destino_final: string;
  fecha_creacion: string;
  estado: 'en_transito' | 'recibido' | 'procesado' | 'completado';
  codigo_barras?: string;
  archivo_pdf?: string | null;
  nombre_archivo?: string;
}

export interface MovimientoTramite {
  id: number;
  tramite_id: string;
  area_origen: string;
  area_destino: string;
  fecha_movimiento: string;
  observaciones?: string;
  usuario?: string;
}

export const tramitesAPI = {
  obtenerTramites: (params?: { search?: string; estado?: string; area?: string; limit?: number; offset?: number }) =>
    apiClient.get('/api/tramites', { params }) as Promise<AxiosResponse<{ data: Tramite[]; count: number }>>,

  obtenerTramitePorId: (id: string) =>
    apiClient.get(`/api/tramites/${id}`) as Promise<AxiosResponse<{ data: Tramite }>>,

  crearTramite: (tramite: {
    titulo: string;
    nombre_destinatario: string;
    area_destinatario: string;
    area_destino_final: string;
  }) =>
    apiClient.post('/api/tramites', tramite) as Promise<AxiosResponse<{ data: Tramite }>>,

  crearTramiteConArchivo: (formData: FormData) =>
    apiClient.post('/api/tramites', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      maxBodyLength: 10 * 1024 * 1024,
    }) as Promise<AxiosResponse<{ data: Tramite }>>,

  actualizarTramite: (id: string, tramite: Partial<Tramite>) =>
    apiClient.put(`/api/tramites/${id}`, tramite) as Promise<AxiosResponse<{ data: Tramite }>>,

  eliminarTramite: (id: string) =>
    apiClient.delete(`/api/tramites/${id}`) as Promise<AxiosResponse<{ success: boolean }>>,

  obtenerHistorialTramite: (id: string) =>
    apiClient.get(`/api/tramites/${id}/historial`) as Promise<AxiosResponse<{ data: MovimientoTramite[] }>>,

  registrarMovimiento: (id: string, movimiento: {
    area_origen: string;
    area_destino: string;
    observaciones?: string;
    usuario?: string;
    actualizar_estado?: string;
  }) =>
    apiClient.post(`/api/tramites/${id}/movimiento`, movimiento) as Promise<AxiosResponse<{ data: MovimientoTramite }>>,
};

export default apiClient;


