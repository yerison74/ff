-- ============================================
-- QUERIES PARA LISTAR TODAS LAS TABLAS
-- Sistema de Gestión de Mantenimientos
-- ============================================

-- ============================================
-- 1. SUPABASE (PostgreSQL)
-- ============================================
-- Ejecutar en Supabase SQL Editor

-- Listar todas las tablas del esquema público
SELECT 
    table_schema,
    table_name,
    table_type
FROM 
    information_schema.tables
WHERE 
    table_schema = 'public'
    AND table_type = 'BASE TABLE'
ORDER BY 
    table_name;

-- Listar todas las tablas con información detallada
SELECT 
    t.table_name AS "Nombre de Tabla",
    t.table_type AS "Tipo",
    COUNT(c.column_name) AS "Número de Columnas",
    pg_size_pretty(pg_total_relation_size(quote_ident(t.table_schema)||'.'||quote_ident(t.table_name))) AS "Tamaño"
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

-- Listar todas las tablas con sus columnas
SELECT 
    t.table_name AS "Tabla",
    c.column_name AS "Columna",
    c.data_type AS "Tipo de Dato",
    c.is_nullable AS "Permite NULL",
    c.column_default AS "Valor por Defecto"
FROM 
    information_schema.tables t
JOIN 
    information_schema.columns c ON t.table_name = c.table_name
WHERE 
    t.table_schema = 'public'
    AND t.table_type = 'BASE TABLE'
ORDER BY 
    t.table_name, c.ordinal_position;

-- ============================================
-- 2. SQLITE (Base de datos local)
-- ============================================
-- Ejecutar en SQLite (backend/database/mantenimientos.db)

-- Listar todas las tablas
SELECT 
    name AS "Nombre de Tabla"
FROM 
    sqlite_master
WHERE 
    type = 'table'
    AND name NOT LIKE 'sqlite_%'
ORDER BY 
    name;

-- Listar todas las tablas con información detallada
SELECT 
    name AS "Nombre de Tabla",
    type AS "Tipo",
    sql AS "SQL de Creación"
FROM 
    sqlite_master
WHERE 
    type = 'table'
    AND name NOT LIKE 'sqlite_%'
ORDER BY 
    name;

-- Listar todas las tablas con número de filas
SELECT 
    m.name AS "Tabla",
    COUNT(*) AS "Número de Filas"
FROM 
    sqlite_master m
LEFT JOIN 
    (SELECT name FROM sqlite_master WHERE type = 'table') t ON m.name = t.name
WHERE 
    m.type = 'table'
    AND m.name NOT LIKE 'sqlite_%'
GROUP BY 
    m.name
ORDER BY 
    m.name;

-- Obtener información de columnas de una tabla específica (ejemplo: obras)
-- Reemplaza 'obras' con el nombre de la tabla que desees
PRAGMA table_info(obras);

-- Listar todas las tablas con sus índices
SELECT 
    m.name AS "Tabla",
    i.name AS "Índice",
    i.unique AS "Es Único"
FROM 
    sqlite_master m
LEFT JOIN 
    sqlite_master i ON m.name = i.tbl_name
WHERE 
    m.type = 'table'
    AND i.type = 'index'
    AND m.name NOT LIKE 'sqlite_%'
ORDER BY 
    m.name, i.name;

-- ============================================
-- 3. TABLAS ESPERADAS EN EL SISTEMA
-- ============================================

-- SUPABASE (PostgreSQL):
-- 1. obras
-- 2. historial_estados
-- 3. tramites
-- 4. movimientos_tramites
-- 5. historial_uploads

-- SQLITE (Local):
-- 1. obras
-- 2. historial_estados
-- 3. tramites
-- 4. movimientos_tramites

-- ============================================
-- 4. QUERY PARA VERIFICAR EXISTENCIA DE TABLAS
-- ============================================

-- En Supabase (PostgreSQL):
SELECT 
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'obras') 
        THEN '✓ obras existe'
        ELSE '✗ obras NO existe'
    END AS estado_obras,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'historial_estados') 
        THEN '✓ historial_estados existe'
        ELSE '✗ historial_estados NO existe'
    END AS estado_historial,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'tramites') 
        THEN '✓ tramites existe'
        ELSE '✗ tramites NO existe'
    END AS estado_tramites,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'movimientos_tramites') 
        THEN '✓ movimientos_tramites existe'
        ELSE '✗ movimientos_tramites NO existe'
    END AS estado_movimientos,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'historial_uploads') 
        THEN '✓ historial_uploads existe'
        ELSE '✗ historial_uploads NO existe'
    END AS estado_historial_uploads;

-- En SQLite:
SELECT 
    CASE 
        WHEN EXISTS (SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'obras') 
        THEN '✓ obras existe'
        ELSE '✗ obras NO existe'
    END AS estado_obras,
    CASE 
        WHEN EXISTS (SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'historial_estados') 
        THEN '✓ historial_estados existe'
        ELSE '✗ historial_estados NO existe'
    END AS estado_historial,
    CASE 
        WHEN EXISTS (SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'tramites') 
        THEN '✓ tramites existe'
        ELSE '✗ tramites NO existe'
    END AS estado_tramites,
    CASE 
        WHEN EXISTS (SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'movimientos_tramites') 
        THEN '✓ movimientos_tramites existe'
        ELSE '✗ movimientos_tramites NO existe'
    END AS estado_movimientos;

-- ============================================
-- 5. QUERY PARA CONTAR REGISTROS POR TABLA
-- ============================================

-- En Supabase (PostgreSQL):
SELECT 
    'obras' AS tabla,
    COUNT(*) AS total_registros
FROM obras
UNION ALL
SELECT 
    'historial_estados' AS tabla,
    COUNT(*) AS total_registros
FROM historial_estados
UNION ALL
SELECT 
    'tramites' AS tabla,
    COUNT(*) AS total_registros
FROM tramites
UNION ALL
SELECT 
    'movimientos_tramites' AS tabla,
    COUNT(*) AS total_registros
FROM movimientos_tramites
UNION ALL
SELECT 
    'historial_uploads' AS tabla,
    COUNT(*) AS total_registros
FROM historial_uploads
ORDER BY tabla;

-- En SQLite (ejecutar cada query por separado):
-- SELECT COUNT(*) AS total FROM obras;
-- SELECT COUNT(*) AS total FROM historial_estados;
-- SELECT COUNT(*) AS total FROM tramites;
-- SELECT COUNT(*) AS total FROM movimientos_tramites;
