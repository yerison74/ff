# Sistema de Gestión de Mantenimientos

## Descripción del Proyecto

Sistema completo para la gestión de mantenimientos que incluye:
- **App Móvil**: Búsqueda y visualización de estados de obras
- **Backend API**: Servicio REST para gestión de datos
- **Panel Web**: Administración y carga masiva de datos XML
- **Base de Datos**: Almacenamiento optimizado para consultas rápidas

## Arquitectura del Sistema (Monorepo)

Este proyecto utiliza una **estructura monorepo** donde cada componente es independiente pero forma parte del mismo sistema.

```
MantenimientoApp/
├── backend/            # 🔧 Node.js + Express API (Puerto 3001)
├── web-admin/          # 🌐 React + TypeScript Panel Web (Puerto 3000)
├── mobile-app/         # 📱 React Native + Expo App Móvil
├── docs/              # 📚 Documentación técnica
└── scripts/            # 🔧 Scripts de utilidad
```

**Cada proyecto es independiente** y puede desarrollarse por separado. Ver [ESTRUCTURA_MONOREPO.md](docs/ESTRUCTURA_MONOREPO.md) para más detalles.

## Tecnologías Utilizadas

### Frontend Móvil
- React Native
- Expo
- React Navigation
- AsyncStorage

### Backend
- Node.js
- Express.js
- Multer (upload de archivos)
- XML2JS (procesamiento XML)
- SQLite/PostgreSQL

### Panel Web
- React
- Material-UI
- Axios

## Funcionalidades Principales

### App Móvil
- ✅ Búsqueda de obras por nombre/código
- ✅ Lista de mantenimientos con filtros
- ✅ Detalles de estado de cada obra
- ✅ Sincronización offline

### Panel Web
- ✅ Carga masiva de archivos XML
- ✅ Gestión de datos
- ✅ Monitoreo del sistema

## 🚀 Inicio Rápido

### Opción 1: Script Automatizado (Recomendado)

Para iniciar todos los servicios automáticamente en Windows:

```powershell
cd MantenimientoApp
.\scripts\iniciar-servicios.ps1
```

Este script iniciará:
- **Backend API** en el puerto 3001
- **Web Admin** en el puerto 3000
- **Mobile App** con Expo

### Opción 2: Inicio Manual

#### Prerrequisitos
- Node.js 18+
- npm/yarn
- Expo CLI (`npm install -g @expo/cli`)

#### Configuración del Backend
```bash
cd backend
npm install
npm start
```

#### Configuración del Panel Web
```bash
cd web-admin
npm install
npm start
```

#### Configuración de la App Móvil
```bash
cd mobile-app
npm install
npx expo start
```

> **Nota:** Para más detalles, consulta:
> - [Guía de Inicio Completo](docs/guias/INICIO_COMPLETO.md)
> - [Estructura Monorepo](docs/ESTRUCTURA_MONOREPO.md)
> - [README del Backend](backend/README.md)
> - [README del Web Admin](web-admin/README.md)
> - [README del Mobile App](mobile-app/README.md)

## Estructura de Datos XML

El sistema espera archivos XML con la siguiente estructura:

```xml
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

## API Endpoints

### Mantenimientos
- `GET /api/mantenimientos` - Lista todos los mantenimientos
- `GET /api/mantenimientos/search?q=query` - Búsqueda
- `GET /api/mantenimientos/:id` - Detalle de mantenimiento

### Administración
- `POST /api/upload/xml` - Carga archivo XML
- `GET /api/stats` - Estadísticas del sistema

## Contribución

1. Fork el proyecto
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## Licencia

MIT License

