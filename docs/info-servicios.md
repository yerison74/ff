# Informe de Servicios de Hosting
## Sistema de Gestión de Mantenimientos - MantenimientoApp

**Fecha:** $(Get-Date -Format "dd/MM/yyyy")  
**Proyecto:** MantenimientoApp  
**Tráfico estimado:** Máximo 100 usuarios por día  
**Arquitectura:** Frontend React + Backend API + App Móvil (futuro)

---

## 1. Resumen Ejecutivo

Este documento presenta un análisis de las opciones de hosting disponibles para el despliegue del Sistema de Gestión de Mantenimientos, considerando los siguientes requisitos:

- **Tráfico:** Máximo 100 usuarios por día
- **Arquitectura:** 
  - Frontend: Aplicación React (web-admin)
  - Backend: API REST (Node.js)
  - Futuro: App móvil que abrirá la web embebida (WebView)
- **Requisitos:** Solución económica y fácil de implementar
- **Consideraciones:** La app móvil requerirá acceso a la web sin salir de la aplicación

---

## 2. Arquitectura Recomendada

### 2.1 Separación Frontend/Backend

Se recomienda mantener una arquitectura separada entre frontend y backend por las siguientes razones:

1. **Escalabilidad independiente:** Permite escalar cada componente según sus necesidades
2. **Despliegue independiente:** Facilita actualizaciones sin afectar el otro componente
3. **Optimización de costos:** Permite elegir el servicio más adecuado para cada parte
4. **Compatibilidad móvil:** La app móvil puede consumir la misma API que la web

### 2.2 Diagrama de Arquitectura

```
┌─────────────────┐
│   App Móvil     │
│   (Futuro)      │
└────────┬────────┘
         │
         ├─────────────────┐
         │                 │
         ▼                 ▼
┌─────────────────┐  ┌──────────────┐
│   Frontend      │  │   Backend    │
│   (React)       │  │   (API)      │
│   Vercel/       │  │   Render/    │
│   Netlify       │  │   Railway    │
└─────────────────┘  └──────────────┘
```

---

## 3. Opciones de Hosting para Frontend

### 3.1 Vercel (Recomendado)

**Descripción:** Plataforma especializada en aplicaciones frontend con despliegue automático desde Git.

**Ventajas:**
- ✅ Plan gratuito generoso (100GB bandwidth/mes)
- ✅ Despliegue automático desde GitHub/GitLab/Bitbucket
- ✅ HTTPS y dominio personalizado incluidos
- ✅ CDN global para carga rápida
- ✅ Optimización automática de React
- ✅ Preview deployments para cada PR
- ✅ Excelente para WebViews en apps móviles

**Limitaciones:**
- Solo para frontend estático (SPA)
- No incluye base de datos

**Precio:** Gratis (hasta 100GB/mes)  
**Plan recomendado:** Free tier es suficiente para 100 usuarios/día

**URL:** https://vercel.com

---

### 3.2 Netlify

**Descripción:** Similar a Vercel, enfocado en aplicaciones estáticas y JAMstack.

**Ventajas:**
- ✅ Plan gratuito con 100GB bandwidth/mes
- ✅ Despliegue continuo desde Git
- ✅ HTTPS automático
- ✅ CDN global
- ✅ Funciones serverless incluidas (útil para futuras expansiones)
- ✅ Formularios y autenticación integrados

**Limitaciones:**
- Similar a Vercel, solo frontend estático

**Precio:** Gratis (hasta 100GB/mes)  
**Plan recomendado:** Free tier

**URL:** https://netlify.com

---

### 3.3 Cloudflare Pages

**Descripción:** Servicio de hosting estático de Cloudflare con CDN integrado.

**Ventajas:**
- ✅ Plan gratuito ilimitado (bandwidth)
- ✅ CDN global de Cloudflare (muy rápido)
- ✅ Despliegue desde Git
- ✅ Workers para funciones serverless
- ✅ Excelente rendimiento global

**Limitaciones:**
- Solo frontend estático

**Precio:** Gratis (bandwidth ilimitado)  
**Plan recomendado:** Free tier

**URL:** https://pages.cloudflare.com

---

## 4. Opciones de Hosting para Backend/API

### 4.1 Render (Recomendado)

**Descripción:** Plataforma moderna que soporta aplicaciones Node.js, Python, Docker, etc.

**Ventajas:**
- ✅ Plan gratuito disponible (con limitaciones)
- ✅ Despliegue automático desde Git
- ✅ HTTPS incluido
- ✅ Base de datos PostgreSQL gratuita (hasta 90 días, luego $7/mes)
- ✅ Auto-sleep después de 15 min de inactividad (gratis)
- ✅ Fácil escalado cuando sea necesario
- ✅ Logs y monitoreo incluidos

**Limitaciones:**
- El plan gratuito se "duerme" después de inactividad (primera petición tarda ~30s)
- Para producción 24/7, plan de pago requerido ($7/mes mínimo)

**Precio:** 
- Gratis (con sleep automático)
- Starter: $7/mes (sin sleep, 512MB RAM)

**Plan recomendado:** Para 100 usuarios/día, el plan Starter ($7/mes) es ideal

**URL:** https://render.com

---

### 4.2 Railway

**Descripción:** Plataforma de despliegue simplificada con pricing basado en uso.

**Ventajas:**
- ✅ Muy fácil de usar
- ✅ Despliegue desde Git
- ✅ Base de datos PostgreSQL incluida
- ✅ Variables de entorno fáciles de gestionar
- ✅ Logs en tiempo real
- ✅ Pricing transparente ($5 crédito gratis/mes)

**Limitaciones:**
- Pricing basado en uso (puede variar)
- Menos predecible que planes fijos

**Precio:** 
- $5 crédito gratis/mes
- Aproximadamente $5-10/mes para uso básico

**Plan recomendado:** Starter plan

**URL:** https://railway.app

---

### 4.3 Fly.io

**Descripción:** Plataforma global para aplicaciones con despliegue cercano a usuarios.

**Ventajas:**
- ✅ Plan gratuito generoso
- ✅ Despliegue global (múltiples regiones)
- ✅ Excelente para APIs que necesitan baja latencia
- ✅ Soporte para Docker
- ✅ Base de datos PostgreSQL disponible

**Limitaciones:**
- Configuración ligeramente más compleja
- Pricing puede escalar con uso

**Precio:** 
- Gratis (3 VMs compartidas)
- Aproximadamente $5-15/mes para producción

**URL:** https://fly.io

---

### 4.4 Heroku (Alternativa)

**Descripción:** Plataforma PaaS tradicional, aunque ya no tiene plan gratuito.

**Ventajas:**
- ✅ Muy establecido y confiable
- ✅ Fácil de usar
- ✅ Add-ons disponibles

**Limitaciones:**
- ❌ Ya no tiene plan gratuito
- Precio mínimo: $5-7/mes por dyno

**Precio:** Desde $5/mes  
**Plan recomendado:** Eco Dyno ($5/mes)

**URL:** https://heroku.com

---

## 5. Recomendación Final

### 5.1 Configuración Recomendada

**Frontend (React):**
- **Servicio:** Vercel
- **Plan:** Free tier
- **Costo:** $0/mes
- **Razón:** Mejor experiencia de desarrollo, despliegue automático, excelente para WebViews

**Backend (API):**
- **Servicio:** Render
- **Plan:** Starter ($7/mes) o Free (con sleep)
- **Costo:** $0-7/mes
- **Razón:** Balance perfecto entre facilidad, precio y funcionalidad

**Costo Total Estimado:** $0-7/mes

### 5.2 Alternativa Económica (Todo Gratis)

Si se requiere mantener costos en $0:

- **Frontend:** Vercel (Free)
- **Backend:** Render (Free) - aceptando el sleep de 15 min
- **Nota:** La primera petición después del sleep puede tardar ~30 segundos

### 5.3 Alternativa Premium (Máxima Confiabilidad)

Si se requiere máxima disponibilidad:

- **Frontend:** Vercel (Free) o Cloudflare Pages (Free)
- **Backend:** Render Starter ($7/mes) o Railway ($5-10/mes)
- **Base de datos:** Render PostgreSQL ($7/mes) o Railway incluida
- **Costo Total:** $7-17/mes

---

## 6. Consideraciones para App Móvil

### 6.1 WebView Integration

Cuando la app móvil abra la web en un WebView, es importante considerar:

1. **HTTPS obligatorio:** Todos los servicios recomendados incluyen HTTPS
2. **CORS configurado:** El backend debe permitir requests desde el dominio del frontend
3. **Rendimiento:** Vercel/Netlify/Cloudflare Pages ofrecen CDN global para carga rápida
4. **Variables de entorno:** Configurar la URL de la API en el frontend para producción

### 6.2 Configuración de CORS

El backend debe configurar CORS para permitir:
- Requests desde el dominio del frontend (ej: `https://tu-app.vercel.app`)
- Requests desde la app móvil (si hace requests directos a la API)

Ejemplo de configuración:
```javascript
app.use(cors({
  origin: [
    'https://tu-app.vercel.app',
    'capacitor://localhost', // Para Capacitor
    'ionic://localhost'      // Para Ionic
  ],
  credentials: true
}));
```

---

## 7. Plan de Implementación

### 7.1 Fase 1: Preparación

1. **Configurar variables de entorno:**
   - Crear archivo `.env.production` en frontend con URL de API
   - Configurar variables en backend (puerto, base de datos, etc.)

2. **Optimizar build:**
   - Asegurar que `npm run build` genera archivos optimizados
   - Verificar que todas las rutas están configuradas correctamente

3. **Configurar CORS en backend:**
   - Permitir dominio del frontend
   - Permitir requests desde app móvil

### 7.2 Fase 2: Despliegue Backend

1. Crear cuenta en Render
2. Conectar repositorio Git
3. Configurar:
   - Build command: `npm install && npm run build` (si aplica)
   - Start command: `node src/server.js` (o el comando apropiado)
   - Variables de entorno
4. Obtener URL de la API (ej: `https://tu-api.onrender.com`)

### 7.3 Fase 3: Despliegue Frontend

1. Crear cuenta en Vercel
2. Conectar repositorio Git
3. Configurar:
   - Framework preset: React
   - Build command: `npm run build`
   - Output directory: `build` (o `dist`)
   - Variables de entorno: `REACT_APP_API_URL=https://tu-api.onrender.com`
4. Desplegar y obtener URL (ej: `https://tu-app.vercel.app`)

### 7.4 Fase 4: Configuración Final

1. Actualizar CORS en backend con URL del frontend
2. Probar acceso desde navegador
3. Probar acceso desde app móvil (cuando esté lista)
4. Configurar dominio personalizado (opcional)

---

## 8. Checklist de Despliegue

### Backend
- [ ] Código en repositorio Git
- [ ] Variables de entorno documentadas
- [ ] CORS configurado correctamente
- [ ] Base de datos configurada (si aplica)
- [ ] Logs funcionando
- [ ] Health check endpoint implementado

### Frontend
- [ ] Build de producción funcionando localmente
- [ ] Variables de entorno configuradas
- [ ] URL de API configurada para producción
- [ ] Rutas funcionando correctamente
- [ ] Assets cargando correctamente

### General
- [ ] HTTPS habilitado en ambos servicios
- [ ] Dominio personalizado configurado (opcional)
- [ ] Monitoreo básico configurado
- [ ] Backup de base de datos configurado (si aplica)

---

## 9. Monitoreo y Mantenimiento

### 9.1 Métricas a Monitorear

- **Uptime:** Disponibilidad del servicio
- **Tiempo de respuesta:** Latencia de API
- **Errores:** Tasa de errores 4xx/5xx
- **Tráfico:** Número de requests por día
- **Uso de recursos:** CPU, memoria, bandwidth

### 9.2 Herramientas Recomendadas

- **Render Dashboard:** Monitoreo básico incluido
- **Vercel Analytics:** Analytics de frontend (opcional, plan Pro)
- **Sentry:** Monitoreo de errores (plan gratuito disponible)
- **UptimeRobot:** Monitoreo de uptime (gratis hasta 50 monitores)

---

## 10. Escalabilidad Futura

### 10.1 Cuando Superar 100 Usuarios/Día

Si el tráfico crece significativamente:

1. **Frontend:** Vercel Free sigue siendo suficiente hasta ~1000 usuarios/día
2. **Backend:** Considerar upgrade a plan con más recursos
3. **Base de datos:** Evaluar migración a base de datos dedicada
4. **CDN:** Ya está incluido en Vercel/Netlify/Cloudflare

### 10.2 Opciones de Escalamiento

- **Render:** Plan Standard ($25/mes) con más recursos
- **Railway:** Escalamiento automático según uso
- **AWS/GCP/Azure:** Para necesidades empresariales (más complejo, más costoso)

---

## 11. Conclusión

Para un proyecto con tráfico estimado de 100 usuarios por día, la combinación **Vercel (Frontend) + Render (Backend)** ofrece:

✅ **Costo:** $0-7/mes (dependiendo del plan)  
✅ **Facilidad:** Despliegue automático desde Git  
✅ **Rendimiento:** CDN global y optimizaciones automáticas  
✅ **Escalabilidad:** Fácil upgrade cuando sea necesario  
✅ **Compatibilidad:** Perfecto para integración con app móvil  

Esta solución es ideal para proyectos que buscan una implementación rápida, económica y profesional sin sacrificar calidad ni rendimiento.

---

## 12. Referencias y Enlaces

- **Vercel:** https://vercel.com
- **Netlify:** https://netlify.com
- **Cloudflare Pages:** https://pages.cloudflare.com
- **Render:** https://render.com
- **Railway:** https://railway.app
- **Fly.io:** https://fly.io
- **Heroku:** https://heroku.com

---

**Documento generado para:** MantenimientoApp  
**Versión:** 1.0  
**Última actualización:** $(Get-Date -Format "dd/MM/yyyy")



