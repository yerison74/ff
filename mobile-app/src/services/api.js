import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configuración de la API
// En emulador Android usar 10.0.2.2 en lugar de localhost
// En dispositivo físico usar la IP de tu máquina (ej: 192.168.1.100)
// En web usar localhost directamente
import { Platform } from 'react-native';

const getApiBaseUrl = () => {
  // Si está en web (Expo Web)
  if (Platform.OS === 'web') {
    return 'http://localhost:3001/api';
  }
  
  // Si está en Android (emulador o dispositivo)
  if (Platform.OS === 'android') {
    // En emulador Android, usar 10.0.2.2 para acceder a localhost de la máquina
    return 'http://10.0.2.2:3001/api';
  }
  
  // iOS o otros
  return 'http://localhost:3001/api';
};

const API_BASE_URL = getApiBaseUrl();

// Crear instancia de axios
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000, // Reducido a 5 segundos para que falle más rápido
  headers: {
    'Content-Type': 'application/json',
  },
});

// Log de la URL de la API para debugging
console.log('API Base URL:', API_BASE_URL);

// Interceptor para requests
api.interceptors.request.use(
  async (config) => {
    // Aquí se puede agregar token de autenticación si es necesario
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para responses
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    if (error.response?.status === 401) {
      // Token expirado, limpiar storage
      await AsyncStorage.removeItem('authToken');
    }
    return Promise.reject(error);
  }
);

// Datos simulados para cuando el backend no esté disponible
const datosSimulados = [
  {
    id: 1,
    codigo: 'OBR001',
    nombre: 'Mantenimiento Edificio Principal',
    estado: 'En Progreso',
    fecha_inicio: '2024-01-15',
    fecha_fin_estimada: '2024-03-15',
    responsable: 'Juan Pérez',
    descripcion: 'Mantenimiento general del edificio principal incluyendo pintura, electricidad y plomería',
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-15T10:00:00Z'
  },
  {
    id: 2,
    codigo: 'OBR002',
    nombre: 'Reparación Sistema HVAC',
    estado: 'Pendiente',
    fecha_inicio: '2024-02-01',
    fecha_fin_estimada: '2024-02-28',
    responsable: 'María González',
    descripcion: 'Reparación y mantenimiento del sistema de calefacción, ventilación y aire acondicionado',
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-15T10:00:00Z'
  },
  {
    id: 3,
    codigo: 'OBR003',
    nombre: 'Renovación Baños',
    estado: 'Completado',
    fecha_inicio: '2024-01-01',
    fecha_fin_estimada: '2024-01-31',
    responsable: 'Carlos Rodríguez',
    descripcion: 'Renovación completa de los baños del segundo piso',
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-15T10:00:00Z'
  },
  {
    id: 4,
    codigo: 'OBR004',
    nombre: 'Instalación Sistema Seguridad',
    estado: 'En Progreso',
    fecha_inicio: '2024-01-20',
    fecha_fin_estimada: '2024-04-20',
    responsable: 'Ana Martínez',
    descripcion: 'Instalación de sistema de cámaras de seguridad y alarmas',
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-15T10:00:00Z'
  },
  {
    id: 5,
    codigo: 'OBR005',
    nombre: 'Mantenimiento Jardines',
    estado: 'Pendiente',
    fecha_inicio: '2024-03-01',
    fecha_fin_estimada: '2024-03-31',
    responsable: 'Luis Fernández',
    descripcion: 'Mantenimiento y renovación de jardines y áreas verdes',
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-15T10:00:00Z'
  }
];

// Función para simular delay de red
const simularDelay = (ms = 1000) => new Promise(resolve => setTimeout(resolve, ms));

// Servicios de la API con fallback a datos simulados
export const mantenimientosAPI = {
  // Obtener todas las obras
  obtenerObras: async (filters = {}) => {
    try {
      console.log('Intentando conectar al backend:', API_BASE_URL + '/mantenimientos');
      
      // Timeout más corto para fallar rápido
      const response = await Promise.race([
        api.get('/mantenimientos', { params: filters }),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout de conexión')), 4000)
        )
      ]);
      
      console.log('Backend respondió correctamente');
      return response;
    } catch (error) {
      console.error('Error al conectar con backend:', error.message);
      console.log('Usando datos simulados como fallback');
      
      // Retornar datos simulados inmediatamente (sin delay)
      return {
        data: {
          success: true,
          data: datosSimulados
        }
      };
    }
  },

  // Buscar obras
  buscarObras: async (query) => {
    try {
      return await api.get('/mantenimientos/search', { params: { q: query } });
    } catch (error) {
      console.log('Backend no disponible, usando datos simulados');
      await simularDelay(500);
      const resultados = datosSimulados.filter(obra => 
        obra.nombre.toLowerCase().includes(query.toLowerCase()) ||
        obra.codigo.toLowerCase().includes(query.toLowerCase())
      );
      return {
        data: {
          success: true,
          data: resultados
        }
      };
    }
  },

  // Obtener obra por ID
  obtenerObraPorId: async (id) => {
    try {
      return await api.get(`/mantenimientos/${id}`);
    } catch (error) {
      console.log('Backend no disponible, usando datos simulados');
      await simularDelay(500);
      const obra = datosSimulados.find(o => o.id === parseInt(id));
      return {
        data: {
          success: true,
          data: obra || null
        }
      };
    }
  },

  // Obtener obra por código
  obtenerObraPorCodigo: async (codigo) => {
    try {
      return await api.get(`/mantenimientos/codigo/${codigo}`);
    } catch (error) {
      console.log('Backend no disponible, usando datos simulados');
      await simularDelay(500);
      const obra = datosSimulados.find(o => o.codigo === codigo);
      return {
        data: {
          success: true,
          data: obra || null
        }
      };
    }
  },

  // Obtener historial de estados
  obtenerHistorialEstados: async (id) => {
    try {
      return await api.get(`/mantenimientos/${id}/historial`);
    } catch (error) {
      console.log('Backend no disponible, usando datos simulados');
      await simularDelay(500);
      return {
        data: {
          success: true,
          data: []
        }
      };
    }
  },

};

export const statsAPI = {
  // Obtener estadísticas generales
  obtenerEstadisticas: () => {
    return api.get('/stats');
  },

  // Obtener estadísticas por período
  obtenerEstadisticasPorPeriodo: (inicio, fin) => {
    return api.get('/stats/periodo', { params: { inicio, fin } });
  },

  // Obtener obras próximas a vencer
  obtenerObrasProximasVencer: (dias = 30) => {
    return api.get('/stats/proximas-vencer', { params: { dias } });
  },

  // Obtener resumen del dashboard
  obtenerResumenDashboard: () => {
    return api.get('/stats/dashboard');
  }
};

export const uploadAPI = {
  // Obtener plantilla XML
  obtenerPlantillaXml: () => {
    return api.get('/upload/template', {
      responseType: 'blob'
    });
  }
};

export default api;

