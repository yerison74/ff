# 📱🖥️ Sincronización Web ↔ Móvil

## 🔄 Cómo Funciona la Sincronización

### **Flujo de Datos:**
```
1. Web Admin → Carga datos → Backend API → Base de Datos SQLite
2. App Móvil → Consulta datos → Backend API → Base de Datos SQLite
3. Cambios en móvil → Backend API → Base de Datos SQLite
4. Web Admin → Ve cambios → Backend API → Base de Datos SQLite
```

## 🚀 Configuración Paso a Paso

### **Paso 1: Iniciar Backend (CRÍTICO)**
```bash
# Terminal 1 - Backend
cd MantenimientoApp\backend
npm run dev
```
**Verificar:** `http://localhost:3001/health` debe responder

### **Paso 2: Iniciar Web Admin**
```bash
# Terminal 2 - Web Admin
cd MantenimientoApp\web-admin
npm start
```
**Verificar:** `http://localhost:3000` debe abrir

### **Paso 3: Iniciar App Móvil**
```bash
# Terminal 3 - App Móvil
cd MantenimientoApp\mobile-app
npx expo start
```
**Verificar:** Escanear QR con Expo Go

## 📊 Proceso de Sincronización

### **1. Cargar Datos desde Web:**
- Ve a `http://localhost:3000`
- Descarga plantilla CSV
- Edita con tus datos
- Sube el archivo
- ✅ Datos guardados en base de datos

### **2. Ver Datos en Móvil:**
- Abre la app con Expo Go
- Los datos aparecen automáticamente
- ✅ Sincronización en tiempo real

### **3. Cambiar Estados desde Móvil:**
- Selecciona una obra
- Cambia el estado
- ✅ Cambio se guarda en base de datos

### **4. Ver Cambios en Web:**
- Refresca la página web
- Los cambios aparecen inmediatamente
- ✅ Sincronización bidireccional

## 🔧 Configuración de Red

### **Para Desarrollo Local:**
- **Backend:** `http://localhost:3001`
- **Web:** `http://localhost:3000`
- **Móvil:** Conecta a `http://localhost:3001`

### **Para Red Local (Otros Dispositivos):**
1. **Encontrar IP de tu computadora:**
   ```bash
   ipconfig
   ```
   Busca: `IPv4 Address: 192.168.x.x`

2. **Configurar backend para red local:**
   - Editar `backend/.env`
   - Cambiar `ALLOWED_ORIGINS` para incluir tu IP

3. **Configurar app móvil:**
   - Cambiar URL de API en `mobile-app/src/services/api.js`
   - Usar `http://192.168.x.x:3001` en lugar de `localhost`

## 📱 Configuración de la App Móvil

### **Archivo de Configuración API:**
```javascript
// mobile-app/src/services/api.js
const API_BASE_URL = 'http://localhost:3001/api'; // Para desarrollo
// const API_BASE_URL = 'http://192.168.1.100:3001/api'; // Para red local
```

### **Configuración de CORS en Backend:**
```env
# backend/.env
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:19006,exp://192.168.1.100:19000
```

## 🎯 Funcionalidades Sincronizadas

### **✅ Datos Compartidos:**
- Lista de obras
- Estados de obras
- Fechas y responsables
- Descripciones

### **✅ Acciones Sincronizadas:**
- Cambiar estado desde móvil → Se ve en web
- Cargar datos desde web → Se ve en móvil
- Actualizar información → Sincronización inmediata

### **✅ Características Especiales:**
- **Offline Support:** App móvil funciona sin conexión
- **Sync Automático:** Al reconectar, sincroniza cambios
- **Tiempo Real:** Cambios se ven inmediatamente

## 🚨 Solución de Problemas

### **Error: "Network Error"**
- ✅ Backend no está ejecutándose
- **Solución:** Iniciar backend con `npm run dev`

### **Error: "CORS Error"**
- ✅ Configuración de CORS incorrecta
- **Solución:** Verificar `ALLOWED_ORIGINS` en `.env`

### **App Móvil no ve datos:**
- ✅ URL de API incorrecta
- **Solución:** Verificar `API_BASE_URL` en app móvil

### **Datos no se sincronizan:**
- ✅ Base de datos no se está actualizando
- **Solución:** Verificar que backend esté guardando datos

## 📋 Checklist de Verificación

### **Backend Funcionando:**
- [ ] `http://localhost:3001/health` responde
- [ ] Base de datos SQLite creada
- [ ] Logs sin errores

### **Web Admin Funcionando:**
- [ ] `http://localhost:3000` abre
- [ ] Puede cargar archivos
- [ ] Ve lista de obras

### **App Móvil Funcionando:**
- [ ] Expo Go conecta
- [ ] Ve lista de obras
- [ ] Puede cambiar estados

### **Sincronización Funcionando:**
- [ ] Datos cargados en web aparecen en móvil
- [ ] Cambios en móvil aparecen en web
- [ ] Sin errores de red

## 🎉 Resultado Final

Una vez configurado correctamente:
- **Web Admin:** Carga y gestiona datos
- **App Móvil:** Consulta y modifica datos
- **Sincronización:** Tiempo real entre ambas
- **Base de Datos:** Única fuente de verdad

¡Todo funcionando en perfecta sincronía! 🚀











