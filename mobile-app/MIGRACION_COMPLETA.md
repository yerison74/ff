# ✅ Migración de Expo a React Native CLI - COMPLETADA

## Cambios Realizados

### 1. **Archivos JavaScript/TypeScript**
- ✅ `index.js`: Cambiado de `registerRootComponent` (Expo) a `AppRegistry.registerComponent` (React Native)
- ✅ `App.js`: Reemplazado `expo-status-bar` por `StatusBar` de `react-native`
- ✅ `app.json`: Simplificado para React Native CLI (solo `name`, `displayName`, `version`)

### 2. **package.json**
- ✅ Eliminadas dependencias de Expo (`expo`, `expo-status-bar`)
- ✅ Actualizados scripts:
  - `start`: `react-native start`
  - `android`: `react-native run-android`
  - `android:clean`: Limpia y ejecuta Android
- ✅ Agregadas dependencias de desarrollo necesarias para React Native CLI

### 3. **metro.config.js**
- ✅ Actualizado para usar `@react-native/metro-config` en lugar de `expo/metro-config`
- ✅ Mantiene la configuración del monorepo (blockList para ignorar otros directorios)

### 4. **Archivos Android Nativos**

#### `MainActivity.kt`
- ✅ Eliminado `expo.modules.ReactActivityDelegateWrapper`
- ✅ Cambiado `getMainComponentName()` de `"main"` a `"mantenimientos"` (nombre del app)
- ✅ Simplificado `createReactActivityDelegate()` para usar solo `DefaultReactActivityDelegate`

#### `MainApplication.kt`
- ✅ Eliminado `expo.modules.ReactNativeHostWrapper`
- ✅ Eliminado `expo.modules.ApplicationLifecycleDispatcher`
- ✅ Cambiado `getJSMainModuleName()` de `".expo/.virtual-metro-entry"` a `"index"`
- ✅ Simplificado para usar directamente `DefaultReactNativeHost`

#### `build.gradle` (app)
- ✅ Eliminada referencia a `expo/scripts/resolveAppEntry`
- ✅ Eliminado `cliFile` y `bundleCommand` de Expo
- ✅ Configurado `entryFile` directamente a `../../index.js`
- ✅ Eliminadas dependencias condicionales de Expo (GIF, WebP)
- ✅ Agregadas dependencias directas de Fresco para imágenes

#### `build.gradle` (root)
- ✅ Eliminado plugin `expo-root-project`

#### `settings.gradle`
- ✅ Eliminado plugin `expo-autolinking-settings`
- ✅ Eliminadas referencias a `expo-modules-autolinking`
- ✅ Simplificado para usar solo autolinking de React Native

#### `AndroidManifest.xml`
- ✅ Eliminados meta-data de Expo Updates
- ✅ Cambiado theme de `Theme.App.SplashScreen` a `AppTheme`

## Próximos Pasos

### 1. Instalar Dependencias
```bash
cd mobile-app
npm install
```

### 2. Limpiar Caché
```bash
# Limpiar caché de Metro
npm start -- --reset-cache

# O limpiar completamente
rm -rf node_modules
npm install
```

### 3. Ejecutar la App
```bash
# Iniciar Metro Bundler
npm start

# En otra terminal, ejecutar Android
npm run android
```

### 4. Si hay Errores

#### Error: "Module not found"
- Verifica que todas las dependencias estén instaladas
- Ejecuta `npm install` nuevamente

#### Error: "Cannot find module 'expo'"
- Asegúrate de haber eliminado todas las importaciones de Expo
- Busca en el código: `grep -r "expo" src/`

#### Error de Build en Android
- Limpia el build de Android:
  ```bash
  cd android
  ./gradlew clean
  cd ..
  npm run android
  ```

## Archivos que Pueden Necesitar Ajustes

Si encuentras errores, verifica estos archivos:
- `babel.config.js` - Debe usar `@react-native/babel-preset`
- Cualquier importación de `expo-*` en el código fuente
- Configuración de iconos y splash screen (ahora se manejan nativamente)

## Ventajas de la Migración

✅ **Mejor rendimiento**: Sin capa adicional de Expo
✅ **Control total**: Acceso directo a APIs nativas
✅ **Builds más rápidos**: Menos dependencias
✅ **Compatibilidad**: Funciona con cualquier librería de React Native

## Notas Importantes

- La app ahora es un proyecto React Native puro
- Ya no puedes usar Expo Go para probar
- Debes usar un emulador o dispositivo físico
- Los comandos `expo` ya no funcionan, usa `react-native` o `npm run`






