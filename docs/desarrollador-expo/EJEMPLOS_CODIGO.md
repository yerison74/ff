# 💻 Ejemplos de Código

Ejemplos prácticos de cómo usar la API en tu aplicación móvil con Expo Go.

## 📦 Configuración Inicial

### Configuración Básica de API

```javascript
// src/services/api.js
import axios from 'axios';

// Para Vercel
const API_BASE_URL = 'https://mantenimientos-api.vercel.app/api';

// O para desarrollo local
// const API_BASE_URL = 'http://192.168.1.100:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para logging (útil para debugging)
api.interceptors.request.use(
  (config) => {
    console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    console.log(`✅ ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error(`❌ ${error.response?.status} ${error.config?.url}`);
    return Promise.reject(error);
  }
);

export default api;
```

---

## 📋 Ejemplos de Uso

### 1. Obtener Lista de Obras

```javascript
// src/services/mantenimientosService.js
import api from './api';

export const obtenerObras = async (filtros = {}) => {
  try {
    const response = await api.get('/mantenimientos', {
      params: {
        limit: filtros.limit || 50,
        offset: filtros.offset || 0,
        search: filtros.search,
        estado: filtros.estado,
        responsable: filtros.responsable,
      },
    });
    
    return {
      success: true,
      obras: response.data.data,
      total: response.data.count,
    };
  } catch (error) {
    console.error('Error al obtener obras:', error);
    return {
      success: false,
      error: error.message,
      obras: [],
      total: 0,
    };
  }
};

// Uso en componente
import { obtenerObras } from './services/mantenimientosService';

const [obras, setObras] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  const cargarObras = async () => {
    setLoading(true);
    const resultado = await obtenerObras({ limit: 20 });
    if (resultado.success) {
      setObras(resultado.obras);
    }
    setLoading(false);
  };
  
  cargarObras();
}, []);
```

---

### 2. Buscar Obras

```javascript
// src/services/mantenimientosService.js
export const buscarObras = async (query) => {
  try {
    const response = await api.get('/mantenimientos/search', {
      params: { q: query },
    });
    
    return {
      success: true,
      obras: response.data.data,
    };
  } catch (error) {
    console.error('Error al buscar obras:', error);
    return {
      success: false,
      error: error.message,
      obras: [],
    };
  }
};

// Uso con búsqueda en tiempo real
const [searchQuery, setSearchQuery] = useState('');
const [resultados, setResultados] = useState([]);

useEffect(() => {
  const buscar = async () => {
    if (searchQuery.length > 2) {
      const resultado = await buscarObras(searchQuery);
      if (resultado.success) {
        setResultados(resultado.obras);
      }
    } else {
      setResultados([]);
    }
  };
  
  const debounce = setTimeout(buscar, 300);
  return () => clearTimeout(debounce);
}, [searchQuery]);
```

---

### 3. Obtener Obra por ID

```javascript
// src/services/mantenimientosService.js
export const obtenerObraPorId = async (id) => {
  try {
    const response = await api.get(`/mantenimientos/${id}`);
    return {
      success: true,
      obra: response.data.data,
    };
  } catch (error) {
    console.error('Error al obtener obra:', error);
    return {
      success: false,
      error: error.message,
      obra: null,
    };
  }
};

// Uso en pantalla de detalles
const [obra, setObra] = useState(null);
const [loading, setLoading] = useState(true);

useEffect(() => {
  const cargarObra = async () => {
    setLoading(true);
    const resultado = await obtenerObraPorId(route.params.id);
    if (resultado.success) {
      setObra(resultado.obra);
    }
    setLoading(false);
  };
  
  cargarObra();
}, [route.params.id]);
```

---

### 4. Obtener Estadísticas del Dashboard

```javascript
// src/services/statsService.js
import api from './api';

export const obtenerEstadisticasDashboard = async () => {
  try {
    const response = await api.get('/stats/dashboard');
    return {
      success: true,
      stats: response.data.data,
    };
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    return {
      success: false,
      error: error.message,
      stats: null,
    };
  }
};

// Uso en componente
const [stats, setStats] = useState(null);

useEffect(() => {
  const cargarStats = async () => {
    const resultado = await obtenerEstadisticasDashboard();
    if (resultado.success) {
      setStats(resultado.stats);
    }
  };
  
  cargarStats();
}, []);
```

---

### 5. Obtener Obras Próximas a Inaugurar

```javascript
// src/services/statsService.js
export const obtenerObrasProximasInaugurar = async () => {
  try {
    const response = await api.get('/stats/proximas-inaugurar');
    return {
      success: true,
      obras: response.data.data,
    };
  } catch (error) {
    console.error('Error al obtener obras próximas:', error);
    return {
      success: false,
      error: error.message,
      obras: [],
    };
  }
};
```

---

### 6. Cambiar Estado de una Obra

```javascript
// src/services/mantenimientosService.js
export const cambiarEstadoObra = async (id, nuevoEstado) => {
  try {
    const response = await api.put(`/mantenimientos/${id}/estado`, {
      estado: nuevoEstado,
    });
    
    return {
      success: true,
      obra: response.data.data,
    };
  } catch (error) {
    console.error('Error al cambiar estado:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// Uso con botón
const handleCambiarEstado = async (id, nuevoEstado) => {
  const resultado = await cambiarEstadoObra(id, nuevoEstado);
  if (resultado.success) {
    Alert.alert('Éxito', 'Estado actualizado correctamente');
    // Recargar datos
    cargarObras();
  } else {
    Alert.alert('Error', resultado.error);
  }
};
```

---

### 7. Hook Personalizado para Obras

```javascript
// src/hooks/useObras.js
import { useState, useEffect } from 'react';
import { obtenerObras } from '../services/mantenimientosService';

export const useObras = (filtros = {}) => {
  const [obras, setObras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);

  const cargarObras = async () => {
    setLoading(true);
    setError(null);
    
    const resultado = await obtenerObras(filtros);
    
    if (resultado.success) {
      setObras(resultado.obras);
      setTotal(resultado.total);
    } else {
      setError(resultado.error);
    }
    
    setLoading(false);
  };

  useEffect(() => {
    cargarObras();
  }, [JSON.stringify(filtros)]); // Recargar cuando cambien los filtros

  return {
    obras,
    loading,
    error,
    total,
    recargar: cargarObras,
  };
};

// Uso en componente
const { obras, loading, error, total, recargar } = useObras({
  limit: 20,
  estado: 'En Progreso',
});
```

---

### 8. Componente de Lista de Obras

```javascript
// src/components/ObrasList.js
import React from 'react';
import { View, Text, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { useObras } from '../hooks/useObras';

export const ObrasList = ({ filtros = {} }) => {
  const { obras, loading, error, recargar } = useObras(filtros);

  if (loading && obras.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
        <Text>Cargando obras...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: 'red' }}>Error: {error}</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={obras}
      keyExtractor={(item) => item.id}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={recargar} />
      }
      renderItem={({ item }) => (
        <View style={{ padding: 16, borderBottomWidth: 1 }}>
          <Text style={{ fontWeight: 'bold' }}>{item.nombre}</Text>
          <Text>Código: {item.codigo}</Text>
          <Text>Estado: {item.estado}</Text>
          {item.responsable && <Text>Responsable: {item.responsable}</Text>}
        </View>
      )}
      ListEmptyComponent={
        <View style={{ padding: 20, alignItems: 'center' }}>
          <Text>No hay obras disponibles</Text>
        </View>
      }
    />
  );
};
```

---

### 9. Manejo de Errores Global

```javascript
// src/utils/errorHandler.js
export const handleApiError = (error) => {
  if (error.response) {
    // El servidor respondió con un código de error
    switch (error.response.status) {
      case 400:
        return 'Solicitud incorrecta. Verifica los datos enviados.';
      case 404:
        return 'No se encontró el recurso solicitado.';
      case 500:
        return 'Error del servidor. Intenta más tarde.';
      default:
        return error.response.data?.error || 'Error desconocido';
    }
  } else if (error.request) {
    // La petición se hizo pero no hubo respuesta
    return 'No se pudo conectar al servidor. Verifica tu conexión.';
  } else {
    // Algo más causó el error
    return error.message || 'Error desconocido';
  }
};

// Uso
try {
  const response = await api.get('/mantenimientos');
} catch (error) {
  const mensaje = handleApiError(error);
  Alert.alert('Error', mensaje);
}
```

---

### 10. Prueba de Conexión

```javascript
// src/utils/testConnection.js
import api from '../services/api';

export const probarConexion = async () => {
  try {
    console.log('🧪 Probando conexión...');
    
    // Health check (sin /api)
    const baseUrl = api.defaults.baseURL.replace('/api', '');
    const healthResponse = await axios.get(`${baseUrl}/health`);
    console.log('✅ Health check:', healthResponse.data);
    
    // Obtener obras
    const obrasResponse = await api.get('/mantenimientos?limit=1');
    console.log('✅ Obras obtenidas:', obrasResponse.data);
    
    return { success: true };
  } catch (error) {
    console.error('❌ Error:', error.message);
    return { success: false, error: error.message };
  }
};

// Usar en pantalla de inicio
useEffect(() => {
  probarConexion();
}, []);
```

---

## 🎯 Mejores Prácticas

1. **Manejo de Errores:** Siempre maneja errores de red y del servidor
2. **Loading States:** Muestra indicadores de carga
3. **Caché Local:** Considera usar AsyncStorage para datos offline
4. **Debounce:** Usa debounce para búsquedas en tiempo real
5. **Paginación:** Implementa paginación para listas grandes
6. **Refresh:** Permite pull-to-refresh en listas

---

**Última actualización:** Enero 2024





