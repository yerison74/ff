# 📱 Guía para Ejecutar en Android

## 🚀 Formas de Ejecutar la App

### Opción 1: Expo Go (MÁS SIMPLE - Recomendado para empezar)

**Ventajas:**
- ✅ No requiere compilación
- ✅ Rápido para probar
- ✅ Funciona en dispositivo físico

**Pasos:**

1. **Instala Expo Go en tu teléfono Android:**
   - [Google Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. **Inicia el servidor:**
   ```bash
   cd mobile-app
   npm start
   ```

3. **Escanea el código QR:**
   - Abre Expo Go en tu teléfono
   - Escanea el QR que aparece en la terminal
   - La app se cargará automáticamente

4. **Configura la IP del backend** (si usas dispositivo físico):
   - Edita `src/services/api.js`
   - Cambia la URL por la IP de tu computadora:
   ```javascript
   const API_BASE_URL = 'http://192.168.1.XXX:3001/api';
   ```

---

### Opción 2: Emulador Android (Recomendado para desarrollo)

**Ventajas:**
- ✅ Simula dispositivo real
- ✅ No necesitas teléfono físico
- ✅ Mejor para debugging

**Requisitos:**
- Android Studio instalado
- Emulador configurado (AVD)

**Pasos:**

1. **Abre Android Studio y crea un AVD** (si no tienes uno):
   - Tools → Device Manager → Create Device
   - Selecciona un dispositivo (ej: Pixel 5)
   - Selecciona una imagen del sistema (ej: API 33)

2. **Inicia el emulador:**
   - Desde Android Studio: Device Manager → Play
   - O desde terminal: `emulator -avd NOMBRE_AVD`

3. **Inicia la app:**
   ```bash
   cd mobile-app
   npm run android
   ```
   - La app se instalará y abrirá automáticamente

4. **La app ya está configurada** para usar `10.0.2.2` (localhost del emulador)

---

### Opción 3: Web (Para desarrollo rápido)

**Ventajas:**
- ✅ Más rápido
- ✅ No requiere emulador ni dispositivo

**Pasos:**

```bash
cd mobile-app
npm start
# Presiona 'w' cuando aparezca el menú
```

---

## 🔧 Configuración de Red

### Para Emulador Android
La app ya está configurada para usar `10.0.2.2:3001/api` (localhost de la máquina host).

### Para Dispositivo Físico
1. Encuentra tu IP local:
   ```bash
   # Windows
   ipconfig
   
   # Busca "IPv4 Address" (ej: 192.168.1.100)
   ```

2. Edita `src/services/api.js`:
   ```javascript
   const getApiBaseUrl = () => {
     if (Platform.OS === 'android') {
       // Para dispositivo físico, usa tu IP
       return 'http://192.168.1.100:3001/api';
       // Cambia 192.168.1.100 por tu IP
     }
     // ... resto del código
   };
   ```

3. Asegúrate de que:
   - Tu teléfono y computadora estén en la misma red WiFi
   - El firewall permita conexiones en el puerto 3001

---

## 🐛 Solución de Problemas

### Error: "Cannot connect to backend"

**Síntomas:**
- La app se queda en "Cargando obras..."
- No muestra datos

**Soluciones:**

1. **Verifica que el backend esté corriendo:**
   ```bash
   # En otra terminal
   curl http://localhost:3001/health
   # O abre en navegador: http://localhost:3001/health
   ```

2. **Para emulador:**
   - Verifica que uses `10.0.2.2` (no `localhost`)
   - Ya está configurado en `src/services/api.js`

3. **Para dispositivo físico:**
   - Usa la IP de tu máquina (no `localhost`)
   - Verifica que estén en la misma red WiFi
   - Desactiva temporalmente el firewall para probar

4. **La app usa datos simulados** si no puede conectar al backend

### Error: "PlatformConstants could not be found"

```bash
cd mobile-app
npm run start:clean
```

O manualmente:
```bash
rm -rf .expo .metro node_modules/.cache
npm start -c
```

### La app no se abre en el emulador

1. Verifica que el emulador esté corriendo:
   ```bash
   adb devices
   # Debe mostrar: emulator-5554    device
   ```

2. Reinicia el servidor de Expo:
   ```bash
   # Ctrl+C para detener
   npm start
   # Presiona 'a' para Android
   ```

### Puerto ocupado

```bash
# Cambia el puerto de Metro
npx expo start --port 8082
```

---

## 📊 Comparación de Opciones

| Opción | Facilidad | Velocidad | Realismo | Requisitos |
|--------|-----------|-----------|----------|------------|
| **Expo Go** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | Teléfono + misma red |
| **Emulador** | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Android Studio |
| **Web** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐ | Solo navegador |

---

## 💡 Recomendaciones

### Para Desarrollo Inicial
1. Usa **Expo Web** para desarrollo rápido
2. Usa **Expo Go** para probar en dispositivo real
3. Usa **Emulador** para debugging profundo

### Para Producción
- Genera APK con: `eas build --platform android`
- O compila manualmente con Android Studio

---

## 🎯 Comandos Rápidos

```bash
# Iniciar (modo desarrollo)
npm start

# Directo a Android
npm run android

# Con cache limpio
npm run start:clean

# Web
npm run web

# Limpiar todo
npm run clean:all
```

---

## 📝 Notas Importantes

- La app está configurada como **solo lectura**
- No permite crear, editar o eliminar obras desde la app móvil
- Todas las operaciones de escritura se hacen desde la Web Admin
- La app usa datos simulados si el backend no está disponible

---

¿Necesitas ayuda? Revisa los logs en la consola de Expo para ver errores específicos.






