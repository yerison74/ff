# 📚 Documentación de la API

Documentación completa de todos los endpoints disponibles en el backend de MantenimientoApp.

## 🔗 URL Base

- **Vercel (Producción):** `https://tu-backend.vercel.app/api`
- **Local (Desarrollo):** `http://[IP_SERVIDOR]:3001/api`

## 📋 Estructura de Respuestas

### Respuesta Exitosa
```json
{
  "success": true,
  "data": { ... },
  "count": 100  // Solo en listas
}
```

### Respuesta de Error
```json
{
  "success": false,
  "error": "Mensaje de error"
}
```

---

## 🏗️ Endpoints de Mantenimientos

### GET /mantenimientos
Obtiene la lista de obras con filtros opcionales.

**Query Parameters:**
- `limit` (number, opcional): Número de resultados (1-100, default: 50)
- `offset` (number, opcional): Número de resultados a saltar (default: 0)
- `search` (string, opcional): Búsqueda por código o nombre
- `estado` (string, opcional): Filtrar por estado (Pendiente, En Progreso, Completado)
- `responsable` (string, opcional): Filtrar por responsable

**Ejemplo:**
```javascript
// Obtener primeras 10 obras
const response = await api.get('/mantenimientos', {
  params: { limit: 10, offset: 0 }
});

// Buscar obras
const response = await api.get('/mantenimientos', {
  params: { search: 'edificio', estado: 'En Progreso' }
});
```

**Respuesta:**
```json
{
  "success": true,
  "data": [
    {
      "id": "OB-0001",
      "codigo": "OB-0001",
      "nombre": "Mantenimiento Edificio Principal",
      "estado": "En Progreso",
      "responsable": "Juan Pérez",
      "descripcion": "Mantenimiento general...",
      "fecha_inicio": "2024-01-15",
      "fecha_fin_estimada": "2024-03-15",
      "provincia": "Santo Domingo",
      "municipio": "Distrito Nacional",
      "nivel": "Primario",
      "no_aula": 5,
      "latitud": "18.4861",
      "longitud": "-69.9312",
      "distrito_minerd_sigede": "01-01",
      "fecha_inauguracion": "2024-03-20",
      "observacion_legal": null,
      "observacion_financiero": null,
      "created_at": "2024-01-15T10:00:00.000Z",
      "updated_at": "2024-01-15T10:00:00.000Z"
    }
  ],
  "count": 100
}
```

---

### GET /mantenimientos/:id
Obtiene una obra específica por su ID.

**Parámetros:**
- `id` (string): ID de la obra (ej: "OB-0001")

**Ejemplo:**
```javascript
const response = await api.get('/mantenimientos/OB-0001');
```

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "id": "OB-0001",
    "codigo": "OB-0001",
    "nombre": "Mantenimiento Edificio Principal",
    ...
  }
}
```

---

### GET /mantenimientos/codigo/:codigo
Obtiene una obra específica por su código.

**Parámetros:**
- `codigo` (string): Código de la obra

**Ejemplo:**
```javascript
const response = await api.get('/mantenimientos/codigo/OB-0001');
```

---

### GET /mantenimientos/search
Busca obras por texto (código o nombre).

**Query Parameters:**
- `q` (string, requerido): Texto a buscar

**Ejemplo:**
```javascript
const response = await api.get('/mantenimientos/search', {
  params: { q: 'edificio' }
});
```

---

### GET /mantenimientos/:id/historial
Obtiene el historial de cambios de estado de una obra.

**Parámetros:**
- `id` (string): ID de la obra

**Ejemplo:**
```javascript
const response = await api.get('/mantenimientos/OB-0001/historial');
```

**Respuesta:**
```json
{
  "success": true,
  "data": [
    {
      "estado_anterior": "Pendiente",
      "estado_nuevo": "En Progreso",
      "fecha_cambio": "2024-01-15T10:00:00.000Z",
      "usuario": "admin"
    }
  ]
}
```

---

### POST /mantenimientos
Crea una nueva obra.

**Body:**
```json
{
  "codigo": "OB-0001",
  "nombre": "Nueva Obra",
  "estado": "Pendiente",
  "responsable": "Juan Pérez",
  "descripcion": "Descripción...",
  "fecha_inicio": "2024-01-15",
  "fecha_fin_estimada": "2024-03-15",
  "provincia": "Santo Domingo",
  "municipio": "Distrito Nacional",
  "nivel": "Primario",
  "no_aula": 5,
  "latitud": "18.4861",
  "longitud": "-69.9312"
}
```

**Ejemplo:**
```javascript
const response = await api.post('/mantenimientos', {
  codigo: 'OB-0001',
  nombre: 'Nueva Obra',
  estado: 'Pendiente',
  // ... otros campos
});
```

---

### PUT /mantenimientos/:id
Actualiza una obra existente.

**Parámetros:**
- `id` (string): ID de la obra

**Body:** Mismos campos que POST (todos opcionales)

**Ejemplo:**
```javascript
const response = await api.put('/mantenimientos/OB-0001', {
  estado: 'Completado',
  fecha_fin_estimada: '2024-03-20'
});
```

---

### PUT /mantenimientos/:id/estado
Cambia el estado de una obra.

**Parámetros:**
- `id` (string): ID de la obra

**Body:**
```json
{
  "estado": "En Progreso"
}
```

**Ejemplo:**
```javascript
const response = await api.put('/mantenimientos/OB-0001/estado', {
  estado: 'En Progreso'
});
```

---

### DELETE /mantenimientos/:id
Elimina una obra.

**Parámetros:**
- `id` (string): ID de la obra

**Ejemplo:**
```javascript
const response = await api.delete('/mantenimientos/OB-0001');
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Obra eliminada correctamente"
}
```

---

## 📊 Endpoints de Estadísticas

### GET /stats/dashboard
Obtiene el resumen del dashboard con estadísticas generales.

**Ejemplo:**
```javascript
const response = await api.get('/stats/dashboard');
```

**Respuesta:**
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
    "proximas_inaugurar": 10,
    "por_provincia": {
      "Santo Domingo": 40,
      "Santiago": 30,
      "La Vega": 30
    }
  }
}
```

---

### GET /stats/proximas-inaugurar
Obtiene las obras próximas a inaugurar.

**Ejemplo:**
```javascript
const response = await api.get('/stats/proximas-inaugurar');
```

**Respuesta:**
```json
{
  "success": true,
  "data": [
    {
      "id": "OB-0001",
      "nombre": "Obra 1",
      "fecha_inauguracion": "2024-02-15",
      "dias_restantes": 15
    }
  ]
}
```

---

### GET /stats
Obtiene estadísticas generales.

**Ejemplo:**
```javascript
const response = await api.get('/stats');
```

---

### GET /stats/periodo
Obtiene estadísticas por período.

**Query Parameters:**
- `inicio` (string, formato: YYYY-MM-DD)
- `fin` (string, formato: YYYY-MM-DD)

**Ejemplo:**
```javascript
const response = await api.get('/stats/periodo', {
  params: {
    inicio: '2024-01-01',
    fin: '2024-12-31'
  }
});
```

---

### GET /stats/responsables
Obtiene obras agrupadas por responsable.

**Ejemplo:**
```javascript
const response = await api.get('/stats/responsables');
```

---

## 📤 Endpoints de Upload

### GET /upload/template
Descarga la plantilla XML.

**Ejemplo:**
```javascript
const response = await api.get('/upload/template', {
  responseType: 'blob'
});

// Guardar archivo
const url = window.URL.createObjectURL(new Blob([response.data]));
const link = document.createElement('a');
link.href = url;
link.setAttribute('download', 'plantilla.xml');
document.body.appendChild(link);
link.click();
```

---

### GET /upload/template-excel
Descarga la plantilla Excel.

**Ejemplo:**
```javascript
const response = await api.get('/upload/template-excel', {
  responseType: 'blob'
});
```

---

### GET /upload/export
Exporta obras con filtros aplicados.

**Query Parameters:** Mismos que GET /mantenimientos

**Ejemplo:**
```javascript
const response = await api.get('/upload/export', {
  params: { estado: 'En Progreso' },
  responseType: 'blob'
});
```

---

### GET /upload/history
Obtiene el historial de uploads.

**Ejemplo:**
```javascript
const response = await api.get('/upload/history');
```

---

## 🏥 Health Check

### GET /health
Verifica el estado del servidor.

**Nota:** Este endpoint NO requiere `/api` en la URL.

**URL Completa:**
- Vercel: `https://tu-backend.vercel.app/health`
- Local: `http://[IP_SERVIDOR]:3001/health`

**Ejemplo:**
```javascript
// Nota: Usa la URL base sin /api
const response = await axios.get('https://tu-backend.vercel.app/health');
```

**Respuesta:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:00:00.000Z",
  "uptime": 123.45
}
```

---

## 🔐 Autenticación

Actualmente, la API no requiere autenticación. Si en el futuro se implementa:

```javascript
// Ejemplo futuro con tokens
api.interceptors.request.use((config) => {
  const token = await AsyncStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

---

## ⚠️ Códigos de Estado HTTP

- `200` - Éxito
- `201` - Creado exitosamente
- `400` - Solicitud incorrecta
- `404` - No encontrado
- `413` - Archivo demasiado grande
- `500` - Error del servidor

---

## 📝 Notas Importantes

1. **Límites:**
   - `limit` máximo: 100 resultados por petición
   - Tamaño máximo de archivo: 10MB

2. **Rate Limiting:**
   - 100 requests por IP cada 15 minutos

3. **Timeouts:**
   - Recomendado: 10-15 segundos para desarrollo local
   - Recomendado: 15-30 segundos para Vercel (cold starts)

4. **Formato de Fechas:**
   - Entrada: `YYYY-MM-DD` (ej: "2024-01-15")
   - Salida: ISO 8601 (ej: "2024-01-15T10:00:00.000Z")

---

**Última actualización:** Enero 2024





