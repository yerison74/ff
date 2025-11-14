# 🚀 Guía de Inicio Completo - Sistema de Mantenimientos

Esta guía te ayudará a iniciar tanto el servidor backend como la aplicación web de administración simultáneamente.

## 📋 Prerrequisitos

- **Node.js** (versión 18.0.0 o superior)
- **npm** (incluido con Node.js)
- **Git** (opcional, para clonar el repositorio)

## 🏗️ Estructura del Proyecto

```
MantenimientoApp/
├── backend/          # Servidor API (Puerto 3001)
├── web-admin/        # Aplicación web React (Puerto 3000)
├── mobile-app/       # Aplicación móvil React Native
└── database/         # Base de datos SQLite
```

## ⚡ Inicio Rápido

### ⭐ Opción 1: Script Automatizado (Recomendado)

Para iniciar **todos los servicios** (Backend, Web Admin y Mobile App) automáticamente:

#### Windows (PowerShell)
```powershell
cd MantenimientoApp
.\iniciar-servicios.ps1
```

Este script:
- ✅ Detiene servicios anteriores si existen
- ✅ Inicia Backend (puerto 3001)
- ✅ Inicia Web Admin (puerto 3000)
- ✅ Inicia Mobile App (Expo)
- ✅ Verifica que todos los servicios estén funcionando

Se abrirán 3 ventanas de PowerShell, una para cada servicio.

### Opción 2: Iniciar Todo Manualmente

#### 1. Terminal 1 - Backend
```bash
# Navegar al directorio backend
cd MantenimientoApp/backend

# Instalar dependencias (solo la primera vez)
npm install

# Iniciar el servidor backend
npm start
```

#### 2. Terminal 2 - Web Admin
```bash
# Navegar al directorio web-admin
cd MantenimientoApp/web-admin

# Instalar dependencias (solo la primera vez)
npm install

# Iniciar la aplicación web
npm start
```

#### 3. Terminal 3 - Mobile App (Opcional)
```bash
# Navegar al directorio mobile-app
cd MantenimientoApp/mobile-app

# Instalar dependencias (solo la primera vez)
npm install

# Iniciar Expo
npx expo start
```

## 🔧 Configuración Inicial

### 1. Archivo de Entorno (.env)
El archivo `.env` ya está creado en el backend con la configuración por defecto:

```env
PORT=3001
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:19006
LOG_LEVEL=info
DB_PATH=./database/mantenimientos.db
```

### 2. Base de Datos
La base de datos SQLite se crea automáticamente al iniciar el backend por primera vez.

## 🌐 URLs de Acceso

Una vez iniciados ambos servicios:

- **Aplicación Web**: http://localhost:3000
- **API Backend**: http://localhost:3001
- **Health Check**: http://localhost:3001/health
- **API Docs**: http://localhost:3001 (endpoint raíz)

## 📊 Verificación del Estado

### Backend
```bash
# Verificar que el puerto 3001 esté en uso
netstat -an | findstr :3001

# Probar la API
curl http://localhost:3001/health
```

### Web Admin
```bash
# Verificar que el puerto 3000 esté en uso
netstat -an | findstr :3000

# La aplicación se abrirá automáticamente en el navegador
```

## 🚨 Solución de Problemas

### Error: "Cannot find module"
```bash
# Asegúrate de estar en el directorio correcto
cd MantenimientoApp/backend
# o
cd MantenimientoApp/web-admin

# Instala las dependencias
npm install
```

### Error: "Port already in use"
```bash
# Encuentra el proceso que usa el puerto
netstat -ano | findstr :3001
netstat -ano | findstr :3000

# Termina el proceso (reemplaza PID con el número del proceso)
taskkill /PID <PID> /F
```

### Error: "Database connection failed"
```bash
# Verifica que el directorio database existe
cd MantenimientoApp/backend
mkdir database  # Si no existe
```

### Error: "ERR_CONNECTION_REFUSED"
- Verifica que el backend esté ejecutándose en el puerto 3001
- Asegúrate de que no haya firewall bloqueando la conexión
- Revisa la consola del backend para errores

## 📝 Comandos Útiles

### Desarrollo
```bash
# Backend en modo desarrollo (con auto-reload)
cd MantenimientoApp/backend
npm run dev

# Web admin en modo desarrollo
cd MantenimientoApp/web-admin
npm start
```

### Producción
```bash
# Backend en modo producción
cd MantenimientoApp/backend
NODE_ENV=production npm start

# Web admin build para producción
cd MantenimientoApp/web-admin
npm run build
```

## 🔄 Flujo de Trabajo Recomendado

1. **Iniciar Backend** primero (puerto 3001)
2. **Esperar** 3-5 segundos para que se inicialice la base de datos
3. **Iniciar Web Admin** (puerto 3000)
4. **Verificar** que ambos servicios estén funcionando
5. **Abrir** http://localhost:3000 en el navegador

## 📱 Funcionalidades Disponibles

Una vez iniciado el sistema completo:

- ✅ **Gestión de Obras**: Crear, editar, eliminar obras
- ✅ **Carga de Datos**: Subir archivos XML con datos de obras
- ✅ **Estadísticas**: Dashboard con métricas y gráficos
- ✅ **Búsqueda**: Filtrar obras por código, nombre, estado
- ✅ **Estados**: Cambiar estados de obras con historial

## 🆘 Soporte

Si encuentras problemas:

1. Revisa los logs en la consola del backend
2. Verifica que ambos puertos estén disponibles
3. Asegúrate de que las dependencias estén instaladas
4. Consulta la documentación en `/docs/`

---

**¡Listo!** 🎉 Ahora tienes el sistema completo ejecutándose. Puedes comenzar a subir archivos XML y gestionar tus obras de mantenimiento.

