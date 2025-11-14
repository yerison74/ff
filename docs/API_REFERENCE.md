# Referencia de la API

## Base URL

```
http://localhost:3001/api
```

## Autenticación

Actualmente no implementada. Se planea agregar JWT en futuras versiones.

## Endpoints

### Mantenimientos

#### GET /mantenimientos

Obtiene todas las obras con filtros opcionales.

**Parámetros de consulta:**
- `search` (string): Búsqueda por nombre, código o responsable
- `estado` (string): Filtrar por estado
- `responsable` (string): Filtrar por responsable
- `limit` (number): Número de resultados por página (1-100)
- `offset` (number): Número de resultados a omitir

**Ejemplo:**
```bash
GET /api/mantenimientos?search=edificio&estado=En Progreso&limit=10&offset=0
```

**Respuesta:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "codigo": "OBR001",
      "nombre": "Mantenimiento Edificio A",
      "estado": "En Progreso",
      "fecha_inicio": "2024-01-15",
      "fecha_fin_estimada": "2024-03-15",
      "responsable": "Juan Pérez",
      "descripcion": "Mantenimiento general del edificio",
      "created_at": "2024-01-15T10:30:00.000Z",
      "updated_at": "2024-01-15T10:30:00.000Z"
    }
  ],
  "count": 1
}
```

#### GET /mantenimientos/search

Busca obras por texto.

**Parámetros:**
- `q` (string, requerido): Texto de búsqueda

**Ejemplo:**
```bash
GET /api/mantenimientos/search?q=edificio
```

#### GET /mantenimientos/:id

Obtiene una obra por ID.

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "codigo": "OBR001",
    "nombre": "Mantenimiento Edificio A",
    "estado": "En Progreso",
    "fecha_inicio": "2024-01-15",
    "fecha_fin_estimada": "2024-03-15",
    "responsable": "Juan Pérez",
    "descripcion": "Mantenimiento general del edificio",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
}
```

#### GET /mantenimientos/codigo/:codigo

Obtiene una obra por código.

#### POST /mantenimientos

Crea una nueva obra.

**Body:**
```json
{
  "codigo": "OBR001",
  "nombre": "Mantenimiento Edificio A",
  "estado": "Pendiente",
  "fecha_inicio": "2024-01-15",
  "fecha_fin_estimada": "2024-03-15",
  "responsable": "Juan Pérez",
  "descripcion": "Mantenimiento general del edificio"
}
```

**Respuesta:**
```json
{
  "success": true,
  "data": { /* obra creada */ },
  "message": "Obra creada exitosamente"
}
```

#### PUT /mantenimientos/:id

Actualiza una obra existente.

#### DELETE /mantenimientos/:id

Elimina una obra.

#### PUT /mantenimientos/:id/estado

Cambia el estado de una obra.

**Body:**
```json
{
  "estado": "En Progreso",
  "usuario": "Juan Pérez",
  "observaciones": "Iniciando trabajos"
}
```

#### GET /mantenimientos/:id/historial

Obtiene el historial de estados de una obra.

**Respuesta:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "obra_id": 1,
      "estado_anterior": "Pendiente",
      "estado_nuevo": "En Progreso",
      "fecha_cambio": "2024-01-15T10:30:00.000Z",
      "usuario": "Juan Pérez",
      "observaciones": "Iniciando trabajos"
    }
  ]
}
```

### Estadísticas

#### GET /stats

Obtiene estadísticas generales.

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "totalObras": 25,
    "porEstado": [
      {
        "estado": "En Progreso",
        "cantidad": 10
      },
      {
        "estado": "Pendiente",
        "cantidad": 8
      },
      {
        "estado": "Completado",
        "cantidad": 7
      }
    ]
  }
}
```

#### GET /stats/periodo

Obtiene estadísticas por período.

**Parámetros:**
- `inicio` (string): Fecha de inicio (YYYY-MM-DD)
- `fin` (string): Fecha de fin (YYYY-MM-DD)

#### GET /stats/proximas-vencer

Obtiene obras próximas a vencer.

**Parámetros:**
- `dias` (number): Días a considerar (default: 30)

#### GET /stats/dashboard

Obtiene resumen completo del dashboard.

### Carga de Archivos

#### POST /upload/xml

Sube y procesa un archivo XML.

**Content-Type:** `multipart/form-data`

**Body:**
- `xmlFile`: Archivo XML

**Respuesta:**
```json
{
  "success": true,
  "message": "Archivo XML procesado exitosamente",
  "data": {
    "total": 10,
    "exitosas": 8,
    "fallidas": 2,
    "errores": [
      {
        "codigo": "OBR003",
        "error": "Ya existe una obra con este código"
      }
    ]
  }
}
```

#### POST /upload/validate

Valida un archivo XML sin procesarlo.

#### GET /upload/template

Descarga la plantilla XML.

## Códigos de Estado HTTP

- `200`: Éxito
- `201`: Creado
- `400`: Error de validación
- `404`: No encontrado
- `409`: Conflicto (ej: código duplicado)
- `413`: Archivo demasiado grande
- `500`: Error interno del servidor

## Formato de Errores

```json
{
  "success": false,
  "error": "Mensaje de error descriptivo"
}
```

## Límites y Restricciones

- **Tamaño máximo de archivo XML**: 10MB
- **Límite de requests**: 100 por IP cada 15 minutos
- **Límite de resultados por página**: 100
- **Timeout de requests**: 10 segundos

## Ejemplo de Archivo XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<mantenimientos>
  <obra>
    <codigo>OBR001</codigo>
    <nombre>Mantenimiento Edificio A</nombre>
    <estado>En Progreso</estado>
    <fecha_inicio>2024-01-15</fecha_inicio>
    <fecha_fin_estimada>2024-03-15</fecha_fin_estimada>
    <responsable>Juan Pérez</responsable>
    <descripcion>Mantenimiento general del edificio</descripcion>
  </obra>
  <obra>
    <codigo>OBR002</codigo>
    <nombre>Reparación Sistema Eléctrico</nombre>
    <estado>Pendiente</estado>
    <fecha_inicio>2024-02-01</fecha_inicio>
    <fecha_fin_estimada>2024-02-28</fecha_fin_estimada>
    <responsable>María García</responsable>
    <descripcion>Reparación del sistema eléctrico principal</descripcion>
  </obra>
</mantenimientos>
```

## Estados Válidos

- `Pendiente`
- `En Progreso`
- `Completado`
- `Cancelado`
- `Pausado`

## Health Check

#### GET /health

Verifica el estado del servidor.

**Respuesta:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 123.456
}
```












