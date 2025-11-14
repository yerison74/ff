# 🔧 Backend API - Sistema de Mantenimientos

API REST desarrollada con Node.js y Express para gestión de obras de mantenimiento.

## 🚀 Inicio Rápido

### Prerrequisitos
- Node.js 18+
- npm

### Instalación

```bash
cd backend
npm install
```

### Configuración

1. Copiar `env.example` a `.env`:
```bash
cp env.example .env
```

2. Editar `.env` con tus configuraciones (opcional en desarrollo)

### Ejecutar

```bash
# Modo producción
npm start

# Modo desarrollo (con auto-reload)
npm run dev
```

El servidor se ejecutará en `http://localhost:3001`

## 📂 Estructura

```
backend/
├── src/
│   ├── controllers/    # Controladores
│   ├── models/         # Modelos de datos
│   ├── routes/         # Rutas API
│   ├── services/       # Lógica de negocio
│   ├── middleware/     # Middlewares
│   ├── utils/          # Utilidades
│   ├── app.js          # Configuración Express
│   └── server.js       # Servidor principal
├── database/           # Base de datos SQLite
├── logs/               # Logs (gitignored)
├── uploads/            # Archivos subidos (gitignored)
└── package.json
```

## 🔗 Endpoints Principales

- `GET /api/mantenimientos` - Lista todas las obras
- `GET /api/mantenimientos/search?q=query` - Búsqueda
- `GET /api/mantenimientos/:id` - Detalle de obra
- `POST /api/upload/xml` - Carga archivo XML
- `GET /api/stats` - Estadísticas
- `GET /health` - Health check

## 🗄️ Base de Datos

- SQLite (desarrollo)
- Se crea automáticamente al iniciar
- Ubicación: `database/mantenimientos.db`

## 🛠️ Tecnologías

- Node.js
- Express
- SQLite3
- Multer (uploads)
- XML2JS
- Winston (logging)

## 📝 Notas

Este proyecto es **independiente** y puede ejecutarse por separado.

---

Para más información, consulta la [documentación principal](../../README.md).

