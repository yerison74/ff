# 📤 Instrucciones para Compartir con el Desarrollador

Este documento es para **ti** (administrador del backend), no para el desarrollador.

## 📋 Antes de Compartir

### 1. Obtener la URL del Backend

#### Si el backend está en Vercel:
1. Ve a tu proyecto en Vercel
2. Copia la URL de producción (ej: `https://mantenimientos-api.vercel.app`)
3. Anota esta URL

#### Si el backend está local:
1. Ejecuta el script para obtener la IP:
   ```powershell
   .\scripts\obtener-ip-backend.ps1
   ```
2. O manualmente:
   ```powershell
   ipconfig
   # Busca "IPv4 Address"
   ```
3. Anota la IP (ej: `192.168.1.100`)

### 2. Actualizar los Archivos

**Edita estos archivos antes de compartir:**

#### `INFORMACION_BACKEND.txt`
Reemplaza `[TU-BACKEND]` o `[IP_SERVIDOR]` con la información real:

```
Para Vercel:
URL Base: https://mantenimientos-api.vercel.app/api

Para Local:
URL Base: http://192.168.1.100:3001/api
```

#### `api.example.js`
Abre el archivo y actualiza la línea:

```javascript
// Para Vercel
const API_BASE_URL = 'https://mantenimientos-api.vercel.app/api';

// O para Local
// const API_BASE_URL = 'http://192.168.1.100:3001/api';
```

### 3. Verificar que el Backend Esté Accesible

**Para Vercel:**
```bash
curl https://mantenimientos-api.vercel.app/health
```

**Para Local:**
```bash
curl http://192.168.1.100:3001/health
```

Deberías ver:
```json
{
  "status": "OK",
  "timestamp": "...",
  "uptime": ...
}
```

---

## 📦 Cómo Compartir

### Opción 1: Carpeta Completa (Recomendado)

1. Comprime la carpeta `docs/desarrollador-expo`:
   ```powershell
   Compress-Archive -Path docs\desarrollador-expo -DestinationPath desarrollador-expo.zip
   ```

2. Envía el archivo ZIP al desarrollador

3. O comparte la carpeta completa por:
   - Google Drive
   - Dropbox
   - OneDrive
   - GitHub (subir a un repositorio privado)

### Opción 2: Repositorio Git

Si el desarrollador tiene acceso al repositorio:

1. Asegúrate de que la carpeta esté en el repositorio
2. Comparte el acceso al repositorio
3. Indica que revise la carpeta `docs/desarrollador-expo`

### Opción 3: Documentos Individuales

Puedes compartir documentos específicos según las necesidades:

- **Inicio rápido:** `README.md`
- **Configuración:** `GUIA_CONEXION.md` + `api.example.js`
- **Referencia:** `API_DOCUMENTACION.md`
- **Ejemplos:** `EJEMPLOS_CODIGO.md`

---

## 📝 Información Adicional a Proporcionar

Además de la carpeta, proporciona:

### 1. URL del Backend
```
Backend URL: https://mantenimientos-api.vercel.app/api
Health Check: https://mantenimientos-api.vercel.app/health
```

### 2. Estado del Backend
- ✅ Backend funcionando
- ✅ CORS configurado
- ✅ Endpoints disponibles

### 3. Información de Contacto
- Tu email o canal de comunicación
- Horarios de disponibilidad
- Cómo reportar problemas

### 4. Credenciales (si aplica)
Si en el futuro se implementa autenticación, proporciona:
- API Key (si aplica)
- Token de acceso (si aplica)
- Instrucciones de autenticación

---

## ✅ Checklist Antes de Enviar

- [ ] URL del backend actualizada en `INFORMACION_BACKEND.txt`
- [ ] URL del backend actualizada en `api.example.js`
- [ ] Backend está accesible (health check funciona)
- [ ] Carpeta completa con todos los archivos
- [ ] Información de contacto proporcionada
- [ ] Instrucciones claras sobre qué leer primero

---

## 📧 Mensaje de Ejemplo para el Desarrollador

```
Hola [Nombre],

Te comparto la documentación completa para conectar tu app móvil con Expo Go 
al backend de MantenimientoApp.

📂 CONTENIDO:
He preparado una carpeta con toda la información necesaria:
- Guía de inicio rápido
- Documentación completa de la API
- Ejemplos de código
- Archivo de configuración de ejemplo

🔗 INFORMACIÓN DEL BACKEND:
URL Base: https://mantenimientos-api.vercel.app/api
Health Check: https://mantenimientos-api.vercel.app/health

🚀 PRÓXIMOS PASOS:
1. Abre la carpeta y lee el README.md
2. Revisa GUIA_CONEXION.md para configurar la conexión
3. Copia api.example.js a tu proyecto y configura la URL
4. Prueba la conexión usando la función probarConexion()

❓ SI NECESITAS AYUDA:
- Revisa la documentación en la carpeta
- Verifica que el backend esté accesible
- Contacta conmigo si tienes problemas

Saludos,
[Tu nombre]
```

---

## 🔄 Actualizaciones Futuras

Si el backend cambia (nueva URL, nuevos endpoints, etc.):

1. Actualiza los archivos correspondientes
2. Notifica al desarrollador
3. Indica qué cambió y qué debe actualizar

---

**Última actualización:** Enero 2024





