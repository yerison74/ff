# 📱 Instrucciones para Proyecto Nativo Android

## ✅ Carpetas Nativas Generadas

Las carpetas `android/` e `ios/` han sido generadas usando `expo prebuild`. Estas carpetas contienen el código nativo necesario para ejecutar la app como un proyecto Android/iOS completo.

## 🚀 Formas de Ejecutar

### Opción 1: Expo Go (Managed Workflow) - MÁS SIMPLE

**No requiere las carpetas nativas, funciona con Expo Go**

```bash
npm start
# Presiona 'a' para Android
# O escanea QR con Expo Go
```

**Ventajas:**
- ✅ No requiere compilación
- ✅ Más rápido
- ✅ Funciona en dispositivo físico fácilmente

**Desventajas:**
- ⚠️ Algunos módulos nativos pueden no estar disponibles
- ⚠️ Requiere Expo Go instalado

---

### Opción 2: Development Build (Bare Workflow) - RECOMENDADO

**Usa las carpetas nativas generadas**

```bash
# Primero, asegúrate de tener las carpetas nativas
npm run prebuild

# Luego ejecuta
npm run android
```

**Ventajas:**
- ✅ Acceso completo a módulos nativos
- ✅ Más control sobre la configuración
- ✅ Mejor para producción

**Requisitos:**
- Android Studio instalado
- Emulador Android corriendo O dispositivo físico conectado

---

## 🔧 Comandos Disponibles

### Generar/Regenerar Carpetas Nativas

```bash
# Generar carpetas nativas
npm run prebuild

# Regenerar limpiando las anteriores
npm run prebuild:clean
```

### Ejecutar en Android

```bash
# Con carpetas nativas (bare workflow)
npm run android

# Con Expo Go (managed workflow)
npm run android:expo
```

### Limpiar

```bash
# Limpiar carpetas nativas
npm run clean:native

# Limpiar todo
npm run clean:all
```

---

## 📁 Estructura del Proyecto Ahora

```
mobile-app/
├── android/              # ← GENERADA (código nativo Android)
│   ├── app/
│   ├── build.gradle
│   └── ...
├── ios/                  # ← Se genera si necesitas iOS
├── src/                  # Código fuente React Native
├── assets/               # Recursos
├── App.js
├── app.json
└── package.json
```

---

## ⚠️ Importante

### Las carpetas `android/` e `ios/` son GENERADAS

- **NO edites manualmente** los archivos dentro de `android/` a menos que sepas lo que haces
- Los cambios en `app.json` se reflejan al ejecutar `prebuild`
- Si necesitas cambios nativos, edita `app.json` y ejecuta `prebuild:clean`

### Git

Las carpetas nativas están en `.gitignore` por defecto, pero puedes incluirlas si quieres versionarlas:

```gitignore
# Descomenta estas líneas si quieres versionar las carpetas nativas
# /android
# /ios
```

---

## 🐛 Solución de Problemas

### Error: "Module not found" o "PlatformConstants"

**Solución:**
```bash
# Regenera las carpetas nativas
npm run prebuild:clean
npm run android
```

### Error: "Gradle build failed"

**Solución:**
```bash
cd android
./gradlew clean
cd ..
npm run android
```

### La app no se instala en el emulador

**Solución:**
1. Verifica que el emulador esté corriendo: `adb devices`
2. Limpia el build: `cd android && ./gradlew clean`
3. Reinstala: `npm run android`

---

## 💡 Recomendación

**Para desarrollo rápido:** Usa `npm run android:expo` (Expo Go)
**Para desarrollo completo:** Usa `npm run android` (carpetas nativas)

---

## 📝 Notas

- Las carpetas nativas se regeneran automáticamente si cambias `app.json`
- Siempre ejecuta `prebuild` después de cambiar configuración nativa en `app.json`
- Para producción, compila el APK desde Android Studio o usa EAS Build






