# Guía de Instalación y Configuración

## Prerrequisitos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** 18.0.0 o superior
- **npm** 8.0.0 o superior
- **Git** (opcional, para control de versiones)
- **Expo CLI** (para la app móvil): `npm install -g @expo/cli`

## Instalación del Proyecto

### 1. Clonar o descargar el proyecto

```bash
# Si tienes Git
git clone <url-del-repositorio>
cd MantenimientoApp

# O simplemente descargar y extraer el archivo ZIP
```

### 2. Configurar el Backend

```bash
cd backend

# Instalar dependencias
npm install

# Crear archivo de configuración
copy env.example .env

# Editar el archivo .env con tus configuraciones
# PORT=3001
# NODE_ENV=development
# ALLOWED_ORIGINS=http://localhost:3000,http://localhost:19006

# Crear directorios necesarios
mkdir logs uploads database

# Iniciar el servidor
npm run dev
```

El backend estará disponible en `http://localhost:3001`

### 3. Configurar la App Móvil

```bash
cd mobile-app

# Instalar dependencias
npm install

# Iniciar el servidor de desarrollo
npx expo start
```

Para probar en dispositivo:
- Instala la app **Expo Go** en tu teléfono
- Escanea el código QR que aparece en la terminal
- O usa un emulador de Android/iOS

### 4. Configurar el Panel Web

```bash
cd web-admin

# Instalar dependencias
npm install

# Iniciar el servidor de desarrollo
npm start
```

El panel web estará disponible en `http://localhost:3000`

## Configuración de Base de Datos

El sistema utiliza SQLite como base de datos por defecto. La base de datos se crea automáticamente al iniciar el backend.

### Ubicación de la Base de Datos

- **Archivo**: `backend/database/mantenimientos.db`
- **Esquema**: Se crea automáticamente al iniciar el servidor

### Estructura de Tablas

```sql
-- Tabla principal de obras
CREATE TABLE obras (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo VARCHAR(50) UNIQUE NOT NULL,
    nombre VARCHAR(255) NOT NULL,
    estado VARCHAR(50) NOT NULL,
    fecha_inicio DATE,
    fecha_fin_estimada DATE,
    responsable VARCHAR(100),
    descripcion TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de historial de estados
CREATE TABLE historial_estados (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    obra_id INTEGER NOT NULL,
    estado_anterior VARCHAR(50),
    estado_nuevo VARCHAR(50) NOT NULL,
    fecha_cambio DATETIME DEFAULT CURRENT_TIMESTAMP,
    usuario VARCHAR(100),
    observaciones TEXT,
    FOREIGN KEY (obra_id) REFERENCES obras (id)
);
```

## Configuración de Entornos

### Desarrollo

1. **Backend**: Puerto 3001
2. **Panel Web**: Puerto 3000
3. **App Móvil**: Puerto 19006 (Expo)

### Producción

1. Configurar variables de entorno
2. Usar base de datos PostgreSQL (recomendado)
3. Configurar HTTPS
4. Configurar proxy reverso (Nginx)

## Verificación de la Instalación

### 1. Verificar Backend

```bash
curl http://localhost:3001/health
```

Respuesta esperada:
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 123.456
}
```

### 2. Verificar Panel Web

Abrir `http://localhost:3000` en el navegador. Deberías ver la interfaz de administración.

### 3. Verificar App Móvil

- Ejecutar `npx expo start`
- Escanear QR con Expo Go
- La app debería cargar correctamente

## Solución de Problemas

### Error: Puerto en uso

```bash
# Encontrar proceso usando el puerto
netstat -ano | findstr :3001

# Terminar proceso
taskkill /PID <PID> /F
```

### Error: Módulos no encontrados

```bash
# Limpiar cache de npm
npm cache clean --force

# Reinstalar dependencias
rm -rf node_modules package-lock.json
npm install
```

### Error: Base de datos bloqueada

```bash
# Verificar permisos de archivo
# Asegurarse de que no hay otros procesos usando la BD
```

### Error: CORS en desarrollo

Verificar que `ALLOWED_ORIGINS` en `.env` incluya:
- `http://localhost:3000` (Panel Web)
- `http://localhost:19006` (Expo)

## Comandos Útiles

### Backend

```bash
# Desarrollo
npm run dev

# Producción
npm start

# Ver logs
tail -f logs/combined.log
```

### App Móvil

```bash
# Desarrollo
npx expo start

# Build para Android
npx expo build:android

# Build para iOS
npx expo build:ios
```

### Panel Web

```bash
# Desarrollo
npm start

# Build para producción
npm run build

# Servir build
npx serve -s build
```

## Próximos Pasos

1. **Configurar autenticación** (JWT)
2. **Implementar notificaciones push**
3. **Agregar más filtros de búsqueda**
4. **Implementar reportes avanzados**
5. **Configurar backup automático de BD**












