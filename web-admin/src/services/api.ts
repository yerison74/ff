import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { obrasService, tramitesService, historialUploadsService, storageService } from './supabaseService';
import type { Obra, Tramite, MovimientoTramite } from '../types/database';
import { 
  procesarArchivoXml, 
  procesarArchivoExcel, 
  validarArchivoXml, 
  validarArchivoExcel 
} from './fileProcessor';
import * as XLSX from 'xlsx';

// Re-exportar tipos para compatibilidad
export type { Obra, Tramite, MovimientoTramite };

// Mantener apiClient para operaciones que aún requieren el backend (uploads, etc.)
const apiClient: AxiosInstance = axios.create({
  baseURL: 'http://localhost:3001',
  headers: { 'Content-Type': 'application/json' },
});

// API de Mantenimientos usando Supabase
export const mantenimientosAPI = {
  obtenerObras: async (params: { limit?: number; offset?: number; search?: string; estado?: string; responsable?: string }) => {
    try {
      const response = await obrasService.obtenerObras({
        limit: params.limit,
        offset: params.offset,
        search: params.search,
        estado: params.estado,
        responsable: params.responsable,
      });
      // Simular respuesta de Axios para compatibilidad
      return {
        data: response,
      } as AxiosResponse<{ data: Obra[]; count: number }>;
    } catch (error: any) {
      throw {
        response: {
          data: { error: error.message },
          status: 500,
        },
      };
    }
  },

  eliminarObra: async (id: number) => {
    try {
      await obrasService.eliminarObra(id);
      return {
        data: { success: true },
      } as AxiosResponse<{ success: boolean }>;
    } catch (error: any) {
      throw {
        response: {
          data: { error: error.message },
          status: 500,
        },
      };
    }
  },
};

// API de Estadísticas usando Supabase
export const statsAPI = {
  obtenerResumenDashboard: async () => {
    try {
      const stats = await obrasService.obtenerEstadisticas();
      return {
        data: { data: stats },
      } as AxiosResponse<{ data: any }>;
    } catch (error: any) {
      throw {
        response: {
          data: { error: error.message },
          status: 500,
        },
      };
    }
  },

  obtenerObrasProximasInaugurar: async () => {
    try {
      const stats = await obrasService.obtenerEstadisticas();
      return {
        data: { data: stats.obrasProximasInaugurar },
      } as AxiosResponse<{ data: Obra[] }>;
    } catch (error: any) {
      throw {
        response: {
          data: { error: error.message },
          status: 500,
        },
      };
    }
  },
};

// Upload API - Usando Supabase
export const uploadAPI = {
  descargarDatos: async (params: {
    estado?: string;
    responsable?: string;
    search?: string;
    provincia?: string;
    municipio?: string;
    nivel?: string;
    fechaInauguracionDesde?: string;
    fechaInauguracionHasta?: string;
  }) => {
    try {
      // Obtener obras con filtros desde Supabase
      const response = await obrasService.obtenerObras({
        estado: params.estado,
        responsable: params.responsable,
        search: params.search,
        provincia: params.provincia,
        municipio: params.municipio,
        nivel: params.nivel,
        fechaInauguracionDesde: params.fechaInauguracionDesde,
        fechaInauguracionHasta: params.fechaInauguracionHasta,
      });

      // Convertir a Excel
      const obras = response.data;
      const worksheet = XLSX.utils.json_to_sheet(obras);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Obras');
      
      // Generar blob
      const excelBuffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
      const blob = new Blob([excelBuffer], { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      });

      return {
        data: blob,
      } as AxiosResponse<Blob>;
    } catch (error: any) {
      throw {
        response: {
          data: { error: error.message || 'Error al exportar datos' },
          status: 500,
        },
      };
    }
  },

  subirXml: async (file: File) => {
    try {
      // Intentar subir archivo a Supabase Storage (opcional)
      let storageUrl: string | null = null;
      try {
        const timestamp = Date.now();
        const fileName = `uploads/xml/${timestamp}-${file.name}`;
        storageUrl = await storageService.subirArchivo(file, 'uploads', fileName);
      } catch (storageError: any) {
        // Si el bucket no existe, continuar sin guardar en storage
        console.warn('No se pudo subir a Storage (el bucket puede no existir):', storageError.message);
        if (storageError.message?.includes('Bucket not found')) {
          console.warn('⚠️  Bucket "uploads" no encontrado. Por favor, créalo en Supabase Storage.');
        }
      }

      // Procesar archivo (esto es lo importante)
      const resultado = await procesarArchivoXml(file);

      // Registrar en historial (opcional - si la tabla no existe, se omite)
      try {
        await historialUploadsService.registrarUpload({
          nombre_archivo: file.name,
          tipo_archivo: 'XML',
          registros_procesados: resultado.total,
          registros_exitosos: resultado.exitosas,
          registros_fallidos: resultado.fallidas,
          observaciones: resultado.errores.length > 0 
            ? `Errores: ${resultado.errores.slice(0, 5).join('; ')}` 
            : null,
        });
      } catch (historialError: any) {
        // Silenciar error si la tabla no existe - no es crítico para el procesamiento
        if (historialError?.message?.includes('Could not find the table') || 
            historialError?.message?.includes('relation') ||
            historialError?.message?.includes('does not exist')) {
          console.warn('⚠️  Tabla historial_uploads no encontrada. El procesamiento continuó exitosamente.');
          console.warn('💡 Para habilitar el historial, ejecuta el script SQL en Supabase.');
        } else {
          console.warn('No se pudo registrar en historial:', historialError);
        }
      }

      return {
        data: {
          success: true,
          message: 'Archivo XML procesado exitosamente',
          data: resultado,
        },
      } as AxiosResponse<any>;
    } catch (error: any) {
      throw {
        response: {
          data: { 
            error: error.message || 'Error al procesar archivo XML',
            detalles: error.message?.split('\n') || [error.message]
          },
          status: 500,
        },
      };
    }
  },

  validarXml: async (file: File) => {
    try {
      await validarArchivoXml(file);
      return {
        data: { success: true, message: 'Archivo XML válido' },
      } as AxiosResponse<any>;
    } catch (error: any) {
      throw {
        response: {
          data: { 
            error: error.message || 'El archivo XML no es válido',
            detalles: error.message?.split('\n') || [error.message]
          },
          status: 400,
        },
      };
    }
  },

  descargarPlantilla: () => {
    // Generar plantilla XML vacía con todas las columnas requeridas
    const xmlTemplate = `<?xml version="1.0" encoding="UTF-8"?>
<mantenimientos>
  <obra>
    <!-- Campos obligatorios -->
    <!-- id_obra: ID de la obra (formato: OB-0001 o MT-0001) - OBLIGATORIO -->
    <id_obra>OB-0001</id_obra>
    <!-- codigo: Código de contrato (formato: número con guion, ej: 123-456) - OPCIONAL -->
    <codigo>123-456</codigo>
    <nombre>Nombre de la obra</nombre>
    <estado>ACTIVA</estado>
    
    <!-- Información general -->
    <responsable>Nombre del responsable o contratista</responsable>
    <descripcion>Descripción detallada de la obra</descripcion>
    
    <!-- Ubicación -->
    <provincia>Nombre de la provincia</provincia>
    <municipio>Nombre del municipio</municipio>
    <nivel>Nivel educativo (Inicial, Primario, Secundario, etc.)</nivel>
    <no_aula>1</no_aula>
    <distrito_minerd_sigede>Código del distrito MINERD SIGEDE</distrito_minerd_sigede>
    <latitud>18.4861</latitud>
    <longitud>-69.9312</longitud>
    
    <!-- Fechas (formato: YYYY-MM-DD) -->
    <fecha_inicio>2024-01-01</fecha_inicio>
    <fecha_fin_estimada>2024-12-31</fecha_fin_estimada>
    <fecha_inauguracion>2024-06-01</fecha_inauguracion>
    
    <!-- Observaciones -->
    <observacion_legal>Observaciones del área legal</observacion_legal>
    <observacion_financiero>Observaciones del área financiero</observacion_financiero>
  </obra>
</mantenimientos>`;
    
    const blob = new Blob([xmlTemplate], { type: 'application/xml' });
    return Promise.resolve({
      data: blob,
    } as AxiosResponse<Blob>);
  },

  descargarPlantillaExcel: () => {
    // Generar plantilla Excel vacía con todas las columnas requeridas
    // Orden: Obligatorios primero, luego información general, ubicación, fechas, observaciones
    const headers = [
      // Campos obligatorios
      'id_obra', // ID de la obra (OB-0001, MT-0001) - OBLIGATORIO
      'codigo', // Código de contrato (número con guion, ej: 123-456) - OPCIONAL
      'nombre',
      'estado',
      
      // Información general
      'responsable',
      'descripcion',
      
      // Ubicación
      'provincia',
      'municipio',
      'nivel',
      'no_aula',
      'distrito_minerd_sigede',
      'latitud',
      'longitud',
      
      // Fechas (formato: YYYY-MM-DD)
      'fecha_inicio',
      'fecha_fin_estimada',
      'fecha_inauguracion',
      
      // Observaciones
      'observacion_legal',
      'observacion_financiero'
    ];
    
    // Crear hoja con encabezados y una fila de ejemplo con valores de muestra
    const ejemplo = [
      // Campos obligatorios
      'OB-0001', // id_obra (OB-0001 o MT-0001)
      '123-456', // codigo (número con guion)
      'Nombre de la obra',
      'ACTIVA',
      
      // Información general
      'Nombre del responsable o contratista',
      'Descripción detallada de la obra',
      
      // Ubicación
      'Nombre de la provincia',
      'Nombre del municipio',
      'Nivel educativo (Inicial, Primario, Secundario, etc.)',
      1,
      'Código del distrito MINERD SIGEDE',
      '18.4861',
      '-69.9312',
      
      // Fechas
      '2024-01-01',
      '2024-12-31',
      '2024-06-01',
      
      // Observaciones
      'Observaciones del área legal',
      'Observaciones del área financiero'
    ];
    
    const worksheet = XLSX.utils.aoa_to_sheet([headers, ejemplo]);
    
    // Ajustar ancho de columnas para mejor visualización
    const colWidths = [
      { wch: 12 },  // codigo
      { wch: 30 },  // nombre
      { wch: 15 },  // estado
      { wch: 30 },  // responsable
      { wch: 40 },  // descripcion
      { wch: 20 },  // provincia
      { wch: 20 },  // municipio
      { wch: 25 },  // nivel
      { wch: 10 },  // no_aula
      { wch: 25 },  // distrito_minerd_sigede
      { wch: 12 },  // latitud
      { wch: 12 },  // longitud
      { wch: 12 },  // fecha_inicio
      { wch: 15 },  // fecha_fin_estimada
      { wch: 15 },  // fecha_inauguracion
      { wch: 35 },  // observacion_legal
      { wch: 35 },  // observacion_financiero
    ];
    worksheet['!cols'] = colWidths;
    
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Obras');
    
    const excelBuffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
    const blob = new Blob([excelBuffer], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });

    return Promise.resolve({
      data: blob,
    } as AxiosResponse<Blob>);
  },

  subirExcel: async (file: File) => {
    try {
      // Intentar subir archivo a Supabase Storage (opcional)
      let storageUrl: string | null = null;
      try {
        const timestamp = Date.now();
        const fileName = `uploads/excel/${timestamp}-${file.name}`;
        storageUrl = await storageService.subirArchivo(file, 'uploads', fileName);
      } catch (storageError: any) {
        // Si el bucket no existe, continuar sin guardar en storage
        console.warn('No se pudo subir a Storage (el bucket puede no existir):', storageError.message);
        if (storageError.message?.includes('Bucket not found')) {
          console.warn('⚠️  Bucket "uploads" no encontrado. Por favor, créalo en Supabase Storage.');
        }
      }

      // Procesar archivo (esto es lo importante)
      const resultado = await procesarArchivoExcel(file);

      // Registrar en historial (opcional - si la tabla no existe, se omite)
      try {
        await historialUploadsService.registrarUpload({
          nombre_archivo: file.name,
          tipo_archivo: 'EXCEL',
          registros_procesados: resultado.total,
          registros_exitosos: resultado.exitosas,
          registros_fallidos: resultado.fallidas,
          observaciones: resultado.errores.length > 0 
            ? `Errores: ${resultado.errores.slice(0, 5).join('; ')}` 
            : null,
        });
      } catch (historialError: any) {
        // Silenciar error si la tabla no existe - no es crítico para el procesamiento
        if (historialError?.message?.includes('Could not find the table') || 
            historialError?.message?.includes('relation') ||
            historialError?.message?.includes('does not exist')) {
          console.warn('⚠️  Tabla historial_uploads no encontrada. El procesamiento continuó exitosamente.');
          console.warn('💡 Para habilitar el historial, ejecuta el script SQL en Supabase.');
        } else {
          console.warn('No se pudo registrar en historial:', historialError);
        }
      }

      return {
        data: {
          success: true,
          message: 'Archivo Excel procesado exitosamente',
          data: resultado,
        },
      } as AxiosResponse<any>;
    } catch (error: any) {
      throw {
        response: {
          data: { 
            error: error.message || 'Error al procesar archivo Excel',
            detalles: error.message?.split('\n') || [error.message]
          },
          status: 500,
        },
      };
    }
  },

  validarExcel: async (file: File) => {
    try {
      await validarArchivoExcel(file);
      return {
        data: { success: true, message: 'Archivo Excel válido' },
      } as AxiosResponse<any>;
    } catch (error: any) {
      throw {
        response: {
          data: { 
            error: error.message || 'El archivo Excel no es válido',
            detalles: error.message?.split('\n') || [error.message]
          },
          status: 400,
        },
      };
    }
  },

  obtenerHistorial: async () => {
    try {
      const historial = await historialUploadsService.obtenerHistorial();
      return {
        data: { success: true, data: historial },
      } as AxiosResponse<{ success: boolean; data: any[]; message?: string }>;
    } catch (error: any) {
      throw {
        response: {
          data: { error: error.message || 'Error al obtener historial' },
          status: 500,
        },
      };
    }
  },
};

// Trámites API - Usando Backend Local (seguimiento de trámites)
// NOTA: El seguimiento de trámites usa el backend local, no Supabase
export const tramitesAPI = {
  obtenerTramites: async (params?: { search?: string; estado?: string; area?: string; limit?: number; offset?: number }) => {
    try {
      const response = await tramitesService.obtenerTramites({
        search: params?.search,
        estado: params?.estado,
        area: params?.area,
        limit: params?.limit,
        offset: params?.offset,
      });
      return {
        data: response,
      } as AxiosResponse<{ data: Tramite[]; count: number }>;
    } catch (error: any) {
      throw {
        response: {
          data: { error: error.message },
          status: 500,
        },
      };
    }
  },

  obtenerTramitePorId: async (id: string) => {
    try {
      const tramite = await tramitesService.obtenerTramitePorId(id);
      return {
        data: { data: tramite },
      } as AxiosResponse<{ data: Tramite }>;
    } catch (error: any) {
      throw {
        response: {
          data: { error: error.message },
          status: 500,
        },
      };
    }
  },

  crearTramite: async (tramite: {
    titulo: string;
    nombre_destinatario: string;
    area_destinatario: string;
    area_destino_final: string;
  }) => {
    try {
      // Generar ID único para el trámite
      const id = `TR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const nuevoTramite = await tramitesService.crearTramite({
        ...tramite,
        id,
        estado: 'en_transito',
      });
      return {
        data: { data: nuevoTramite },
      } as AxiosResponse<{ data: Tramite }>;
    } catch (error: any) {
      throw {
        response: {
          data: { error: error.message },
          status: 500,
        },
      };
    }
  },

  crearTramiteConArchivo: async (formData: FormData) => {
    // Por ahora, usar el backend para archivos
    // TODO: Migrar a Supabase Storage
    return apiClient.post('/api/tramites', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      maxBodyLength: 10 * 1024 * 1024,
    }) as Promise<AxiosResponse<{ data: Tramite }>>;
  },

  actualizarTramite: async (id: string, tramite: Partial<Tramite>) => {
    // Usar backend para seguimiento de trámites
    return apiClient.put(`/api/tramites/${id}`, tramite) as Promise<AxiosResponse<{ data: Tramite }>>;
  },

  eliminarTramite: async (id: string) => {
    // Usar backend para seguimiento de trámites
    return apiClient.delete(`/api/tramites/${id}`) as Promise<AxiosResponse<{ success: boolean }>>;
  },

  obtenerHistorialTramite: async (id: string) => {
    // Usar backend para seguimiento de trámites
    return apiClient.get(`/api/tramites/${id}/historial`) as Promise<AxiosResponse<{ data: MovimientoTramite[] }>>;
  },

  registrarMovimiento: async (id: string, movimiento: {
    area_origen: string;
    area_destino: string;
    observaciones?: string;
    usuario?: string;
    actualizar_estado?: string;
  }) => {
    // Usar backend para seguimiento de trámites
    return apiClient.post(`/api/tramites/${id}/movimiento`, movimiento) as Promise<AxiosResponse<{ data: MovimientoTramite }>>;
  },
};

export default apiClient;


