# 🚀 Scripts de Inicio - Sistema de Mantenimientos

Scripts PowerShell para iniciar los diferentes componentes del sistema.

## 📋 Scripts Disponibles

### 1. `inicio-web.ps1`
**Inicia:** Backend + API + Web Admin

**Uso:**
```powershell
.\scripts\inicio-web.ps1
```

**Servicios iniciados:**
- ✅ Backend API (Puerto 3001)
- ✅ Web Admin (Puerto 3000)

**URLs:**
- Web Admin: http://localhost:3000
- Backend API: http://localhost:3001
- Health Check: http://localhost:3001/health

---

### 2. `inicio-mobile.ps1`
**Inicia:** Backend + API + Mobile App

**Uso:**
```powershell
.\scripts\inicio-mobile.ps1
```

**Servicios iniciados:**
- ✅ Backend API (Puerto 3001)
- ✅ Mobile App (Expo)

**Instrucciones:**
- Presiona `w` en la ventana de Expo para abrir en navegador
- O escanea el QR con Expo Go en tu teléfono

**URLs:**
- Backend API: http://localhost:3001
- Health Check: http://localhost:3001/health

---

### 3. `inicio-total.ps1`
**Inicia:** Backend + API + Web Admin + Mobile App

**Uso:**
```powershell
.\scripts\inicio-total.ps1
```

**Servicios iniciados:**
- ✅ Backend API (Puerto 3001)
- ✅ Web Admin (Puerto 3000)
- ✅ Mobile App (Expo)

**URLs:**
- Web Admin: http://localhost:3000
- Backend API: http://localhost:3001
- Health Check: http://localhost:3001/health
- Mobile App: Presiona `w` en Expo para abrir en navegador

---

## 🛑 Detener Servicios

Para detener todos los servicios:
- Cierra las ventanas de PowerShell que se abrieron
- O presiona `Ctrl+C` en cada ventana

---

## ⚙️ Requisitos Previos

1. **Node.js** instalado (versión 18+)
2. **Dependencias instaladas:**
   ```powershell
   cd backend
   npm install
   
   cd ../web-admin
   npm install
   
   cd ../mobile-app
   npm install
   ```

3. **Backend configurado:**
   - Base de datos SQLite creada
   - Variables de entorno configuradas (si es necesario)

---

## 🔧 Solución de Problemas

### Error: "Puerto ya en uso"
Si un puerto está ocupado, el script intentará detener los procesos anteriores automáticamente.

### Error: "node_modules no encontrado"
Ejecuta `npm install` en el directorio correspondiente:
- `backend/`
- `web-admin/`
- `mobile-app/`

### Error: "Backend no responde"
Espera unos segundos después de iniciar. El backend puede tardar en inicializar.

---

## 📝 Notas

- Los scripts abren ventanas separadas de PowerShell para cada servicio
- Cada servicio se ejecuta de forma independiente
- Puedes cerrar cualquier ventana sin afectar las demás
- Los scripts verifican automáticamente las dependencias antes de iniciar

---

## 🎯 Recomendaciones

- **Desarrollo Web:** Usa `inicio-web.ps1`
- **Desarrollo Mobile:** Usa `inicio-mobile.ps1`
- **Desarrollo Completo:** Usa `inicio-total.ps1`






