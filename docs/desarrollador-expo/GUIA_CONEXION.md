# 🔌 Guía de Conexión - Backend con Expo Go

Esta guía te ayudará a conectar tu aplicación móvil desarrollada con **Expo Go** al backend de MantenimientoApp.

## 📋 Escenarios de Conexión

El backend puede estar en dos ubicaciones diferentes:

1. **🌐 Vercel (Producción)** - URL pública HTTPS
2. **💻 Servidor Local (Desarrollo)** - IP local HTTP

---

## 🌐 Opción 1: Backend en Vercel (Producción)

### Ventajas
- ✅ URL pública, accesible desde cualquier lugar
- ✅ HTTPS seguro
- ✅ No requiere estar en la misma red
- ✅ Más estable para producción

### Configuración

#### Paso 1: Obtener la URL de Vercel

El administrador del backend te proporcionará la URL, por ejemplo:
```
https://mantenimientos-api.vercel.app
```

#### Paso 2: Configurar en tu App

```javascript
// src/services/api.js
import axios from 'axios';

// URL base del backend en Vercel
const API_BASE_URL = 'https://mantenimientos-api.vercel.app/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000, // 15 segundos (Vercel puede tardar un poco más en cold start)
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
```

#### Paso 3: Verificar Conexión

```bash
# Desde tu navegador o Postman
curl https://mantenimientos-api.vercel.app/health
```

**Respuesta esperada:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:00:00.000Z",
  "uptime": 123.45
}
```

#### Paso 4: Probar desde tu App

```javascript
import api from './services/api';

const probarConexion = async () => {
  try {
    const response = await api.get('/mantenimientos?limit=1');
    console.log('✅ Conexión exitosa:', response.data);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
};
```

---

## 💻 Opción 2: Backend Local (Desarrollo)

### Ventajas
- ✅ Desarrollo más rápido
- ✅ Debugging más fácil
- ✅ No consume recursos de Vercel

### Requisitos
- ✅ Backend ejecutándose localmente
- ✅ Dispositivo móvil y servidor en la misma red WiFi
- ✅ IP local del servidor

### Configuración

#### Paso 1: Obtener la IP del Servidor

**En Windows:**
```powershell
ipconfig
# Busca "IPv4 Address" (ejemplo: 192.168.1.100)
```

**En Mac/Linux:**
```bash
ifconfig
# O
ip addr show
```

**Ejemplo de IP local:** `192.168.1.100`

#### Paso 2: Verificar que el Backend Esté Accesible

Desde tu computadora:
```bash
curl http://192.168.1.100:3001/health
```

O abre en navegador:
```
http://192.168.1.100:3001/health
```

**Desde tu dispositivo móvil:**
1. Conéctate a la misma red WiFi que el servidor
2. Abre el navegador en tu teléfono
3. Ve a: `http://192.168.1.100:3001/health`
4. Deberías ver la respuesta JSON

#### Paso 3: Configurar en tu App

```javascript
// src/services/api.js
import axios from 'axios';
import { Platform } from 'react-native';

// ⚠️ IMPORTANTE: Reemplaza esta IP con la IP del servidor
const SERVER_IP = '192.168.1.100'; // ← CAMBIA ESTA IP
const SERVER_PORT = 3001;

const getApiBaseUrl = () => {
  const baseUrl = `http://${SERVER_IP}:${SERVER_PORT}/api`;
  
  // Log para debugging
  console.log(`🔗 Conectando a: ${baseUrl}`);
  console.log(`📱 Plataforma: ${Platform.OS}`);
  
  return baseUrl;
};

const API_BASE_URL = getApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 segundos
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
```

#### Paso 4: Configurar Firewall (Si es necesario)

**En Windows:**
1. Abre "Firewall de Windows Defender"
2. "Configuración avanzada"
3. "Reglas de entrada"
4. "Nueva regla"
5. Puerto → TCP → 3001 → Permitir conexión

**En Mac:**
```bash
# Permitir conexiones en el puerto 3001
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --add /usr/local/bin/node
```

---

## 🔄 Configuración Dinámica (Recomendado)

Para manejar ambos casos (Vercel y local), puedes usar variables de entorno:

### Opción A: Variables de Entorno con Expo

**1. Instalar expo-constants:**
```bash
npm install expo-constants
```

**2. Crear archivo `.env`:**
```env
EXPO_PUBLIC_API_URL=https://mantenimientos-api.vercel.app/api
# O para desarrollo local:
# EXPO_PUBLIC_API_URL=http://192.168.1.100:3001/api
```

**3. Configurar en `app.json`:**
```json
{
  "expo": {
    "extra": {
      "apiUrl": "https://mantenimientos-api.vercel.app/api"
    }
  }
}
```

**4. Usar en tu código:**
```javascript
// src/services/api.js
import Constants from 'expo-constants';

const API_BASE_URL = Constants.expoConfig?.extra?.apiUrl || 
                     process.env.EXPO_PUBLIC_API_URL || 
                     'https://mantenimientos-api.vercel.app/api'; // Fallback

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

console.log('🔗 API Base URL:', API_BASE_URL);

export default api;
```

### Opción B: Configuración Manual Simple

```javascript
// src/config/api.js
const API_CONFIG = {
  // Cambia esto según tu entorno
  USE_VERCEL: true, // true para Vercel, false para local
  
  // URL de Vercel
  VERCEL_URL: 'https://mantenimientos-api.vercel.app/api',
  
  // IP local (solo si USE_VERCEL = false)
  LOCAL_IP: '192.168.1.100',
  LOCAL_PORT: 3001,
};

const getApiBaseUrl = () => {
  if (API_CONFIG.USE_VERCEL) {
    return API_CONFIG.VERCEL_URL;
  }
  return `http://${API_CONFIG.LOCAL_IP}:${API_CONFIG.LOCAL_PORT}/api`;
};

export const API_BASE_URL = getApiBaseUrl();
```

---

## 🧪 Probar la Conexión

### Función de Prueba

```javascript
// src/utils/testConnection.js
import api from '../services/api';

export const probarConexion = async () => {
  try {
    console.log('🧪 Probando conexión al backend...');
    
    // Health check
    const health = await api.get('/health');
    console.log('✅ Health check:', health.data);
    
    // Obtener obras
    const obras = await api.get('/mantenimientos?limit=1');
    console.log('✅ Obras obtenidas:', obras.data);
    
    return { success: true, data: obras.data };
  } catch (error) {
    console.error('❌ Error de conexión:', error.message);
    
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else if (error.request) {
      console.error('No se recibió respuesta del servidor');
      console.error('Verifica que:');
      console.error('  1. El backend esté ejecutándose');
      console.error('  2. La URL sea correcta');
      console.error('  3. Estés en la misma red (si es local)');
    }
    
    return { success: false, error: error.message };
  }
};
```

### Usar en tu App

```javascript
import { probarConexion } from './utils/testConnection';

// En un componente o función
useEffect(() => {
  probarConexion();
}, []);
```

---

## 🐛 Solución de Problemas

### ❌ Error: "Network Error" o "ECONNREFUSED"

**Para Vercel:**
- ✅ Verifica que la URL sea correcta (incluye `https://`)
- ✅ Verifica que no haya errores de CORS
- ✅ Revisa los logs de Vercel

**Para Local:**
- ✅ Verifica que el backend esté corriendo: `http://[IP]:3001/health`
- ✅ Verifica la IP (no uses `localhost`)
- ✅ Verifica que estés en la misma red WiFi
- ✅ Verifica el firewall

### ❌ Error: "CORS Error"

**Solución:**
- El backend ya está configurado para permitir todas las solicitudes en desarrollo
- Si estás en producción (Vercel), el administrador debe configurar CORS
- Contacta al administrador si persiste el error

### ❌ Error: "Timeout"

**Soluciones:**
1. Aumenta el timeout:
   ```javascript
   timeout: 30000, // 30 segundos
   ```

2. Para Vercel: Los cold starts pueden tardar más, considera aumentar el timeout

3. Verifica la velocidad de la red

### ❌ La app no se conecta pero el navegador sí

**Causa:** Problema con la configuración de la red en Expo Go.

**Soluciones:**
1. Reinicia Expo Go
2. Reinicia el servidor de Expo: `npx expo start --clear`
3. Verifica que uses HTTP (no HTTPS) para desarrollo local
4. Asegúrate de que el dispositivo y servidor estén en la misma red

### ❌ "ERR_CLEARTEXT_NOT_PERMITTED" (Android)

**Causa:** Android bloquea HTTP en producción.

**Solución:** Para desarrollo local, agrega en `app.json`:

```json
{
  "expo": {
    "android": {
      "usesCleartextTraffic": true
    }
  }
}
```

**Nota:** Esto solo es necesario para desarrollo local. En producción con Vercel (HTTPS) no es necesario.

---

## 📝 Checklist de Verificación

Antes de reportar problemas, verifica:

### Para Vercel:
- [ ] URL es correcta (incluye `https://`)
- [ ] Backend responde en `/health`
- [ ] No hay errores en los logs de Vercel
- [ ] CORS está configurado correctamente

### Para Local:
- [ ] Backend está ejecutándose (`/health` responde)
- [ ] IP del servidor es correcta
- [ ] Puerto 3001 está abierto
- [ ] Dispositivo y servidor en la misma red WiFi
- [ ] URL en el código usa la IP (no `localhost`)
- [ ] Firewall permite conexiones en puerto 3001
- [ ] Expo Go está actualizado

---

## 🔐 Seguridad

### Desarrollo Local
- ⚠️ Usa HTTP solo para desarrollo
- ⚠️ No expongas datos sensibles

### Producción (Vercel)
- ✅ Siempre usa HTTPS
- ✅ Implementa autenticación si es necesario
- ✅ Valida y sanitiza todas las entradas

---

## 📞 Contacto

Si tienes problemas de conexión:

1. **Verifica el checklist** arriba
2. **Revisa los logs** del backend y de tu app
3. **Contacta al administrador** del backend con:
   - Tu entorno (Vercel o local)
   - La URL/IP que estás usando
   - El error exacto que recibes
   - Los logs de la aplicación

---

**Última actualización:** Enero 2024





