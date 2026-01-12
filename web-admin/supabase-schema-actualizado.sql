-- Script SQL para actualizar el esquema de Supabase
-- Ejecutar en Supabase SQL Editor

-- Agregar columna id_obra (OB-0001, MT-0001) si no existe
ALTER TABLE obras 
ADD COLUMN IF NOT EXISTS id_obra VARCHAR(10) UNIQUE;

-- Crear índice para búsquedas rápidas por id_obra
CREATE INDEX IF NOT EXISTS idx_obras_id_obra ON obras(id_obra);

-- Actualizar comentarios para claridad
COMMENT ON COLUMN obras.id IS 'ID auto-incrementado de Supabase (clave primaria)';
COMMENT ON COLUMN obras.id_obra IS 'ID de la obra (formato: OB-0001 o MT-0001)';
COMMENT ON COLUMN obras.codigo IS 'Código de contrato (formato: número con guion, ej: 123-456)';

-- Si ya hay datos, puedes migrar codigo a id_obra si codigo tiene formato OB-XXXX o MT-XXXX
-- UPDATE obras SET id_obra = codigo WHERE codigo ~ '^(OB|MT)-\d{4}$';
