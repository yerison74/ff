# Instrucciones para Ejecutar las Pruebas

## 1. Iniciar el Backend

En una terminal, ejecuta:
```bash
cd backend
npm start
```

El servidor debe estar corriendo en `http://localhost:3001`

## 2. Ejecutar las Pruebas

En otra terminal, ejecuta:
```bash
cd backend
node test-upload.js
```

## 3. Verificar Resultados

El script probará:
- ✅ Salud del backend
- ✅ Existencia del archivo de prueba
- ✅ Validación del archivo Excel
- ✅ Carga del archivo Excel
- ✅ Obtención de obras (verificando IDs alfanuméricos)
- ✅ Estadísticas del dashboard
- ✅ Funcionalidad de eliminación

## 4. Verificar en el Frontend

1. Abre el frontend en `http://localhost:3000` (o el puerto que uses)
2. Ve a la pestaña "Cargar Archivos"
3. Verifica que puedas subir el archivo
4. Ve a la pestaña "Obras" y verifica que los datos se muestren correctamente
5. Verifica que los IDs sean alfanuméricos (OB-0001, OB-0002, etc.)






