# 📱 Guía para Desarrolladores - Conexión con Expo Go

Esta guía te ayudará a conectar tu aplicación móvil desarrollada con **Expo Go** al backend de MantenimientoApp.

## 📋 Requisitos Previos

- ✅ Expo Go instalado en tu dispositivo móvil
- ✅ Backend ejecutándose en el servidor
- ✅ Tu dispositivo y el servidor en la misma red WiFi (para conexión local)
- ✅ Conocimiento de la IP del servidor donde corre el backend

---

## 🔍 Paso 1: Obtener la IP del Servidor

El desarrollador del backend debe proporcionarte la **IP local** del servidor donde corre el backend.

### Si eres el administrador del servidor:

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

---

## 🔧 Paso 2: Verificar que el Backend Esté Accesible

Antes de configurar la app, verifica que el backend responda:

### Desde tu computadora (si estás en la misma red):
```bash
# Reemplaza 192.168.1.100 con la IP del servidor
curl http://192.168.1.100:3001/health
```

O abre en tu navegador:
```
http://192.168.1.100:3001/health
```

**Respuesta esperada:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:00:00.000Z",
  "uptime": 123.45
}
```

### Desde tu dispositivo móvil:
1. Conéctate a la misma red WiFi que el servidor
2. Abre el navegador en tu teléfono
3. Ve a: `http://192.168.1.100:3001/health`
4. Deberías ver la respuesta JSON

---

## 📱 Paso 3: Configurar la App Móvil

### Opción A: Configuración Manual (Recomendado)

Edita el archivo de configuración de la API en tu proyecto:

**Archivo:** `src/services/api.js` (o donde tengas tu configuración de API)

```javascript
import axios from 'axios';
import { Platform } from 'react-native';

// ⚠️ IMPORTANTE: Reemplaza esta IP con la IP del servidor
const SERVER_IP = '192.168.1.100'; // ← CAMBIA ESTA IP

const getApiBaseUrl = () => {
  // Si está en web (Expo Web)
  if (Platform.OS === 'web') {
    return `http://${SERVER_IP}:3001/api`;
  }
  
  // Si está en Android (Expo Go o dispositivo físico)
  if (Platform.OS === 'android') {
    return `http://${SERVER_IP}:3001/api`;
  }
  
  // iOS
  if (Platform.OS === 'ios') {
    return `http://${SERVER_IP}:3001/api`;
  }
  
  // Por defecto
  return `http://${SERVER_IP}:3001/api`;
};

const API_BASE_URL = getApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 segundos
  headers: {
    'Content-Type': 'application/json',
  },
});

// Log para debugging
console.log('🔗 API Base URL:', API_BASE_URL);

export default api;
```

### Opción B: Usar Variables de Entorno (Mejor Práctica)

Crea un archivo `.env` en la raíz de tu proyecto:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.100:3001/api
```

Luego en tu código:

```javascript
import Constants from 'expo-constants';

const API_BASE_URL = Constants.expoConfig?.extra?.apiUrl || 
                     process.env.EXPO_PUBLIC_API_URL || 
                     'http://192.168.1.100:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});
```

**Nota:** Para usar variables de entorno con Expo, necesitas `expo-constants` y configurar `app.json`:

```json
{
  "expo": {
    "extra": {
      "apiUrl": "http://192.168.1.100:3001/api"
    }
  }
}
```

---

## 🚀 Paso 4: Probar la Conexión

### 1. Inicia tu app con Expo:

```bash
cd tu-proyecto
npx expo start
```

### 2. Escanea el QR con Expo Go

### 3. Verifica en la consola:

Deberías ver en los logs:
```
🔗 API Base URL: http://192.168.1.100:3001/api
```

### 4. Haz una petición de prueba:

```javascript
// En algún componente o función de prueba
import api from './services/api';

const probarConexion = async () => {
  try {
    const response = await api.get('/mantenimientos');
    console.log('✅ Conexión exitosa:', response.data);
  } catch (error) {
    console.error('❌ Error de conexión:', error.message);
  }
};
```

---

## 🔌 Endpoints Disponibles

El backend expone los siguientes endpoints:

### Base URL: `http://[IP_SERVIDOR]:3001/api`

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/mantenimientos` | GET | Obtener lista de obras |
| `/mantenimientos/:id` | GET | Obtener obra por ID |
| `/mantenimientos/codigo/:codigo` | GET | Obtener obra por código |
| `/stats/dashboard` | GET | Estadísticas del dashboard |
| `/stats/proximas-inaugurar` | GET | Obras próximas a inaugurar |
| `/health` | GET | Health check (sin `/api`) |

### Ejemplo de Uso:

```javascript
// Obtener todas las obras
const obras = await api.get('/mantenimientos');

// Obtener obra por ID
const obra = await api.get('/mantenimientos/OB-0001');

// Obtener estadísticas
const stats = await api.get('/stats/dashboard');
```

---

## 🐛 Solución de Problemas

### ❌ Error: "Network Error" o "ECONNREFUSED"

**Causas posibles:**
1. Backend no está ejecutándose
2. IP incorrecta
3. Puerto incorrecto (debe ser 3001)
4. Firewall bloqueando la conexión

**Soluciones:**
1. Verifica que el backend esté corriendo:
   ```bash
   # Pregunta al administrador o verifica:
   curl http://[IP_SERVIDOR]:3001/health
   ```

2. Verifica la IP:
   - Asegúrate de usar la IP local (192.168.x.x o 10.x.x.x)
   - No uses `localhost` o `127.0.0.1` desde el dispositivo móvil

3. Verifica el puerto:
   - El backend corre en el puerto **3001** por defecto
   - Confirma con el administrador si usa otro puerto

4. Firewall:
   - El administrador debe permitir conexiones en el puerto 3001
   - En Windows: Firewall de Windows → Permitir aplicación

### ❌ Error: "CORS Error"

**Causa:** El backend no permite solicitudes desde tu origen.

**Solución:** El backend ya está configurado para permitir todas las solicitudes en desarrollo. Si persiste el error, contacta al administrador del backend.

### ❌ Error: "Timeout"

**Causa:** La conexión tarda demasiado.

**Soluciones:**
1. Aumenta el timeout en axios:
   ```javascript
   const api = axios.create({
     baseURL: API_BASE_URL,
     timeout: 30000, // 30 segundos
   });
   ```

2. Verifica la velocidad de la red WiFi
3. Verifica que el servidor no esté sobrecargado

### ❌ La app no se conecta pero el navegador sí

**Causa:** Problema con la configuración de la red en Expo Go.

**Soluciones:**
1. Reinicia Expo Go
2. Reinicia el servidor de Expo: `npx expo start --clear`
3. Verifica que uses HTTP (no HTTPS) para desarrollo local
4. Asegúrate de que el dispositivo y servidor estén en la misma red

---

## 📝 Checklist de Verificación

Antes de reportar problemas, verifica:

- [ ] Backend está ejecutándose (`/health` responde)
- [ ] IP del servidor es correcta
- [ ] Puerto 3001 está abierto
- [ ] Dispositivo y servidor en la misma red WiFi
- [ ] URL en el código usa la IP (no `localhost`)
- [ ] Firewall permite conexiones en puerto 3001
- [ ] Expo Go está actualizado
- [ ] Logs de la app muestran la URL correcta

---

## 🔐 Seguridad (Para Producción)

⚠️ **Importante:** Esta configuración es solo para **desarrollo local**.

Para producción, deberás:
- Usar HTTPS en lugar de HTTP
- Configurar autenticación (tokens, API keys)
- Usar un dominio real en lugar de IP
- Configurar CORS apropiadamente

---

## 📞 Contacto

Si tienes problemas de conexión:

1. **Verifica el checklist** arriba
2. **Revisa los logs** del backend y de tu app
3. **Contacta al administrador** del backend con:
   - Tu IP local
   - El error exacto que recibes
   - Los logs de la aplicación

---

## 📚 Recursos Adicionales

- [Documentación de Expo](https://docs.expo.dev/)
- [Documentación de Axios](https://axios-http.com/)
- [Guía de Red en React Native](https://reactnative.dev/docs/network)

---

**Última actualización:** Enero 2024





