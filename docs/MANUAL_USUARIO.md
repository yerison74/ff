# Manual de Usuario

## Introducción

El Sistema de Gestión de Mantenimientos es una aplicación completa que permite:

- **App Móvil**: Consultar y gestionar obras desde dispositivos móviles
- **Panel Web**: Administrar datos y cargar archivos XML masivamente
- **Backend API**: Servicio central que maneja todos los datos

## App Móvil

### Pantalla Principal

La pantalla principal muestra una lista de todas las obras de mantenimiento.

#### Funcionalidades:

1. **Búsqueda**: Usa la barra de búsqueda para encontrar obras por:
   - Nombre de la obra
   - Código de la obra
   - Responsable

2. **Filtros**: Puedes filtrar por estado de la obra

3. **Sincronización**: Desliza hacia abajo para actualizar los datos

4. **Navegación**: Toca cualquier obra para ver sus detalles

### Pantalla de Detalles

Muestra información completa de una obra:

- **Información General**: Código, nombre, responsable
- **Fechas**: Inicio, fin estimado
- **Estado Actual**: Con indicador de color
- **Descripción**: Detalles de la obra
- **Fechas del Sistema**: Cuándo fue creada y actualizada

#### Cambiar Estado

1. Toca el botón "Cambiar Estado"
2. Selecciona el nuevo estado
3. Agrega observaciones (opcional)
4. Confirma el cambio

### Estados de Obras

- **🟠 Pendiente**: Obra programada, no iniciada
- **🔵 En Progreso**: Obra en ejecución
- **🟢 Completado**: Obra finalizada
- **🔴 Cancelado**: Obra cancelada
- **🟣 Pausado**: Obra temporalmente detenida

## Panel Web de Administración

### Dashboard

El dashboard proporciona una vista general del sistema:

- **Estadísticas**: Total de obras y distribución por estado
- **Obras Próximas a Vencer**: Obras que vencen en los próximos 7 días
- **Gráficos**: Visualización de datos

### Gestión de Obras

#### Lista de Obras

- **Búsqueda**: Busca por nombre, código o responsable
- **Filtros**: Filtra por estado, responsable, fechas
- **Paginación**: Navega entre páginas de resultados
- **Acciones**: Ver detalles, editar, eliminar

#### Acciones Disponibles

1. **Ver Detalles**: Información completa de la obra
2. **Editar**: Modificar información de la obra
3. **Eliminar**: Eliminar obra del sistema
4. **Cambiar Estado**: Actualizar estado de la obra

### Carga de Archivos XML

#### Subir Archivo

1. **Descargar Plantilla**: Obtén el formato correcto del archivo
2. **Preparar Archivo**: Crea tu archivo XML siguiendo la plantilla
3. **Subir Archivo**: Arrastra y suelta o selecciona el archivo
4. **Procesar**: El sistema procesará automáticamente el archivo
5. **Revisar Resultados**: Verifica cuántas obras se cargaron correctamente

#### Formato del Archivo XML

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
</mantenimientos>
```

#### Campos Requeridos

- `codigo`: Código único de la obra
- `nombre`: Nombre descriptivo de la obra
- `estado`: Estado actual de la obra

#### Campos Opcionales

- `fecha_inicio`: Fecha de inicio (YYYY-MM-DD)
- `fecha_fin_estimada`: Fecha de fin estimada (YYYY-MM-DD)
- `responsable`: Persona responsable de la obra
- `descripcion`: Descripción detallada de la obra

## Flujo de Trabajo Recomendado

### 1. Configuración Inicial

1. **Cargar Datos**: Usa el panel web para cargar el archivo XML inicial
2. **Verificar Datos**: Revisa que todas las obras se cargaron correctamente
3. **Configurar Usuarios**: Asigna responsables a las obras

### 2. Uso Diario

1. **Consulta en Móvil**: Los técnicos consultan obras desde la app móvil
2. **Actualización de Estados**: Cambian el estado de las obras según el progreso
3. **Seguimiento**: Los supervisores monitorean el progreso desde el panel web

### 3. Mantenimiento

1. **Carga Masiva**: Actualiza datos masivamente con archivos XML
2. **Respaldo**: Exporta datos regularmente
3. **Monitoreo**: Revisa estadísticas y reportes

## Consejos de Uso

### Para Técnicos (App Móvil)

- **Sincroniza regularmente**: Desliza hacia abajo para actualizar datos
- **Busca eficientemente**: Usa códigos de obra para búsquedas rápidas
- **Actualiza estados**: Mantén el estado actualizado para mejor seguimiento
- **Agrega observaciones**: Incluye notas al cambiar estados

### Para Administradores (Panel Web)

- **Prepara archivos XML**: Usa la plantilla para evitar errores
- **Valida antes de cargar**: Revisa el formato del archivo XML
- **Monitorea el dashboard**: Revisa estadísticas regularmente
- **Gestiona usuarios**: Asigna responsables apropiados

### Para Supervisores

- **Usa filtros**: Filtra por estado, responsable o fechas
- **Revisa vencimientos**: Monitorea obras próximas a vencer
- **Genera reportes**: Usa las estadísticas para tomar decisiones

## Solución de Problemas

### App Móvil

**Problema**: No se cargan los datos
- **Solución**: Verifica la conexión a internet y sincroniza

**Problema**: Error al cambiar estado
- **Solución**: Verifica que el nuevo estado sea diferente al actual

### Panel Web

**Problema**: Error al subir archivo XML
- **Solución**: Verifica el formato del archivo y el tamaño (máx. 10MB)

**Problema**: No se muestran las obras
- **Solución**: Verifica la conexión con el backend

### Backend

**Problema**: Error 500 en la API
- **Solución**: Revisa los logs en `backend/logs/error.log`

## Contacto y Soporte

Para soporte técnico o reportar problemas:

1. Revisa la documentación técnica
2. Consulta los logs del sistema
3. Contacta al administrador del sistema

## Actualizaciones Futuras

### Funcionalidades Planificadas

- **Autenticación**: Login de usuarios
- **Notificaciones Push**: Alertas automáticas
- **Reportes Avanzados**: Gráficos y análisis
- **Integración**: APIs externas
- **Backup Automático**: Respaldo de datos












