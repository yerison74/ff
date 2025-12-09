# 💡 Consejos para Ejecutar la App Móvil

## ✅ Checklist Antes de Ejecutar

1. **Backend corriendo:**
   ```bash
   # Verifica que el backend esté activo
   curl http://localhost:3001/health
   # O abre: http://localhost:3001/health
   ```

2. **Dependencias instaladas:**
   ```bash
   cd mobile-app
   npm install
   ```

3. **Emulador o dispositivo listo:**
   - Emulador: Android Studio → Device Manager → Play
   - Dispositivo: Expo Go instalado + misma red WiFi

---

## 🚀 Forma Más Rápida de Empezar

### Paso 1: Inicia el Backend
```bash
# En una terminal
cd backend
npm start
```

### Paso 2: Inicia la App Móvil
```bash
# En otra terminal
cd mobile-app
npm start
```

### Paso 3: Abre en tu plataforma preferida
- Presiona `w` → Abre en navegador (más rápido)
- Presiona `a` → Abre en Android (emulador o dispositivo)
- Escanea QR → Abre en Expo Go (dispositivo físico)

---

## 🎯 Recomendaciones por Escenario

### Escenario 1: Desarrollo Rápido
**Usa: Expo Web (navegador)**
```bash
npm start
# Presiona 'w'
```
- ✅ Más rápido
- ✅ Hot reload instantáneo
- ✅ Fácil debugging

### Escenario 2: Pruebas Reales
**Usa: Expo Go (teléfono físico)**
```bash
npm start
# Escanea QR con Expo Go
```
- ✅ Prueba en dispositivo real
- ✅ No requiere compilación
- ⚠️ Necesitas configurar IP del backend

### Escenario 3: Desarrollo Completo
**Usa: Emulador Android**
```bash
npm run android
```
- ✅ Simula dispositivo real
- ✅ Mejor para debugging
- ⚠️ Requiere Android Studio

---

## 🔧 Configuración de Red (IMPORTANTE)

### Para Emulador Android
✅ **Ya está configurado** - Usa `10.0.2.2:3001/api` automáticamente

### Para Dispositivo Físico
1. Encuentra tu IP:
   ```bash
   ipconfig
   # Busca: IPv4 Address . . . . . . . . . . . : 192.168.1.XXX
   ```

2. Edita `src/services/api.js`:
   ```javascript
   if (Platform.OS === 'android') {
     return 'http://TU_IP:3001/api';  // Ejemplo: 'http://192.168.1.100:3001/api'
   }
   ```

3. Reinicia la app

---

## 🐛 Problemas Comunes y Soluciones

### Problema: App se queda en "Cargando obras..."

**Causa:** No puede conectar al backend

**Solución:**
1. Verifica que el backend esté corriendo: `http://localhost:3001/health`
2. Para emulador: Ya está configurado (10.0.2.2)
3. Para dispositivo: Configura tu IP en `api.js`
4. La app usará datos simulados si no puede conectar

### Problema: Error "PlatformConstants could not be found"

**Solución:**
```bash
npm run start:clean
```

### Problema: Puerto ocupado

**Solución:**
```bash
npx expo start --port 8082
```

### Problema: Cache corrupto

**Solución:**
```bash
.\limpiar-cache.ps1
# O manualmente:
rm -rf .expo .metro node_modules/.cache
npm start -c
```

---

## 📱 Flujo de Trabajo Recomendado

### Desarrollo Diario

1. **Inicia el backend:**
   ```bash
   cd backend
   npm start
   ```

2. **Inicia la app móvil:**
   ```bash
   cd mobile-app
   npm start
   ```

3. **Desarrolla:**
   - Usa `w` para web (rápido)
   - Usa `a` para Android cuando necesites probar características nativas

4. **Si hay problemas:**
   ```bash
   npm run start:clean
   ```

### Antes de Commit

1. Limpia el cache:
   ```bash
   .\limpiar-cache.ps1
   ```

2. Prueba en Android:
   ```bash
   npm run android
   ```

3. Verifica que todo funcione

---

## 🎓 Mejores Prácticas

1. **Siempre verifica el backend primero:**
   - Abre `http://localhost:3001/health` antes de iniciar la app

2. **Usa logs para debugging:**
   - Revisa la consola de Expo
   - Los logs muestran intentos de conexión y errores

3. **Mantén el cache limpio:**
   - Si algo no funciona, limpia el cache primero
   - `npm run start:clean` es tu amigo

4. **Configura la red correctamente:**
   - Emulador: Ya configurado
   - Dispositivo: Usa tu IP local

5. **Usa datos simulados como fallback:**
   - La app funciona aunque el backend esté caído
   - Usa datos simulados automáticamente

---

## 📚 Archivos Importantes

- `src/services/api.js` - Configuración de conexión al backend
- `app.json` - Configuración de Expo/Android
- `metro.config.js` - Configuración de Metro Bundler
- `package.json` - Dependencias y scripts

---

## 🚨 Errores Frecuentes

### "Network Error"
- Backend no está corriendo
- IP incorrecta para dispositivo físico
- Firewall bloqueando conexión

### "Timeout"
- Backend muy lento
- Red lenta
- Timeout configurado en 5 segundos (puedes aumentarlo)

### "Module not found"
- Cache corrupto → `npm run start:clean`
- Dependencias faltantes → `npm install`

---

## 💪 Comandos Esenciales

```bash
# Iniciar
npm start

# Android directo
npm run android

# Con cache limpio
npm run start:clean

# Limpiar todo
.\limpiar-cache.ps1

# Verificar backend
curl http://localhost:3001/health
```

---

**¡Listo para desarrollar!** 🚀

Si tienes problemas, revisa los logs en la consola de Expo.






