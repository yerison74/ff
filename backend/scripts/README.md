# Scripts de Utilidad

## Limpiar Base de Datos

Este script elimina todos los datos de la base de datos pero mantiene la estructura de las tablas.

### Uso:

```bash
# Opción 1: Usando npm script
npm run clean-db

# Opción 2: Ejecutando directamente
node scripts/limpiar-db.js
```

### ¿Qué hace?

- Elimina todos los registros de la tabla `obras`
- Elimina todos los registros de la tabla `historial_estados`
- Mantiene la estructura de las tablas intacta
- La base de datos queda lista para nuevas pruebas

### ⚠️ Advertencia

Este script **elimina permanentemente** todos los datos. Úsalo solo cuando quieras:
- Realizar pruebas con datos nuevos
- Resetear la base de datos para desarrollo
- Preparar el sistema para una nueva carga de datos

### Después de limpiar

1. Reinicia el servidor backend si está corriendo
2. Sube tu archivo Excel/XML con los datos
3. Verifica que los datos se carguen correctamente con los IDs del archivo






