# 🏗️ Estructura Monorepo - Sistema de Mantenimientos

## 📋 Concepto

Este proyecto utiliza una **estructura monorepo**, donde múltiples proyectos independientes coexisten en el mismo repositorio pero pueden desarrollarse y desplegarse por separado.

## 📂 Estructura del Proyecto

```
MantenimientoApp/
├── backend/              # 🔧 API REST (Node.js + Express)
│   ├── src/             # Código fuente
│   ├── database/        # Base de datos SQLite
│   ├── logs/           # Logs (gitignored)
│   ├── uploads/        # Archivos subidos (gitignored)
│   ├── package.json    # Dependencias del backend
│   └── README.md       # Documentación específica
│
├── web-admin/           # 🌐 Panel Web (React + TypeScript)
│   ├── src/            # Código fuente
│   ├── public/         # Archivos estáticos
│   ├── package.json    # Dependencias del web-admin
│   └── README.md       # Documentación específica
│
├── mobile-app/         # 📱 App Móvil (React Native + Expo)
│   ├── src/           # Código fuente
│   ├── assets/        # Recursos
│   ├── package.json   # Dependencias del mobile-app
│   └── README.md      # Documentación específica
│
├── docs/              # 📚 Documentación
│   ├── analisis/      # Análisis del proyecto
│   ├── guias/         # Guías de uso
│   └── ...
│
├── scripts/           # 🔧 Scripts de utilidad
│   ├── iniciar-servicios.ps1
│   └── reiniciar-servicios.ps1
│
├── package.json       # 📦 Configuración monorepo (raíz)
└── README.md          # 📖 Documentación principal
```

## 🎯 Ventajas del Monorepo

### ✅ **Independencia de Proyectos**
- Cada proyecto (`backend`, `web-admin`, `mobile-app`) tiene su propio `package.json`
- Pueden ejecutarse independientemente
- Dependencias separadas
- Versiones independientes

### ✅ **Desarrollo Separado**
- Equipos diferentes pueden trabajar en cada proyecto
- No hay interferencia entre proyectos
- Cada proyecto puede tener su propio ciclo de desarrollo

### ✅ **Compartir Código (Opcional)**
- Si es necesario, se pueden compartir utilidades comunes
- Configuraciones compartidas (como `.gitignore`)

### ✅ **Gestión Centralizada**
- Un solo repositorio para todo el sistema
- Scripts centralizados para iniciar todos los servicios
- Documentación unificada

## 🚀 Trabajar con Cada Proyecto

### Backend (Independiente)

```bash
cd backend
npm install
npm start          # Puerto 3001
npm run dev        # Con auto-reload
```

**Documentación**: Ver `backend/README.md`

### Web Admin (Independiente)

```bash
cd web-admin
npm install
npm start          # Puerto 3000
npm run build      # Build producción
```

**Documentación**: Ver `web-admin/README.md`

### Mobile App (Independiente)

```bash
cd mobile-app
npm install
npm start          # Expo
npm run android    # Android específico
npm run ios        # iOS específico
```

**Documentación**: Ver `mobile-app/README.md`

## 📦 Gestión del Monorepo

### Instalar Todas las Dependencias

```bash
# Opción 1: Desde la raíz (si usas workspaces)
npm install

# Opción 2: Manualmente en cada proyecto
npm run install:all

# Opción 3: Individualmente
cd backend && npm install
cd ../web-admin && npm install
cd ../mobile-app && npm install
```

### Iniciar Todos los Servicios

```bash
# Usando el script PowerShell
.\scripts\iniciar-servicios.ps1

# O manualmente en terminales separadas
npm run start:backend    # Terminal 1
npm run start:web        # Terminal 2
npm run start:mobile     # Terminal 3
```

## 🔗 Comunicación Entre Proyectos

### Backend → Web Admin / Mobile App
- **Protocolo**: HTTP REST API
- **URL Base**: `http://localhost:3001`
- **Endpoints**: Ver `docs/API_REFERENCE.md`

### Web Admin → Backend
- Configurado en: `web-admin/src/services/api.ts`
- Usa Axios para peticiones HTTP

### Mobile App → Backend
- Configurado en: `mobile-app/src/services/api.js`
- Usa Axios para peticiones HTTP
- Soporta sincronización offline

## 📝 Convenciones

### Nombres de Proyectos
- `backend` - API REST
- `web-admin` - Panel web
- `mobile-app` - Aplicación móvil

### Estructura de Carpetas
- Cada proyecto tiene su propia estructura
- No hay dependencias cruzadas de código
- Solo comunicación vía API

### Versionado
- Cada proyecto puede tener su propia versión
- Versión del monorepo en `package.json` raíz

## 🛠️ Scripts Disponibles (Raíz)

```json
{
  "install:all": "Instala dependencias en todos los proyectos",
  "start:backend": "Inicia el backend",
  "start:web": "Inicia el web-admin",
  "start:mobile": "Inicia el mobile-app",
  "dev:backend": "Backend en modo desarrollo",
  "build:web": "Build del web-admin",
  "test:backend": "Tests del backend",
  "test:web": "Tests del web-admin"
}
```

## 📚 Documentación

- **Principal**: `README.md` (raíz)
- **Backend**: `backend/README.md`
- **Web Admin**: `web-admin/README.md`
- **Mobile App**: `mobile-app/README.md`
- **API**: `docs/API_REFERENCE.md`
- **Arquitectura**: `docs/ARQUITECTURA.md`

## ✅ Checklist de Monorepo

- [x] Cada proyecto tiene su propio `package.json`
- [x] Cada proyecto puede ejecutarse independientemente
- [x] Documentación separada para cada proyecto
- [x] Scripts centralizados para gestión
- [x] `.gitignore` configurado correctamente
- [x] Sin dependencias cruzadas de código
- [x] Comunicación solo vía API

## 🎯 Resumen

Este monorepo permite:
- ✅ **Desarrollo independiente** de cada proyecto
- ✅ **Despliegue separado** si es necesario
- ✅ **Gestión centralizada** del código
- ✅ **Documentación organizada**
- ✅ **Scripts de utilidad** compartidos

Cada proyecto (`backend`, `web-admin`, `mobile-app`) es **completamente independiente** y puede ser desarrollado, probado y desplegado por separado, pero todos forman parte del mismo sistema.

---

*Última actualización: $(Get-Date -Format "yyyy-MM-dd")*

