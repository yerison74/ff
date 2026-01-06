# 🔌 Información del Backend para Desarrolladores

## 📍 Información de Conexión

### URL Base del Backend
```
http://[IP_SERVIDOR]:3001/api
```

**Ejemplo:** `http://192.168.1.100:3001/api`

### Health Check (Sin /api)
```
http://[IP_SERVIDOR]:3001/health
```

---

## 🔑 Endpoints Disponibles

### Mantenimientos

| Endpoint | Método | Descripción | Parámetros |
|----------|--------|-------------|------------|
| `/mantenimientos` | GET | Lista de obras | `limit`, `offset`, `search`, `estado`, `responsable` |
| `/mantenimientos/:id` | GET | Obra por ID | - |
| `/mantenimientos/codigo/:codigo` | GET | Obra por código | - |

### Estadísticas

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/stats/dashboard` | GET | Resumen del dashboard |
| `/stats/proximas-inaugurar` | GET | Obras próximas a inaugurar |

---

## 📋 Estructura de Respuesta

### GET /mantenimientos
```json
{
  "success": true,
  "data": [
    {
      "id": "OB-0001",
      "codigo": "OB-0001",
      "nombre": "Nombre de la obra",
      "estado": "En Progreso",
      "responsable": "Juan Pérez",
      "descripcion": "Descripción...",
      "fecha_inicio": "2024-01-15",
      "fecha_fin_estimada": "2024-03-15",
      "provincia": "Santo Domingo",
      "municipio": "Distrito Nacional",
      "latitud": "18.4861",
      "longitud": "-69.9312",
      "created_at": "2024-01-15T10:00:00.000Z",
      "updated_at": "2024-01-15T10:00:00.000Z"
    }
  ],
  "count": 100
}
```

### GET /stats/dashboard
```json
{
  "success": true,
  "data": {
    "total": 100,
    "por_estado": {
      "Pendiente": 20,
      "En Progreso": 50,
      "Completado": 30
    },
    "proximas_inaugurar": 10
  }
}
```

---

## 🔧 Configuración para Expo Go

### Paso 1: Obtener la IP del Servidor
Pregunta al administrador o usa:
- **Windows:** `ipconfig` → Busca "IPv4 Address"
- **Mac/Linux:** `ifconfig` → Busca "inet"

### Paso 2: Configurar en tu App

```javascript
// src/services/api.js
import axios from 'axios';

const SERVER_IP = '192.168.1.100'; // ← IP del servidor
const API_BASE_URL = `http://${SERVER_IP}:3001/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
```

### Paso 3: Probar Conexión

```javascript
// Prueba rápida
const response = await api.get('/mantenimientos?limit=1');
console.log('✅ Conectado:', response.data);
```

---

## ✅ Verificación Rápida

1. **Backend funcionando:**
   ```bash
   curl http://[IP_SERVIDOR]:3001/health
   ```

2. **Desde navegador móvil:**
   ```
   http://[IP_SERVIDOR]:3001/health
   ```

3. **Desde tu app:**
   ```javascript
   await api.get('/mantenimientos?limit=1');
   ```

---

## 🐛 Problemas Comunes

### ❌ "Network Error"
- ✅ Verifica que el backend esté corriendo
- ✅ Verifica la IP (no uses `localhost`)
- ✅ Verifica que estés en la misma red WiFi

### ❌ "Timeout"
- ✅ Aumenta el timeout a 30000ms
- ✅ Verifica la velocidad de la red

### ❌ "CORS Error"
- ✅ El backend ya permite todas las solicitudes en desarrollo
- ✅ Si persiste, contacta al administrador

---

## 📞 Contacto

Si necesitas ayuda:
1. Verifica la guía completa: `GUIA_DESARROLLADOR_EXPO.md`
2. Revisa el ejemplo: `mobile-app/src/services/api.example.js`
3. Contacta al administrador del backend

---

**Última actualización:** Enero 2024





