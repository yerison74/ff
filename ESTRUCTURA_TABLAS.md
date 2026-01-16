# 📊 Estructura de Tablas - Sistema de Gestión de Mantenimientos

Este documento muestra todas las tablas que existen en las bases de datos del sistema.

## 🗄️ Bases de Datos del Sistema

El sistema utiliza **dos bases de datos**:

1. **Supabase (PostgreSQL)** - Base de datos en la nube
2. **SQLite (Local)** - Base de datos local en el backend

---

## 📋 Tablas en Supabase (PostgreSQL)

### 1. `obras`
Tabla principal que almacena información de las obras/mantenimientos.

**Columnas:**
- `id` (SERIAL PRIMARY KEY) - ID auto-incrementado
- `id_obra` (VARCHAR(50) UNIQUE) - ID de la obra (OB-0001, MT-0001)
- `codigo` (VARCHAR(50) UNIQUE NOT NULL) - Código único de la obra
- `nombre` (VARCHAR(255) NOT NULL) - Nombre de la obra
- `estado` (VARCHAR(50) NOT NULL) - Estado actual de la obra
- `fecha_inicio` (DATE) - Fecha de inicio
- `fecha_fin_estimada` (DATE) - Fecha estimada de finalización
- `responsable` (VARCHAR(100)) - Responsable/Contratista
- `descripcion` (TEXT) - Descripción detallada
- `provincia` (VARCHAR(100)) - Provincia
- `municipio` (VARCHAR(100)) - Municipio
- `nivel` (VARCHAR(50)) - Nivel educativo
- `no_aula` (INTEGER) - Número de aulas
- `observacion_legal` (TEXT) - Observaciones legales
- `observacion_financiero` (TEXT) - Observaciones financieras
- `latitud` (VARCHAR(20)) - Coordenada latitud
- `longitud` (VARCHAR(20)) - Coordenada longitud
- `distrito_minerd_sigede` (VARCHAR(20)) - Distrito MINERD SIGEDE
- `fecha_inauguracion` (DATE) - Fecha de inauguración
- `created_at` (TIMESTAMP WITH TIME ZONE) - Fecha de creación
- `updated_at` (TIMESTAMP WITH TIME ZONE) - Fecha de actualización

**Índices:**
- `idx_obras_codigo` - Índice en `codigo`
- `idx_obras_id_obra` - Índice en `id_obra`
- `idx_obras_estado` - Índice en `estado`
- `idx_obras_nombre` - Índice en `nombre`
- `idx_obras_responsable` - Índice en `responsable`
- `idx_obras_provincia` - Índice en `provincia`
- `idx_obras_municipio` - Índice en `municipio`
- `idx_obras_fecha_inauguracion` - Índice en `fecha_inauguracion`

---

### 2. `historial_estados`
Almacena el historial de cambios de estado de las obras.

**Columnas:**
- `id` (SERIAL PRIMARY KEY) - ID auto-incrementado
- `obra_id` (INTEGER NOT NULL) - Referencia a `obras.id`
- `estado_anterior` (VARCHAR(50)) - Estado previo
- `estado_nuevo` (VARCHAR(50) NOT NULL) - Nuevo estado
- `fecha_cambio` (TIMESTAMP WITH TIME ZONE) - Fecha del cambio
- `usuario` (VARCHAR(100)) - Usuario que realizó el cambio
- `observaciones` (TEXT) - Observaciones adicionales

**Relaciones:**
- `FOREIGN KEY (obra_id) REFERENCES obras(id) ON DELETE CASCADE`

**Índices:**
- `idx_historial_obra_id` - Índice en `obra_id`
- `idx_historial_fecha_cambio` - Índice en `fecha_cambio`

---

### 3. `tramites`
Almacena información de los trámites del sistema.

**Columnas:**
- `id` (VARCHAR(50) PRIMARY KEY) - ID del trámite
- `titulo` (VARCHAR(255) NOT NULL) - Título del trámite
- `nombre_destinatario` (VARCHAR(255) NOT NULL) - Nombre del destinatario
- `area_destinatario` (VARCHAR(100) NOT NULL) - Área destinataria
- `area_destino_final` (VARCHAR(100) NOT NULL) - Área destino final
- `estado` (VARCHAR(50) DEFAULT 'en_transito') - Estado del trámite
- `codigo_barras` (VARCHAR(50)) - Código de barras
- `archivo_pdf` (VARCHAR(255)) - Ruta del archivo PDF
- `nombre_archivo` (VARCHAR(255)) - Nombre del archivo
- `fecha_creacion` (TIMESTAMP WITH TIME ZONE) - Fecha de creación
- `created_at` (TIMESTAMP WITH TIME ZONE) - Fecha de creación del registro
- `updated_at` (TIMESTAMP WITH TIME ZONE) - Fecha de actualización

**Índices:**
- `idx_tramites_id` - Índice en `id`
- `idx_tramites_estado` - Índice en `estado`
- `idx_tramites_area_destinatario` - Índice en `area_destinatario`
- `idx_tramites_fecha_creacion` - Índice en `fecha_creacion`

---

### 4. `movimientos_tramites`
Almacena el historial de movimientos de los trámites entre áreas.

**Columnas:**
- `id` (SERIAL PRIMARY KEY) - ID auto-incrementado
- `tramite_id` (VARCHAR(50) NOT NULL) - Referencia a `tramites.id`
- `area_origen` (VARCHAR(100) NOT NULL) - Área de origen
- `area_destino` (VARCHAR(100) NOT NULL) - Área de destino
- `fecha_movimiento` (TIMESTAMP WITH TIME ZONE) - Fecha del movimiento
- `observaciones` (TEXT) - Observaciones del movimiento
- `usuario` (VARCHAR(100)) - Usuario que registró el movimiento

**Relaciones:**
- `FOREIGN KEY (tramite_id) REFERENCES tramites(id) ON DELETE CASCADE`

**Índices:**
- `idx_movimientos_tramite_id` - Índice en `tramite_id`
- `idx_movimientos_fecha` - Índice en `fecha_movimiento`

---

### 5. `historial_uploads`
Almacena el historial de archivos subidos al sistema.

**Columnas:**
- `id` (SERIAL PRIMARY KEY) - ID auto-incrementado
- `nombre_archivo` (VARCHAR(255) NOT NULL) - Nombre del archivo
- `tipo_archivo` (VARCHAR(50) NOT NULL) - Tipo de archivo (XML, Excel, etc.)
- `fecha_subida` (TIMESTAMP WITH TIME ZONE) - Fecha de subida
- `registros_procesados` (INTEGER DEFAULT 0) - Total de registros procesados
- `registros_exitosos` (INTEGER DEFAULT 0) - Registros exitosos
- `registros_fallidos` (INTEGER DEFAULT 0) - Registros fallidos
- `usuario` (VARCHAR(100)) - Usuario que subió el archivo
- `observaciones` (TEXT) - Observaciones adicionales

**Índices:**
- `idx_historial_uploads_fecha` - Índice en `fecha_subida`

---

## 💾 Tablas en SQLite (Local - Backend)

### 1. `obras`
Estructura similar a Supabase, pero con tipos de datos de SQLite.

**Diferencias principales:**
- `id` es `INTEGER PRIMARY KEY AUTOINCREMENT`
- `created_at` y `updated_at` son `DATETIME DEFAULT CURRENT_TIMESTAMP`

---

### 2. `historial_estados`
Estructura similar a Supabase.

**Diferencias:**
- `id` es `INTEGER PRIMARY KEY AUTOINCREMENT`
- `fecha_cambio` es `DATETIME DEFAULT CURRENT_TIMESTAMP`

---

### 3. `tramites`
Estructura similar a Supabase.

**Diferencias:**
- `fecha_creacion`, `created_at`, `updated_at` son `DATETIME DEFAULT CURRENT_TIMESTAMP`

---

### 4. `movimientos_tramites`
Estructura similar a Supabase.

**Diferencias:**
- `id` es `INTEGER PRIMARY KEY AUTOINCREMENT`
- `fecha_movimiento` es `DATETIME DEFAULT CURRENT_TIMESTAMP`

---

## 🔍 Cómo Listar las Tablas

### En Supabase (PostgreSQL):
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_type = 'BASE TABLE'
ORDER BY table_name;
```

### En SQLite:
```sql
SELECT name 
FROM sqlite_master 
WHERE type = 'table' 
  AND name NOT LIKE 'sqlite_%'
ORDER BY name;
```

---

## 📝 Notas Importantes

1. **Supabase** es la base de datos principal para la aplicación web.
2. **SQLite** se usa principalmente en el backend local para trámites.
3. Las tablas `obras` y `historial_estados` existen en ambas bases de datos.
4. Las tablas de trámites (`tramites` y `movimientos_tramites`) existen en ambas bases de datos.
5. `historial_uploads` solo existe en Supabase.

---

## 📄 Archivo de Queries

Para ver todos los queries disponibles, consulta el archivo:
**`QUERIES_LISTAR_TABLAS.sql`**

Este archivo contiene queries detallados para:
- Listar todas las tablas
- Ver estructura de columnas
- Verificar existencia de tablas
- Contar registros por tabla
- Obtener información de índices
