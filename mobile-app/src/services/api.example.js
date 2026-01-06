/**
 * EJEMPLO DE CONFIGURACIÓN DE API PARA DESARROLLADORES EXTERNOS
 * 
 * INSTRUCCIONES:
 * 1. Copia este archivo como api.js (o renombra el existente)
 * 2. Reemplaza SERVER_IP con la IP del servidor donde corre el backend
 * 3. Asegúrate de que el backend esté ejecutándose en el puerto 3001
 * 
 * Para obtener la IP del servidor:
 * - Windows: ipconfig (busca "IPv4 Address")
 * - Mac/Linux: ifconfig o ip addr show
 * 
 * Ejemplo de IP: 192.168.1.100
 */

import axios from 'axios';
import { Platform } from 'react-native';

// ⚠️ CAMBIA ESTA IP CON LA IP DEL SERVIDOR
const SERVER_IP = '192.168.1.100'; // ← REEMPLAZA ESTA IP

// Puerto del backend (por defecto 3001)
const SERVER_PORT = 3001;

const getApiBaseUrl = () => {
  const baseUrl = `http://${SERVER_IP}:${SERVER_PORT}/api`;
  
  // Log para debugging
  console.log(`🔗 Conectando a: ${baseUrl}`);
  console.log(`📱 Plataforma: ${Platform.OS}`);
  
  return baseUrl;
};

const API_BASE_URL = getApiBaseUrl();

// Crear instancia de axios
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 segundos
  headers: {
    'Content-Type': 'application/json',
  },
});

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
      console.error('  2. La IP sea correcta:', SERVER_IP);
      console.error('  3. El puerto sea correcto:', SERVER_PORT);
      console.error('  4. Estés en la misma red WiFi');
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
    const response = await api.get('/mantenimientos?limit=1');
    console.log('✅ Conexión exitosa!');
    return { success: true, data: response.data };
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





