# 📦 Instalación de Java para React Native Android

## ❌ Problema Detectado

Java no está instalado o `JAVA_HOME` no está configurado. Necesitas Java para compilar aplicaciones Android.

## ✅ Solución: Instalar Java JDK

### Opción 1: Instalar JDK directamente (Recomendado)

1. **Descargar JDK 17 (LTS)**
   - Ve a: https://adoptium.net/temurin/releases/
   - Selecciona:
     - Version: **17 (LTS)**
     - Operating System: **Windows**
     - Architecture: **x64**
     - Package Type: **JDK**
   - Descarga el instalador `.msi`

2. **Instalar JDK**
   - Ejecuta el instalador descargado
   - Acepta los términos
   - **IMPORTANTE**: Marca la opción "Set JAVA_HOME variable"
   - Completa la instalación

3. **Verificar instalación**
   ```powershell
   java -version
   echo $env:JAVA_HOME
   ```

### Opción 2: Usar Android Studio JDK

Si tienes Android Studio instalado:

1. **Ubicación del JDK de Android Studio:**
   ```
   C:\Users\[TU_USUARIO]\AppData\Local\Android\Sdk
   ```
   O dentro de Android Studio:
   ```
   C:\Program Files\Android\Android Studio\jbr
   ```

2. **Configurar JAVA_HOME manualmente:**
   ```powershell
   # En PowerShell (temporal, solo para esta sesión)
   $env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
   
   # O configurar permanentemente:
   [System.Environment]::SetEnvironmentVariable('JAVA_HOME', 'C:\Program Files\Android\Android Studio\jbr', 'User')
   ```

## 🔧 Configurar JAVA_HOME Permanente

### Método 1: PowerShell (Recomendado)

```powershell
# Reemplaza la ruta con tu instalación de Java
[System.Environment]::SetEnvironmentVariable('JAVA_HOME', 'C:\Program Files\Java\jdk-17', 'User')

# Agregar al PATH
$currentPath = [System.Environment]::GetEnvironmentVariable('Path', 'User')
$newPath = "$currentPath;$env:JAVA_HOME\bin"
[System.Environment]::SetEnvironmentVariable('Path', $newPath, 'User')
```

### Método 2: Interfaz Gráfica

1. Presiona `Win + R`, escribe `sysdm.cpl` y presiona Enter
2. Ve a la pestaña **"Opciones avanzadas"**
3. Click en **"Variables de entorno"**
4. En "Variables del usuario", click en **"Nueva"**
5. Nombre: `JAVA_HOME`
6. Valor: Ruta a tu instalación de Java (ej: `C:\Program Files\Java\jdk-17`)
7. Click en **"Aceptar"**
8. Edita la variable `Path` y agrega: `%JAVA_HOME%\bin`
9. Reinicia PowerShell/Terminal

## ✅ Verificar Configuración

Después de configurar, **cierra y vuelve a abrir PowerShell**, luego ejecuta:

```powershell
java -version
echo $env:JAVA_HOME
```

Deberías ver algo como:
```
java version "17.0.x"
JAVA_HOME: C:\Program Files\Java\jdk-17
```

## 🚀 Después de Instalar Java

Una vez configurado Java, intenta ejecutar la app nuevamente:

```bash
cd mobile-app
npm run android
```

## 📝 Notas

- **JDK 17** es la versión recomendada para React Native
- Asegúrate de reiniciar PowerShell después de configurar variables de entorno
- Si usas Android Studio, su JDK suele estar en `jbr` dentro de la carpeta de instalación

## 🆘 Problemas Comunes

### "JAVA_HOME no se actualiza"
- Cierra y vuelve a abrir PowerShell
- Verifica que la variable esté en "Variables de usuario", no solo en "Variables del sistema"

### "java no se reconoce"
- Verifica que `%JAVA_HOME%\bin` esté en el PATH
- Reinicia PowerShell

### "Versión incorrecta de Java"
- React Native requiere Java 11 o superior
- JDK 17 (LTS) es la mejor opción






