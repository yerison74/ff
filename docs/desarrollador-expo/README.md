# 📱 Documentación para Desarrollador - App Móvil con Expo Go

Bienvenido! Esta carpeta contiene toda la información necesaria para conectar tu aplicación móvil desarrollada con **Expo Go** al backend de MantenimientoApp.

## 📂 Contenido de esta Carpeta

1. **[GUIA_CONEXION.md](./GUIA_CONEXION.md)** - Guía paso a paso para configurar la conexión
2. **[API_DOCUMENTACION.md](./API_DOCUMENTACION.md)** - Documentación completa de todos los endpoints
3. **[EJEMPLOS_CODIGO.md](./EJEMPLOS_CODIGO.md)** - Ejemplos de código listos para usar
4. **[CONFIGURACION.md](./CONFIGURACION.md)** - Configuraciones para desarrollo y producción

## 🚀 Inicio Rápido

### Paso 1: Obtener la URL del Backend

El backend puede estar en dos ubicaciones:

#### Opción A: Backend en Vercel (Producción)
```
https://tu-backend.vercel.app/api
```

#### Opción B: Backend Local (Desarrollo)
```
http://[IP_SERVIDOR]:3001/api
```
Ejemplo: `http://192.168.1.100:3001/api`

### Paso 2: Configurar tu App

Copia el archivo de ejemplo y configura la URL:

```javascript
// src/services/api.js
import axios from 'axios';

// Para Vercel (Producción)
const API_BASE_URL = 'https://tu-backend.vercel.app/api';

// O para desarrollo local
// const API_BASE_URL = 'http://192.168.1.100:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
```

### Paso 3: Probar la Conexión

```javascript
// Prueba rápida
const response = await api.get('/mantenimientos?limit=1');
console.log('✅ Conectado:', response.data);
```

## 📖 Siguientes Pasos

1. **Lee la [Guía de Conexión](./GUIA_CONEXION.md)** para configuración detallada
2. **Revisa la [Documentación de API](./API_DOCUMENTACION.md)** para ver todos los endpoints disponibles
3. **Consulta los [Ejemplos de Código](./EJEMPLOS_CODIGO.md)** para implementaciones específicas

## ❓ ¿Necesitas Ayuda?

- Revisa la sección de "Solución de Problemas" en [GUIA_CONEXION.md](./GUIA_CONEXION.md)
- Verifica que el backend esté accesible usando el health check
- Contacta al administrador del backend si persisten los problemas

---

**Última actualización:** Enero 2024





