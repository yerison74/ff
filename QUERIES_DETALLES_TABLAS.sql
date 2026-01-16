-- ============================================
-- QUERIES PARA VER DETALLES DE TABLAS EN FORMATO TABULAR
-- Sistema de Gestión de Mantenimientos
-- ============================================

-- ============================================
-- 1. SUPABASE (PostgreSQL) - VISTA DETALLADA
-- ============================================

-- ============================================
-- 1.1. LISTAR TODAS LAS TABLAS CON INFORMACIÓN COMPLETA
-- ============================================
SELECT 
    t.table_name AS "Tabla",
    t.table_type AS "Tipo",
    COUNT(DISTINCT c.column_name) AS "Número de Columnas",
    pg_size_pretty(pg_total_relation_size(quote_ident(t.table_schema)||'.'||quote_ident(t.table_name))) AS "Tamaño Total",
    pg_size_pretty(pg_relation_size(quote_ident(t.table_schema)||'.'||quote_ident(t.table_name))) AS "Tamaño de Datos",
    (SELECT COUNT(*) 
     FROM information_schema.table_constraints tc 
     WHERE tc.table_name = t.table_name 
     AND tc.table_schema = t.table_schema) AS "Número de Restricciones"
FROM 
    information_schema.tables t
LEFT JOIN 
    information_schema.columns c ON t.table_name = c.table_name AND t.table_schema = c.table_schema
WHERE 
    t.table_schema = 'public'
    AND t.table_type = 'BASE TABLE'
GROUP BY 
    t.table_name, t.table_type, t.table_schema
ORDER BY 
    t.table_name;

-- ============================================
-- 1.2. DETALLES COMPLETOS DE COLUMNAS POR TABLA
-- ============================================
-- Ejecutar para cada tabla o ver todas juntas

-- Para la tabla: obras
SELECT 
    'obras' AS "Tabla",
    c.column_name AS "Columna",
    c.data_type AS "Tipo de Dato",
    c.character_maximum_length AS "Longitud Máxima",
    c.is_nullable AS "Permite NULL",
    c.column_default AS "Valor por Defecto",
    c.ordinal_position AS "Posición",
    CASE 
        WHEN pk.column_name IS NOT NULL THEN 'Sí'
        ELSE 'No'
    END AS "Es Clave Primaria",
    CASE 
        WHEN fk.column_name IS NOT NULL THEN 'Sí'
        ELSE 'No'
    END AS "Es Clave Foránea"
FROM 
    information_schema.columns c
LEFT JOIN (
    SELECT ku.column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage ku 
        ON tc.constraint_name = ku.constraint_name
    WHERE tc.table_name = 'obras' 
    AND tc.constraint_type = 'PRIMARY KEY'
) pk ON c.column_name = pk.column_name
LEFT JOIN (
    SELECT ku.column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage ku 
        ON tc.constraint_name = ku.constraint_name
    WHERE tc.table_name = 'obras' 
    AND tc.constraint_type = 'FOREIGN KEY'
) fk ON c.column_name = fk.column_name
WHERE 
    c.table_name = 'obras'
    AND c.table_schema = 'public'
ORDER BY 
    c.ordinal_position;

-- Para la tabla: historial_estados
SELECT 
    'historial_estados' AS "Tabla",
    c.column_name AS "Columna",
    c.data_type AS "Tipo de Dato",
    c.character_maximum_length AS "Longitud Máxima",
    c.is_nullable AS "Permite NULL",
    c.column_default AS "Valor por Defecto",
    c.ordinal_position AS "Posición",
    CASE 
        WHEN pk.column_name IS NOT NULL THEN 'Sí'
        ELSE 'No'
    END AS "Es Clave Primaria",
    CASE 
        WHEN fk.column_name IS NOT NULL THEN 'Sí'
        ELSE 'No'
    END AS "Es Clave Foránea"
FROM 
    information_schema.columns c
LEFT JOIN (
    SELECT ku.column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage ku 
        ON tc.constraint_name = ku.constraint_name
    WHERE tc.table_name = 'historial_estados' 
    AND tc.constraint_type = 'PRIMARY KEY'
) pk ON c.column_name = pk.column_name
LEFT JOIN (
    SELECT ku.column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage ku 
        ON tc.constraint_name = ku.constraint_name
    WHERE tc.table_name = 'historial_estados' 
    AND tc.constraint_type = 'FOREIGN KEY'
) fk ON c.column_name = fk.column_name
WHERE 
    c.table_name = 'historial_estados'
    AND c.table_schema = 'public'
ORDER BY 
    c.ordinal_position;

-- Para la tabla: tramites
SELECT 
    'tramites' AS "Tabla",
    c.column_name AS "Columna",
    c.data_type AS "Tipo de Dato",
    c.character_maximum_length AS "Longitud Máxima",
    c.is_nullable AS "Permite NULL",
    c.column_default AS "Valor por Defecto",
    c.ordinal_position AS "Posición",
    CASE 
        WHEN pk.column_name IS NOT NULL THEN 'Sí'
        ELSE 'No'
    END AS "Es Clave Primaria",
    CASE 
        WHEN fk.column_name IS NOT NULL THEN 'Sí'
        ELSE 'No'
    END AS "Es Clave Foránea"
FROM 
    information_schema.columns c
LEFT JOIN (
    SELECT ku.column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage ku 
        ON tc.constraint_name = ku.constraint_name
    WHERE tc.table_name = 'tramites' 
    AND tc.constraint_type = 'PRIMARY KEY'
) pk ON c.column_name = pk.column_name
LEFT JOIN (
    SELECT ku.column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage ku 
        ON tc.constraint_name = ku.constraint_name
    WHERE tc.table_name = 'tramites' 
    AND tc.constraint_type = 'FOREIGN KEY'
) fk ON c.column_name = fk.column_name
WHERE 
    c.table_name = 'tramites'
    AND c.table_schema = 'public'
ORDER BY 
    c.ordinal_position;

-- Para la tabla: movimientos_tramites
SELECT 
    'movimientos_tramites' AS "Tabla",
    c.column_name AS "Columna",
    c.data_type AS "Tipo de Dato",
    c.character_maximum_length AS "Longitud Máxima",
    c.is_nullable AS "Permite NULL",
    c.column_default AS "Valor por Defecto",
    c.ordinal_position AS "Posición",
    CASE 
        WHEN pk.column_name IS NOT NULL THEN 'Sí'
        ELSE 'No'
    END AS "Es Clave Primaria",
    CASE 
        WHEN fk.column_name IS NOT NULL THEN 'Sí'
        ELSE 'No'
    END AS "Es Clave Foránea"
FROM 
    information_schema.columns c
LEFT JOIN (
    SELECT ku.column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage ku 
        ON tc.constraint_name = ku.constraint_name
    WHERE tc.table_name = 'movimientos_tramites' 
    AND tc.constraint_type = 'PRIMARY KEY'
) pk ON c.column_name = pk.column_name
LEFT JOIN (
    SELECT ku.column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage ku 
        ON tc.constraint_name = ku.constraint_name
    WHERE tc.table_name = 'movimientos_tramites' 
    AND tc.constraint_type = 'FOREIGN KEY'
) fk ON c.column_name = fk.column_name
WHERE 
    c.table_name = 'movimientos_tramites'
    AND c.table_schema = 'public'
ORDER BY 
    c.ordinal_position;

-- Para la tabla: historial_uploads
SELECT 
    'historial_uploads' AS "Tabla",
    c.column_name AS "Columna",
    c.data_type AS "Tipo de Dato",
    c.character_maximum_length AS "Longitud Máxima",
    c.is_nullable AS "Permite NULL",
    c.column_default AS "Valor por Defecto",
    c.ordinal_position AS "Posición",
    CASE 
        WHEN pk.column_name IS NOT NULL THEN 'Sí'
        ELSE 'No'
    END AS "Es Clave Primaria",
    CASE 
        WHEN fk.column_name IS NOT NULL THEN 'Sí'
        ELSE 'No'
    END AS "Es Clave Foránea"
FROM 
    information_schema.columns c
LEFT JOIN (
    SELECT ku.column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage ku 
        ON tc.constraint_name = ku.constraint_name
    WHERE tc.table_name = 'historial_uploads' 
    AND tc.constraint_type = 'PRIMARY KEY'
) pk ON c.column_name = pk.column_name
LEFT JOIN (
    SELECT ku.column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage ku 
        ON tc.constraint_name = ku.constraint_name
    WHERE tc.table_name = 'historial_uploads' 
    AND tc.constraint_type = 'FOREIGN KEY'
) fk ON c.column_name = fk.column_name
WHERE 
    c.table_name = 'historial_uploads'
    AND c.table_schema = 'public'
ORDER BY 
    c.ordinal_position;

-- ============================================
-- 1.3. TODAS LAS COLUMNAS DE TODAS LAS TABLAS (VISTA UNIFICADA)
-- ============================================
SELECT 
    c.table_name AS "Tabla",
    c.column_name AS "Columna",
    c.data_type AS "Tipo de Dato",
    COALESCE(c.character_maximum_length::text, 'N/A') AS "Longitud",
    c.is_nullable AS "Permite NULL",
    COALESCE(c.column_default, 'N/A') AS "Valor por Defecto",
    c.ordinal_position AS "Posición"
FROM 
    information_schema.columns c
WHERE 
    c.table_schema = 'public'
    AND c.table_name IN ('obras', 'historial_estados', 'tramites', 'movimientos_tramites', 'historial_uploads')
ORDER BY 
    c.table_name, c.ordinal_position;

-- ============================================
-- 1.4. RELACIONES ENTRE TABLAS (FOREIGN KEYS)
-- ============================================
SELECT 
    tc.table_name AS "Tabla Origen",
    kcu.column_name AS "Columna",
    ccu.table_name AS "Tabla Referenciada",
    ccu.column_name AS "Columna Referenciada",
    tc.constraint_name AS "Nombre de Restricción"
FROM 
    information_schema.table_constraints tc
JOIN 
    information_schema.key_column_usage kcu 
    ON tc.constraint_name = kcu.constraint_name
JOIN 
    information_schema.constraint_column_usage ccu 
    ON ccu.constraint_name = tc.constraint_name
WHERE 
    tc.constraint_type = 'FOREIGN KEY'
    AND tc.table_schema = 'public'
ORDER BY 
    tc.table_name, kcu.column_name;

-- ============================================
-- 1.5. ÍNDICES DE TODAS LAS TABLAS
-- ============================================
SELECT 
    t.tablename AS "Tabla",
    i.indexname AS "Nombre del Índice",
    i.indexdef AS "Definición del Índice",
    CASE 
        WHEN i.indexdef LIKE '%UNIQUE%' THEN 'Sí'
        ELSE 'No'
    END AS "Es Único"
FROM 
    pg_indexes i
JOIN 
    pg_tables t ON i.tablename = t.tablename
WHERE 
    t.schemaname = 'public'
    AND t.tablename IN ('obras', 'historial_estados', 'tramites', 'movimientos_tramites', 'historial_uploads')
ORDER BY 
    t.tablename, i.indexname;

-- ============================================
-- 1.6. ESTADÍSTICAS DE REGISTROS POR TABLA
-- ============================================
SELECT 
    'obras' AS "Tabla",
    COUNT(*) AS "Total de Registros",
    COUNT(DISTINCT estado) AS "Estados Únicos",
    COUNT(DISTINCT provincia) AS "Provincias Únicas",
    MIN(created_at) AS "Registro Más Antiguo",
    MAX(created_at) AS "Registro Más Reciente"
FROM obras
UNION ALL
SELECT 
    'historial_estados' AS "Tabla",
    COUNT(*) AS "Total de Registros",
    COUNT(DISTINCT estado_nuevo) AS "Estados Únicos",
    COUNT(DISTINCT usuario) AS "Usuarios Únicos",
    MIN(fecha_cambio) AS "Registro Más Antiguo",
    MAX(fecha_cambio) AS "Registro Más Reciente"
FROM historial_estados
UNION ALL
SELECT 
    'tramites' AS "Tabla",
    COUNT(*) AS "Total de Registros",
    COUNT(DISTINCT estado) AS "Estados Únicos",
    COUNT(DISTINCT area_destinatario) AS "Áreas Únicas",
    MIN(fecha_creacion) AS "Registro Más Antiguo",
    MAX(fecha_creacion) AS "Registro Más Reciente"
FROM tramites
UNION ALL
SELECT 
    'movimientos_tramites' AS "Tabla",
    COUNT(*) AS "Total de Registros",
    COUNT(DISTINCT area_destino) AS "Áreas Destino Únicas",
    COUNT(DISTINCT usuario) AS "Usuarios Únicos",
    MIN(fecha_movimiento) AS "Registro Más Antiguo",
    MAX(fecha_movimiento) AS "Registro Más Reciente"
FROM movimientos_tramites
UNION ALL
SELECT 
    'historial_uploads' AS "Tabla",
    COUNT(*) AS "Total de Registros",
    COUNT(DISTINCT tipo_archivo) AS "Tipos de Archivo Únicos",
    COUNT(DISTINCT usuario) AS "Usuarios Únicos",
    MIN(fecha_subida) AS "Registro Más Antiguo",
    MAX(fecha_subida) AS "Registro Más Reciente"
FROM historial_uploads;

-- ============================================
-- 2. SQLITE (Base de datos local) - VISTA DETALLADA
-- ============================================

-- ============================================
-- 2.1. LISTAR TODAS LAS TABLAS CON INFORMACIÓN
-- ============================================
SELECT 
    name AS "Tabla",
    type AS "Tipo",
    (SELECT COUNT(*) FROM sqlite_master WHERE type = 'index' AND tbl_name = m.name) AS "Número de Índices"
FROM 
    sqlite_master m
WHERE 
    type = 'table'
    AND name NOT LIKE 'sqlite_%'
ORDER BY 
    name;

-- ============================================
-- 2.2. DETALLES DE COLUMNAS DE TODAS LAS TABLAS
-- ============================================
-- Para la tabla: obras
SELECT 
    'obras' AS "Tabla",
    name AS "Columna",
    type AS "Tipo de Dato",
    CASE 
        WHEN "notnull" = 1 THEN 'No'
        ELSE 'Sí'
    END AS "Permite NULL",
    dflt_value AS "Valor por Defecto",
    CASE 
        WHEN pk = 1 THEN 'Sí'
        ELSE 'No'
    END AS "Es Clave Primaria",
    cid AS "Posición"
FROM 
    pragma_table_info('obras')
ORDER BY 
    cid;

-- Para la tabla: historial_estados
SELECT 
    'historial_estados' AS "Tabla",
    name AS "Columna",
    type AS "Tipo de Dato",
    CASE 
        WHEN "notnull" = 1 THEN 'No'
        ELSE 'Sí'
    END AS "Permite NULL",
    dflt_value AS "Valor por Defecto",
    CASE 
        WHEN pk = 1 THEN 'Sí'
        ELSE 'No'
    END AS "Es Clave Primaria",
    cid AS "Posición"
FROM 
    pragma_table_info('historial_estados')
ORDER BY 
    cid;

-- Para la tabla: tramites
SELECT 
    'tramites' AS "Tabla",
    name AS "Columna",
    type AS "Tipo de Dato",
    CASE 
        WHEN "notnull" = 1 THEN 'No'
        ELSE 'Sí'
    END AS "Permite NULL",
    dflt_value AS "Valor por Defecto",
    CASE 
        WHEN pk = 1 THEN 'Sí'
        ELSE 'No'
    END AS "Es Clave Primaria",
    cid AS "Posición"
FROM 
    pragma_table_info('tramites')
ORDER BY 
    cid;

-- Para la tabla: movimientos_tramites
SELECT 
    'movimientos_tramites' AS "Tabla",
    name AS "Columna",
    type AS "Tipo de Dato",
    CASE 
        WHEN "notnull" = 1 THEN 'No'
        ELSE 'Sí'
    END AS "Permite NULL",
    dflt_value AS "Valor por Defecto",
    CASE 
        WHEN pk = 1 THEN 'Sí'
        ELSE 'No'
    END AS "Es Clave Primaria",
    cid AS "Posición"
FROM 
    pragma_table_info('movimientos_tramites')
ORDER BY 
    cid;

-- ============================================
-- 2.3. TODAS LAS COLUMNAS DE TODAS LAS TABLAS (VISTA UNIFICADA)
-- ============================================
-- Nota: SQLite no tiene una forma directa de hacer esto en una sola query
-- Ejecutar cada PRAGMA por separado o usar UNION ALL:

SELECT 'obras' AS "Tabla", name AS "Columna", type AS "Tipo de Dato", 
       CASE WHEN "notnull" = 1 THEN 'No' ELSE 'Sí' END AS "Permite NULL",
       dflt_value AS "Valor por Defecto", cid AS "Posición"
FROM pragma_table_info('obras')
UNION ALL
SELECT 'historial_estados' AS "Tabla", name AS "Columna", type AS "Tipo de Dato",
       CASE WHEN "notnull" = 1 THEN 'No' ELSE 'Sí' END AS "Permite NULL",
       dflt_value AS "Valor por Defecto", cid AS "Posición"
FROM pragma_table_info('historial_estados')
UNION ALL
SELECT 'tramites' AS "Tabla", name AS "Columna", type AS "Tipo de Dato",
       CASE WHEN "notnull" = 1 THEN 'No' ELSE 'Sí' END AS "Permite NULL",
       dflt_value AS "Valor por Defecto", cid AS "Posición"
FROM pragma_table_info('tramites')
UNION ALL
SELECT 'movimientos_tramites' AS "Tabla", name AS "Columna", type AS "Tipo de Dato",
       CASE WHEN "notnull" = 1 THEN 'No' ELSE 'Sí' END AS "Permite NULL",
       dflt_value AS "Valor por Defecto", cid AS "Posición"
FROM pragma_table_info('movimientos_tramites')
ORDER BY "Tabla", "Posición";

-- ============================================
-- 2.4. RELACIONES ENTRE TABLAS (FOREIGN KEYS)
-- ============================================
-- Para cada tabla que tenga foreign keys:
SELECT 
    'historial_estados' AS "Tabla",
    'obra_id' AS "Columna",
    'obras' AS "Tabla Referenciada",
    'id' AS "Columna Referenciada"
FROM pragma_foreign_key_list('historial_estados')
UNION ALL
SELECT 
    'movimientos_tramites' AS "Tabla",
    'tramite_id' AS "Columna",
    'tramites' AS "Tabla Referenciada",
    'id' AS "Columna Referenciada"
FROM pragma_foreign_key_list('movimientos_tramites');

-- ============================================
-- 2.5. ÍNDICES DE TODAS LAS TABLAS
-- ============================================
SELECT 
    m.name AS "Tabla",
    i.name AS "Nombre del Índice",
    i.unique AS "Es Único",
    i.origin AS "Origen"
FROM 
    sqlite_master m
JOIN 
    pragma_index_list(m.name) i
WHERE 
    m.type = 'table'
    AND m.name NOT LIKE 'sqlite_%'
ORDER BY 
    m.name, i.name;

-- ============================================
-- 2.6. ESTADÍSTICAS DE REGISTROS POR TABLA
-- ============================================
SELECT 
    'obras' AS "Tabla",
    COUNT(*) AS "Total de Registros"
FROM obras
UNION ALL
SELECT 
    'historial_estados' AS "Tabla",
    COUNT(*) AS "Total de Registros"
FROM historial_estados
UNION ALL
SELECT 
    'tramites' AS "Tabla",
    COUNT(*) AS "Total de Registros"
FROM tramites
UNION ALL
SELECT 
    'movimientos_tramites' AS "Tabla",
    COUNT(*) AS "Total de Registros"
FROM movimientos_tramites;
