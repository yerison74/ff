# Arquitectura del Sistema de Mantenimientos

## Visión General

El sistema está diseñado con una arquitectura de microservicios que permite escalabilidad y mantenimiento independiente de cada componente.

## Diagrama de Arquitectura

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   App Móvil     │    │   Panel Web     │    │   Administrador │
│  (React Native) │    │   (React)       │    │                 │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          │                      │                      │
          └──────────────────────┼──────────────────────┘
                                 │
                    ┌─────────────┴─────────────┐
                    │        Backend API        │
                    │      (Node.js/Express)    │
                    └─────────────┬─────────────┘
                                  │
                    ┌─────────────┴─────────────┐
                    │       Base de Datos       │
                    │    (SQLite/PostgreSQL)    │
                    └───────────────────────────┘
```

## Componentes del Sistema

### 1. App Móvil (React Native)
**Propósito**: Interfaz para técnicos y supervisores en campo

**Características**:
- Búsqueda rápida de obras
- Visualización de estados
- Sincronización offline
- Notificaciones push

**Tecnologías**:
- React Native 0.72+
- Expo SDK 49+
- React Navigation 6
- AsyncStorage
- React Query (cache)

### 2. Backend API (Node.js)
**Propósito**: Servicio central de datos y lógica de negocio

**Características**:
- API RESTful
- Procesamiento de archivos XML
- Autenticación JWT
- Rate limiting
- Logging centralizado

**Tecnologías**:
- Node.js 18+
- Express.js 4.18+
- Multer (upload)
- XML2JS (parsing)
- JWT (auth)
- Winston (logging)

### 3. Panel Web (React)
**Propósito**: Administración y carga masiva de datos

**Características**:
- Dashboard administrativo
- Carga de archivos XML
- Gestión de usuarios
- Reportes y estadísticas

**Tecnologías**:
- React 18+
- Material-UI 5
- Axios
- React Router
- Chart.js (gráficos)

### 4. Base de Datos
**Propósito**: Almacenamiento persistente y optimizado

**Esquema Principal**:
```sql
-- Tabla de obras/mantenimientos
CREATE TABLE obras (
    id INTEGER PRIMARY KEY,
    codigo VARCHAR(50) UNIQUE,
    nombre VARCHAR(255),
    estado VARCHAR(50),
    fecha_inicio DATE,
    fecha_fin_estimada DATE,
    responsable VARCHAR(100),
    descripcion TEXT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);

-- Tabla de estados históricos
CREATE TABLE historial_estados (
    id INTEGER PRIMARY KEY,
    obra_id INTEGER,
    estado_anterior VARCHAR(50),
    estado_nuevo VARCHAR(50),
    fecha_cambio TIMESTAMP,
    usuario VARCHAR(100)
);
```

## Flujo de Datos

### 1. Carga Masiva de Datos
```
XML File → Panel Web → Backend API → Parser XML → Validación → Base de Datos
```

### 2. Búsqueda en App Móvil
```
App Móvil → API Request → Base de Datos → Filtros → Response → Cache Local
```

### 3. Sincronización
```
App Móvil → Check Updates → API → New Data → Local Storage → UI Update
```

## Patrones de Diseño

### 1. Repository Pattern
```javascript
// Ejemplo de implementación
class ObraRepository {
  async findAll(filters) {
    // Lógica de consulta
  }
  
  async findById(id) {
    // Lógica de búsqueda por ID
  }
  
  async create(data) {
    // Lógica de creación
  }
}
```

### 2. Service Layer
```javascript
// Ejemplo de servicio
class ObraService {
  constructor(obraRepository) {
    this.obraRepository = obraRepository;
  }
  
  async buscarObras(query) {
    // Lógica de negocio
    return await this.obraRepository.findAll({ search: query });
  }
}
```

### 3. Controller Pattern
```javascript
// Ejemplo de controlador
class ObraController {
  constructor(obraService) {
    this.obraService = obraService;
  }
  
  async buscar(req, res) {
    try {
      const resultados = await this.obraService.buscarObras(req.query.q);
      res.json(resultados);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}
```

## Seguridad

### 1. Autenticación
- JWT tokens para API
- Refresh tokens para renovación
- Rate limiting por IP

### 2. Validación de Datos
- Sanitización de inputs
- Validación de archivos XML
- Escape de caracteres especiales

### 3. CORS y Headers
- Configuración CORS restrictiva
- Headers de seguridad
- HTTPS obligatorio en producción

## Escalabilidad

### 1. Caching
- Redis para cache de consultas frecuentes
- Cache en app móvil con AsyncStorage
- CDN para archivos estáticos

### 2. Base de Datos
- Índices optimizados para búsquedas
- Particionado por fechas
- Replicación de lectura

### 3. Microservicios
- Separación de responsabilidades
- Deploy independiente
- Load balancing

## Monitoreo y Logs

### 1. Logging
- Winston para logs estructurados
- Niveles: error, warn, info, debug
- Rotación de archivos

### 2. Métricas
- Tiempo de respuesta API
- Uso de memoria
- Errores por endpoint

### 3. Alertas
- Notificaciones por email
- Dashboard de monitoreo
- Health checks automáticos

