# ⚙️ Configuración

Guía de configuración para diferentes entornos y casos de uso.

## 🔧 Configuración por Entorno

### Desarrollo Local

```javascript
// src/config/api.js
const API_CONFIG = {
  baseURL: 'http://192.168.1.100:3001/api', // IP local del servidor
  timeout: 10000, // 10 segundos
  useHTTPS: false,
};
```

### Producción (Vercel)

```javascript
// src/config/api.js
const API_CONFIG = {
  baseURL: 'https://mantenimientos-api.vercel.app/api',
  timeout: 30000, // 30 segundos (Vercel puede tener cold starts)
  useHTTPS: true,
};
```

---

## 📱 Configuración con Variables de Entorno

### Opción 1: Expo Constants

**1. Instalar:**
```bash
npm install expo-constants
```

**2. Configurar `app.json`:**
```json
{
  "expo": {
    "extra": {
      "apiUrl": "https://mantenimientos-api.vercel.app/api",
      "environment": "production"
    }
  }
}
```

**3. Usar en código:**
```javascript
// src/config/api.js
import Constants from 'expo-constants';

const getApiConfig = () => {
  const apiUrl = Constants.expoConfig?.extra?.apiUrl;
  const environment = Constants.expoConfig?.extra?.environment || 'development';
  
  return {
    baseURL: apiUrl || 'http://192.168.1.100:3001/api',
    timeout: environment === 'production' ? 30000 : 10000,
    environment,
  };
};

export const API_CONFIG = getApiConfig();
```

---

### Opción 2: Archivo .env (con expo-env)

**1. Instalar:**
```bash
npm install react-native-dotenv
```

**2. Crear `.env`:**
```env
API_URL=https://mantenimientos-api.vercel.app/api
ENVIRONMENT=production
```

**3. Configurar `babel.config.js`:**
```javascript
module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      ['module:react-native-dotenv', {
        moduleName: '@env',
        path: '.env',
      }],
    ],
  };
};
```

**4. Usar:**
```javascript
// src/config/api.js
import { API_URL, ENVIRONMENT } from '@env';

export const API_CONFIG = {
  baseURL: API_URL,
  timeout: ENVIRONMENT === 'production' ? 30000 : 10000,
  environment: ENVIRONMENT,
};
```

---

## 🔄 Configuración Dinámica

### Detectar Entorno Automáticamente

```javascript
// src/config/api.js
import { Platform } from 'react-native';

const getApiBaseUrl = () => {
  // Si hay una variable de entorno, usarla
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  
  // Si estamos en desarrollo y es Android, usar IP local
  if (__DEV__ && Platform.OS === 'android') {
    return 'http://192.168.1.100:3001/api'; // Cambiar por tu IP
  }
  
  // Por defecto, usar Vercel
  return 'https://mantenimientos-api.vercel.app/api';
};

export const API_CONFIG = {
  baseURL: getApiBaseUrl(),
  timeout: 15000,
};
```

---

## 🎯 Configuración Completa Recomendada

```javascript
// src/services/api.js
import axios from 'axios';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Configuración por defecto
const DEFAULT_CONFIG = {
  // Vercel (Producción)
  vercel: {
    baseURL: 'https://mantenimientos-api.vercel.app/api',
    timeout: 30000,
  },
  // Local (Desarrollo)
  local: {
    baseURL: 'http://192.168.1.100:3001/api', // Cambiar IP
    timeout: 10000,
  },
};

// Obtener configuración
const getConfig = () => {
  // Prioridad 1: Variable de entorno
  if (Constants.expoConfig?.extra?.apiUrl) {
    return {
      baseURL: Constants.expoConfig.extra.apiUrl,
      timeout: 30000,
    };
  }
  
  // Prioridad 2: Variable de entorno de Expo
  if (process.env.EXPO_PUBLIC_API_URL) {
    return {
      baseURL: process.env.EXPO_PUBLIC_API_URL,
      timeout: 30000,
    };
  }
  
  // Prioridad 3: Detectar entorno
  const isProduction = !__DEV__;
  if (isProduction) {
    return DEFAULT_CONFIG.vercel;
  }
  
  // Desarrollo: usar local
  return DEFAULT_CONFIG.local;
};

const config = getConfig();

// Crear instancia de axios
const api = axios.create({
  baseURL: config.baseURL,
  timeout: config.timeout,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Logging en desarrollo
if (__DEV__) {
  console.log('🔗 API Base URL:', config.baseURL);
  console.log('⏱️  Timeout:', config.timeout);
  
  api.interceptors.request.use((config) => {
    console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  });
  
  api.interceptors.response.use(
    (response) => {
      console.log(`✅ ${response.status} ${response.config.url}`);
      return response;
    },
    (error) => {
      console.error(`❌ ${error.response?.status || 'NETWORK'} ${error.config?.url}`);
      return Promise.reject(error);
    }
  );
}

export default api;
```

---

## 🔐 Configuración de Seguridad

### Para Desarrollo Local (Android)

Agregar en `app.json` para permitir HTTP:

```json
{
  "expo": {
    "android": {
      "usesCleartextTraffic": true
    }
  }
}
```

**⚠️ Importante:** Solo para desarrollo. En producción siempre usa HTTPS.

---

## 📊 Configuración de Timeouts

### Recomendaciones por Entorno

| Entorno | Timeout Recomendado | Razón |
|---------|---------------------|-------|
| Local | 10 segundos | Red local rápida |
| Vercel (Producción) | 30 segundos | Cold starts pueden tardar |
| Vercel (Desarrollo) | 15 segundos | Compromiso entre velocidad y estabilidad |

---

## 🔄 Configuración de Reintentos

```javascript
// src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://mantenimientos-api.vercel.app/api',
  timeout: 30000,
});

// Interceptor para reintentos automáticos
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    
    // Solo reintentar en errores de red o timeout
    if (
      (!error.response || error.response.status >= 500) &&
      !config._retry &&
      config._retryCount < 3
    ) {
      config._retry = true;
      config._retryCount = (config._retryCount || 0) + 1;
      
      // Esperar antes de reintentar (exponential backoff)
      const delay = Math.pow(2, config._retryCount) * 1000;
      await new Promise(resolve => setTimeout(resolve, delay));
      
      return api(config);
    }
    
    return Promise.reject(error);
  }
);
```

---

## 📝 Checklist de Configuración

Antes de empezar a desarrollar:

- [ ] URL del backend configurada correctamente
- [ ] Timeout apropiado para el entorno
- [ ] Variables de entorno configuradas (si aplica)
- [ ] Logging habilitado para debugging
- [ ] Manejo de errores implementado
- [ ] Health check funcionando
- [ ] Firewall configurado (si es local)
- [ ] `usesCleartextTraffic` configurado (solo desarrollo Android)

---

**Última actualización:** Enero 2024





