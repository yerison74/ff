# 📱 Mobile App - Sistema de Mantenimientos

Aplicación móvil desarrollada con React Native y Expo para consulta de obras de mantenimiento.

## 🚀 Inicio Rápido

### Prerrequisitos
- Node.js 18+
- Expo CLI (`npm install -g @expo/cli`)
- Android Studio (para Android) o Xcode (para iOS)

### Instalación

```bash
cd mobile-app
npm install
```

### Ejecutar

```bash
# Iniciar Expo
npm start

# O específicamente para una plataforma
npm run android  # Android
npm run ios      # iOS
npm run web      # Web (desarrollo)
```

## 📂 Estructura

```
mobile-app/
├── src/
│   ├── screens/        # Pantallas de la app
│   ├── contexts/       # Contextos de React
│   └── services/       # Servicios API
├── assets/            # Imágenes y recursos
├── App.js             # Componente principal
└── package.json
```

## 🔗 Conexión con Backend

La app se conecta al backend en `http://localhost:3001` (desarrollo).

Para dispositivos físicos o emuladores, ajusta la URL en:
- `src/services/api.js`

## 📱 Funcionalidades

- ✅ Búsqueda de obras por código/nombre
- ✅ Lista de mantenimientos con filtros
- ✅ Detalles de cada obra
- ✅ Sincronización offline (AsyncStorage)

## 🛠️ Tecnologías

- React Native
- Expo
- React Navigation
- AsyncStorage
- Axios

## 📝 Notas

Este proyecto es **independiente** del web-admin y puede desarrollarse por separado.

---

Para más información, consulta la [documentación principal](../../README.md).

