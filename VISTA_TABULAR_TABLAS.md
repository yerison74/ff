# 📊 Vista Tabular de las Tablas - Sistema de Gestión de Mantenimientos

Este documento muestra todas las tablas y sus detalles en formato tabular para fácil visualización.

---

## 🗄️ Resumen de Tablas

| Base de Datos | Tabla | Columnas | Descripción |
|--------------|-------|----------|-------------|
| **Supabase** | `obras` | 20 | Tabla principal de obras/mantenimientos |
| **Supabase** | `historial_estados` | 7 | Historial de cambios de estado |
| **Supabase** | `tramites` | 11 | Información de trámites |
| **Supabase** | `movimientos_tramites` | 7 | Historial de movimientos de trámites |
| **Supabase** | `historial_uploads` | 9 | Historial de archivos subidos |
| **SQLite** | `obras` | 20 | Tabla principal de obras (local) |
| **SQLite** | `historial_estados` | 7 | Historial de cambios de estado (local) |
| **SQLite** | `tramites` | 11 | Información de trámites (local) |
| **SQLite** | `movimientos_tramites` | 7 | Historial de movimientos (local) |

---

## 📋 Tabla: `obras`

| Columna | Tipo de Dato | Longitud | Permite NULL | Valor por Defecto | Es PK | Es FK | Descripción |
|---------|--------------|----------|--------------|-------------------|-------|-------|-------------|
| `id` | SERIAL/INTEGER | - | No | Auto-increment | ✅ | ❌ | ID único auto-incrementado |
| `id_obra` | VARCHAR | 50 | Sí | NULL | ❌ | ❌ | ID de la obra (OB-0001, MT-0001) |
| `codigo` | VARCHAR | 50 | No | NULL | ❌ | ❌ | Código único de la obra |
| `nombre` | VARCHAR | 255 | No | NULL | ❌ | ❌ | Nombre de la obra |
| `estado` | VARCHAR | 50 | No | NULL | ❌ | ❌ | Estado actual de la obra |
| `fecha_inicio` | DATE | - | Sí | NULL | ❌ | ❌ | Fecha de inicio |
| `fecha_fin_estimada` | DATE | - | Sí | NULL | ❌ | ❌ | Fecha estimada de finalización |
| `responsable` | VARCHAR | 100 | Sí | NULL | ❌ | ❌ | Responsable/Contratista |
| `descripcion` | TEXT | - | Sí | NULL | ❌ | ❌ | Descripción detallada |
| `provincia` | VARCHAR | 100 | Sí | NULL | ❌ | ❌ | Provincia |
| `municipio` | VARCHAR | 100 | Sí | NULL | ❌ | ❌ | Municipio |
| `nivel` | VARCHAR | 50 | Sí | NULL | ❌ | ❌ | Nivel educativo |
| `no_aula` | INTEGER | - | Sí | NULL | ❌ | ❌ | Número de aulas |
| `observacion_legal` | TEXT | - | Sí | NULL | ❌ | ❌ | Observaciones legales |
| `observacion_financiero` | TEXT | - | Sí | NULL | ❌ | ❌ | Observaciones financieras |
| `latitud` | VARCHAR | 20 | Sí | NULL | ❌ | ❌ | Coordenada latitud |
| `longitud` | VARCHAR | 20 | Sí | NULL | ❌ | ❌ | Coordenada longitud |
| `distrito_minerd_sigede` | VARCHAR | 20 | Sí | NULL | ❌ | ❌ | Distrito MINERD SIGEDE |
| `fecha_inauguracion` | DATE | - | Sí | NULL | ❌ | ❌ | Fecha de inauguración |
| `created_at` | TIMESTAMP | - | Sí | NOW() | ❌ | ❌ | Fecha de creación |
| `updated_at` | TIMESTAMP | - | Sí | NOW() | ❌ | ❌ | Fecha de actualización |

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

## 📋 Tabla: `historial_estados`

| Columna | Tipo de Dato | Longitud | Permite NULL | Valor por Defecto | Es PK | Es FK | Descripción |
|---------|--------------|----------|--------------|-------------------|-------|-------|-------------|
| `id` | SERIAL/INTEGER | - | No | Auto-increment | ✅ | ❌ | ID único auto-incrementado |
| `obra_id` | INTEGER | - | No | NULL | ❌ | ✅ | Referencia a `obras.id` |
| `estado_anterior` | VARCHAR | 50 | Sí | NULL | ❌ | ❌ | Estado previo |
| `estado_nuevo` | VARCHAR | 50 | No | NULL | ❌ | ❌ | Nuevo estado |
| `fecha_cambio` | TIMESTAMP | - | Sí | NOW() | ❌ | ❌ | Fecha del cambio |
| `usuario` | VARCHAR | 100 | Sí | NULL | ❌ | ❌ | Usuario que realizó el cambio |
| `observaciones` | TEXT | - | Sí | NULL | ❌ | ❌ | Observaciones adicionales |

**Relaciones:**
- `FOREIGN KEY (obra_id) REFERENCES obras(id) ON DELETE CASCADE`

**Índices:**
- `idx_historial_obra_id` - Índice en `obra_id`
- `idx_historial_fecha_cambio` - Índice en `fecha_cambio`

---

## 📋 Tabla: `tramites`

| Columna | Tipo de Dato | Longitud | Permite NULL | Valor por Defecto | Es PK | Es FK | Descripción |
|---------|--------------|----------|--------------|-------------------|-------|-------|-------------|
| `id` | VARCHAR | 50 | No | NULL | ✅ | ❌ | ID del trámite (clave primaria) |
| `titulo` | VARCHAR | 255 | No | NULL | ❌ | ❌ | Título del trámite |
| `nombre_destinatario` | VARCHAR | 255 | No | NULL | ❌ | ❌ | Nombre del destinatario |
| `area_destinatario` | VARCHAR | 100 | No | NULL | ❌ | ❌ | Área destinataria |
| `area_destino_final` | VARCHAR | 100 | No | NULL | ❌ | ❌ | Área destino final |
| `estado` | VARCHAR | 50 | Sí | 'en_transito' | ❌ | ❌ | Estado del trámite |
| `codigo_barras` | VARCHAR | 50 | Sí | NULL | ❌ | ❌ | Código de barras |
| `archivo_pdf` | VARCHAR | 255 | Sí | NULL | ❌ | ❌ | Ruta del archivo PDF |
| `nombre_archivo` | VARCHAR | 255 | Sí | NULL | ❌ | ❌ | Nombre del archivo |
| `fecha_creacion` | TIMESTAMP | - | Sí | NOW() | ❌ | ❌ | Fecha de creación |
| `created_at` | TIMESTAMP | - | Sí | NOW() | ❌ | ❌ | Fecha de creación del registro |
| `updated_at` | TIMESTAMP | - | Sí | NOW() | ❌ | ❌ | Fecha de actualización |

**Índices:**
- `idx_tramites_id` - Índice en `id`
- `idx_tramites_estado` - Índice en `estado`
- `idx_tramites_area_destinatario` - Índice en `area_destinatario`
- `idx_tramites_fecha_creacion` - Índice en `fecha_creacion`

---

## 📋 Tabla: `movimientos_tramites`

| Columna | Tipo de Dato | Longitud | Permite NULL | Valor por Defecto | Es PK | Es FK | Descripción |
|---------|--------------|----------|--------------|-------------------|-------|-------|-------------|
| `id` | SERIAL/INTEGER | - | No | Auto-increment | ✅ | ❌ | ID único auto-incrementado |
| `tramite_id` | VARCHAR | 50 | No | NULL | ❌ | ✅ | Referencia a `tramites.id` |
| `area_origen` | VARCHAR | 100 | No | NULL | ❌ | ❌ | Área de origen |
| `area_destino` | VARCHAR | 100 | No | NULL | ❌ | ❌ | Área de destino |
| `fecha_movimiento` | TIMESTAMP | - | Sí | NOW() | ❌ | ❌ | Fecha del movimiento |
| `observaciones` | TEXT | - | Sí | NULL | ❌ | ❌ | Observaciones del movimiento |
| `usuario` | VARCHAR | 100 | Sí | NULL | ❌ | ❌ | Usuario que registró el movimiento |

**Relaciones:**
- `FOREIGN KEY (tramite_id) REFERENCES tramites(id) ON DELETE CASCADE`

**Índices:**
- `idx_movimientos_tramite_id` - Índice en `tramite_id`
- `idx_movimientos_fecha` - Índice en `fecha_movimiento`

---

## 📋 Tabla: `historial_uploads` (Solo Supabase)

| Columna | Tipo de Dato | Longitud | Permite NULL | Valor por Defecto | Es PK | Es FK | Descripción |
|---------|--------------|----------|--------------|-------------------|-------|-------|-------------|
| `id` | SERIAL | - | No | Auto-increment | ✅ | ❌ | ID único auto-incrementado |
| `nombre_archivo` | VARCHAR | 255 | No | NULL | ❌ | ❌ | Nombre del archivo |
| `tipo_archivo` | VARCHAR | 50 | No | NULL | ❌ | ❌ | Tipo de archivo (XML, Excel, etc.) |
| `fecha_subida` | TIMESTAMP | - | Sí | NOW() | ❌ | ❌ | Fecha de subida |
| `registros_procesados` | INTEGER | - | Sí | 0 | ❌ | ❌ | Total de registros procesados |
| `registros_exitosos` | INTEGER | - | Sí | 0 | ❌ | ❌ | Registros exitosos |
| `registros_fallidos` | INTEGER | - | Sí | 0 | ❌ | ❌ | Registros fallidos |
| `usuario` | VARCHAR | 100 | Sí | NULL | ❌ | ❌ | Usuario que subió el archivo |
| `observaciones` | TEXT | - | Sí | NULL | ❌ | ❌ | Observaciones adicionales |

**Índices:**
- `idx_historial_uploads_fecha` - Índice en `fecha_subida`

---

## 🔗 Relaciones entre Tablas

| Tabla Origen | Columna | Tabla Referenciada | Columna Referenciada | Tipo de Relación |
|--------------|---------|-------------------|---------------------|------------------|
| `historial_estados` | `obra_id` | `obras` | `id` | Muchos a Uno (CASCADE) |
| `movimientos_tramites` | `tramite_id` | `tramites` | `id` | Muchos a Uno (CASCADE) |

---

## 📊 Estadísticas de Uso

### Supabase (PostgreSQL)

Para obtener estadísticas actualizadas, ejecuta:

```sql
SELECT 
    'obras' AS "Tabla",
    COUNT(*) AS "Total de Registros",
    COUNT(DISTINCT estado) AS "Estados Únicos",
    COUNT(DISTINCT provincia) AS "Provincias Únicas"
FROM obras
UNION ALL
SELECT 
    'historial_estados' AS "Tabla",
    COUNT(*) AS "Total de Registros",
    COUNT(DISTINCT estado_nuevo) AS "Estados Únicos",
    COUNT(DISTINCT usuario) AS "Usuarios Únicos"
FROM historial_estados
UNION ALL
SELECT 
    'tramites' AS "Tabla",
    COUNT(*) AS "Total de Registros",
    COUNT(DISTINCT estado) AS "Estados Únicos",
    COUNT(DISTINCT area_destinatario) AS "Áreas Únicas"
FROM tramites
UNION ALL
SELECT 
    'movimientos_tramites' AS "Tabla",
    COUNT(*) AS "Total de Registros",
    COUNT(DISTINCT area_destino) AS "Áreas Destino Únicas",
    COUNT(DISTINCT usuario) AS "Usuarios Únicos"
FROM movimientos_tramites
UNION ALL
SELECT 
    'historial_uploads' AS "Tabla",
    COUNT(*) AS "Total de Registros",
    COUNT(DISTINCT tipo_archivo) AS "Tipos de Archivo Únicos",
    COUNT(DISTINCT usuario) AS "Usuarios Únicos"
FROM historial_uploads;
```

### SQLite (Local)

```sql
SELECT 'obras' AS "Tabla", COUNT(*) AS "Total de Registros" FROM obras
UNION ALL
SELECT 'historial_estados' AS "Tabla", COUNT(*) AS "Total de Registros" FROM historial_estados
UNION ALL
SELECT 'tramites' AS "Tabla", COUNT(*) AS "Total de Registros" FROM tramites
UNION ALL
SELECT 'movimientos_tramites' AS "Tabla", COUNT(*) AS "Total de Registros" FROM movimientos_tramites;
```

---

## 🔍 Queries Recomendados

Para ver los detalles completos de cada tabla en formato tabular, consulta el archivo:
**`QUERIES_DETALLES_TABLAS.sql`**

Este archivo contiene queries específicos que muestran:
- ✅ Todas las columnas con sus tipos y restricciones
- ✅ Claves primarias y foráneas
- ✅ Índices y sus definiciones
- ✅ Relaciones entre tablas
- ✅ Estadísticas de uso

---

## 📝 Notas

- **PK** = Clave Primaria (Primary Key)
- **FK** = Clave Foránea (Foreign Key)
- Las tablas en SQLite tienen la misma estructura que en Supabase, pero con tipos de datos adaptados
- `historial_uploads` solo existe en Supabase, no en SQLite local
