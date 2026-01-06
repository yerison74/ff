/**
 * EJEMPLO DE CONFIGURACIÓN DE API PARA DESARROLLADORES EXTERNOS
 * 
 * INSTRUCCIONES:
 * 1. Copia este archivo como api.js en tu proyecto (src/services/api.js)
 * 2. Reemplaza la URL según tu entorno:
 *    - Para Vercel: usa la URL HTTPS proporcionada
 *    - Para desarrollo local: usa la IP del servidor
 * 3. Asegúrate de que el backend esté ejecutándose
 * 
 * Para obtener la IP del servidor (solo desarrollo local):
 * - Windows: ipconfig (busca "IPv4 Address")
 * - Mac/Linux: ifconfig o ip addr show
 * 
 * Ejemplo de IP: 192.168.1.100
 * Ejemplo de Vercel: https://mantenimientos-api.vercel.app
 */

import axios from 'axios';
import { Platform } from 'react-native';

// ⚠️ CONFIGURACIÓN: Cambia esto según tu entorno
// Opción 1: Backend en Vercel (Producción)
const API_BASE_URL = 'https://mantenimientos-api.vercel.app/api';

// Opción 2: Backend Local (Desarrollo)
// const API_BASE_URL = 'http://192.168.1.100:3001/api'; // Cambia la IP

// Crear instancia de axios
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000, // 15 segundos (aumentar a 30 para Vercel si hay cold starts)
  headers: {
    'Content-Type': 'application/json',
  },
});

// Log para debugging
console.log(`🔗 API Base URL: ${API_BASE_URL}`);
console.log(`📱 Plataforma: ${Platform.OS}`);

// Interceptor para logging de requests (útil para debugging)
api.interceptors.request.use(
  (config) => {
    console.log(`📤 Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Interceptor para logging de responses (útil para debugging)
api.interceptors.response.use(
  (response) => {
    console.log(`✅ Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    if (error.response) {
      // El servidor respondió con un código de error
      console.error(`❌ Response Error: ${error.response.status} ${error.config?.url}`);
      console.error('Error data:', error.response.data);
    } else if (error.request) {
      // La petición se hizo pero no hubo respuesta
      console.error('❌ Network Error: No se recibió respuesta del servidor');
      console.error('Verifica que:');
      console.error('  1. El backend esté ejecutándose');
      console.error('  2. La URL sea correcta:', API_BASE_URL);
      console.error('  3. Estés en la misma red WiFi (si es local)');
    } else {
      // Algo más causó el error
      console.error('❌ Error:', error.message);
    }
    return Promise.reject(error);
  }
);

// Función de prueba de conexión
export const probarConexion = async () => {
  try {
    console.log('🧪 Probando conexión al backend...');
    
    // Health check (sin /api)
    const baseUrl = API_BASE_URL.replace('/api', '');
    const healthResponse = await axios.get(`${baseUrl}/health`);
    console.log('✅ Health check exitoso:', healthResponse.data);
    
    // Obtener obras
    const obrasResponse = await api.get('/mantenimientos?limit=1');
    console.log('✅ Conexión exitosa! Obras obtenidas:', obrasResponse.data);
    
    return { success: true, data: obrasResponse.data };
  } catch (error) {
    console.error('❌ Error de conexión:', error.message);
    return { success: false, error: error.message };
  }
};

// Exportar instancia de API
export default api;

// Ejemplo de uso de los endpoints
export const mantenimientosAPI = {
  // Obtener todas las obras
  obtenerObras: (params = {}) => {
    return api.get('/mantenimientos', { params });
  },

  // Obtener obra por ID
  obtenerObraPorId: (id) => {
    return api.get(`/mantenimientos/${id}`);
  },

  // Obtener obra por código
  obtenerObraPorCodigo: (codigo) => {
    return api.get(`/mantenimientos/codigo/${codigo}`);
  },

  // Buscar obras
  buscarObras: (query) => {
    return api.get('/mantenimientos/search', { params: { q: query } });
  },

  // Obtener historial de estados
  obtenerHistorialEstados: (id) => {
    return api.get(`/mantenimientos/${id}/historial`);
  },
};

export const statsAPI = {
  // Obtener estadísticas del dashboard
  obtenerResumenDashboard: () => {
    return api.get('/stats/dashboard');
  },

  // Obtener obras próximas a inaugurar
  obtenerObrasProximasInaugurar: () => {
    return api.get('/stats/proximas-inaugurar');
  },
};





