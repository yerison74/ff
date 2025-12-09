# 📱 Mobile App - Sistema de Mantenimientos

Aplicación móvil desarrollada con **React Native** y **Expo** para consulta de obras de mantenimiento.

## 🚀 Inicio Rápido

### Prerrequisitos

- **Node.js** 18+ ([Descargar](https://nodejs.org/))
- **Expo CLI** (opcional, se usa npx): `npm install -g @expo/cli`
- **Android Studio** (para emulador Android) o dispositivo físico
- **Backend API** corriendo en `http://localhost:3001`

### Instalación

```bash
cd mobile-app
npm install
```

### Ejecutar

#### Opción 1: Modo Desarrollo (Recomendado)
```bash
npm start
# Luego presiona:
# - 'a' para Android
# - 'w' para Web (navegador)
# - 'i' para iOS (solo Mac)
```

#### Opción 2: Directo a Android
```bash
npm run android
```

#### Opción 3: Con Cache Limpio (si hay problemas)
```bash
npm run start:clean
```

## 📂 Estructura del Proyecto

```
mobile-app/
├── src/
│   ├── screens/           # Pantallas de la aplicación
│   │   ├── HomeScreen.js      # Lista de obras
│   │   └── DetallesScreen.js  # Detalles de obra
│   ├── contexts/          # Contextos de React
│   │   └── MantenimientosContext.js
│   └── services/          # Servicios API
│       └── api.js            # Configuración y llamadas API
├── assets/                # Imágenes y recursos
├── App.js                 # Componente principal
├── app.json               # Configuración de Expo
├── metro.config.js        # Configuración de Metro Bundler
└── package.json           # Dependencias
```

## 🔗 Conexión con Backend

La app se conecta automáticamente al backend según la plataforma:

- **Emulador Android**: `http://10.0.2.2:3001/api`
- **Dispositivo Físico**: Necesitas usar la IP de tu máquina
- **Web**: `http://localhost:3001/api`

### Configurar para Dispositivo Físico

1. Encuentra tu IP local:
   ```bash
   # Windows
   ipconfig
   
   # Mac/Linux
   ifconfig
   ```

2. Edita `src/services/api.js` y cambia la URL:
   ```javascript
   const API_BASE_URL = 'http://TU_IP:3001/api';
   // Ejemplo: 'http://192.168.1.100:3001/api'
   ```

## 📱 Funcionalidades

- ✅ **Consulta de Obras**: Lista completa de mantenimientos
- ✅ **Búsqueda**: Por código o nombre de obra
- ✅ **Detalles**: Información completa de cada obra
- ✅ **Filtros**: Por estado y responsable
- ✅ **Modo Offline**: Cache local con AsyncStorage
- ✅ **Solo Lectura**: No permite editar, eliminar o subir obras

## 🛠️ Tecnologías

- **React Native** 0.76.5
- **Expo** 54.0.13
- **React Navigation** 7.x
- **AsyncStorage** - Almacenamiento local
- **Axios** - Cliente HTTP

## 🔧 Solución de Problemas

### Error: "PlatformConstants could not be found"
```bash
npm run start:clean
# O manualmente:
rm -rf .expo .metro node_modules/.cache
npm start -c
```

### Error: "Cannot connect to backend"
1. Verifica que el backend esté corriendo: `http://localhost:3001/health`
2. Para emulador, usa `10.0.2.2` en lugar de `localhost`
3. Para dispositivo físico, usa la IP de tu máquina

### Error: "Port already in use"
```bash
# Cambia el puerto
npx expo start --port 8082
```

### La app se queda en pantalla de carga
- Verifica la consola de Expo para ver errores
- La app usa datos simulados si el backend no responde
- Revisa los logs en la ventana de PowerShell

### Limpiar todo y empezar de nuevo
```bash
# Limpiar cache y dependencias
rm -rf node_modules .expo .metro
npm install
npm start -c
```

## 📝 Scripts Disponibles

- `npm start` - Inicia Expo (modo desarrollo)
- `npm run android` - Inicia directamente en Android
- `npm run start:clean` - Inicia con cache limpio
- `npm run web` - Inicia en navegador web

## 🎯 Recomendaciones

### Para Desarrollo
- Usa **Expo Web** (`npm start` → `w`) para desarrollo rápido
- Usa **Expo Go** en tu teléfono para pruebas reales
- Usa **Emulador Android** para pruebas completas

### Para Producción
- Genera APK: `eas build --platform android`
- O usa: `expo build:android` (deprecated, usar EAS)

## 📚 Documentación

- [Expo Docs](https://docs.expo.dev/)
- [React Native Docs](https://reactnative.dev/)
- [React Navigation](https://reactnavigation.org/)

---

**Nota**: Esta app está configurada como **solo lectura**. Todas las operaciones de escritura (crear, editar, eliminar) se realizan desde la Web Admin.
