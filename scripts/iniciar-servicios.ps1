# ============================================
# Script de Inicio - Sistema de Mantenimientos
# Inicia Backend, Web Admin y Mobile App
# ============================================

$ErrorActionPreference = "Stop"

# Colores para la salida
function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
    Write-Host $Message -ForegroundColor $Color
}

function Write-Header {
    param([string]$Title)
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "  $Title" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
}

# Función para encontrar el SDK de Android
function Get-AndroidSDKPath {
    # Buscar en variables de entorno comunes
    $androidHome = $env:ANDROID_HOME
    if (-not $androidHome) {
        $androidHome = $env:ANDROID_SDK_ROOT
    }
    if (-not $androidHome) {
        # Ruta por defecto en Windows
        $androidHome = "$env:LOCALAPPDATA\Android\Sdk"
    }
    
    if (Test-Path $androidHome) {
        return $androidHome
    }
    return $null
}

# Función para iniciar el emulador de Android
function Start-AndroidEmulator {
    Write-ColorOutput "       Buscando SDK de Android..." "Gray"
    $sdkPath = Get-AndroidSDKPath
    
    if (-not $sdkPath) {
        Write-ColorOutput "       ERROR: No se encontró el SDK de Android" "Red"
        Write-ColorOutput "       Asegúrate de tener Android Studio instalado" "Yellow"
        Write-ColorOutput "       O configura la variable de entorno ANDROID_HOME" "Yellow"
        return $false
    }
    
    $emulatorPath = Join-Path $sdkPath "emulator\emulator.exe"
    $adbPath = Join-Path $sdkPath "platform-tools\adb.exe"
    
    if (-not (Test-Path $emulatorPath)) {
        Write-ColorOutput "       ERROR: No se encontró el emulador en $emulatorPath" "Red"
        return $false
    }
    
    if (-not (Test-Path $adbPath)) {
        Write-ColorOutput "       ERROR: No se encontró ADB en $adbPath" "Red"
        return $false
    }
    
    # Listar emuladores disponibles
    Write-ColorOutput "       Listando emuladores disponibles..." "Gray"
    try {
        $avds = & $emulatorPath -list-avds 2>&1
        if ($LASTEXITCODE -ne 0 -or -not $avds) {
            Write-ColorOutput "       ERROR: No se encontraron emuladores configurados" "Red"
            Write-ColorOutput "       Abre Android Studio y crea un AVD (Android Virtual Device)" "Yellow"
            return $false
        }
        
        $avdList = $avds | Where-Object { $_ -match '\S' }
        if ($avdList.Count -eq 0) {
            Write-ColorOutput "       ERROR: No hay emuladores disponibles" "Red"
            return $false
        }
        
        # Usar el primer emulador disponible
        $avdName = $avdList[0]
        Write-ColorOutput "       Emulador seleccionado: $avdName" "Green"
        
        # Verificar si ya hay un emulador corriendo
        $runningDevices = & $adbPath devices 2>&1 | Select-String "emulator" | Where-Object { $_ -match "device$" }
        if ($runningDevices) {
            Write-ColorOutput "       Emulador ya está en ejecución" "Green"
            return $true
        }
        
        # Iniciar el emulador
        Write-ColorOutput "       Iniciando emulador (esto puede tardar unos minutos)..." "Yellow"
        Start-Process -FilePath $emulatorPath -ArgumentList "-avd", $avdName -WindowStyle Minimized
        
        # Esperar a que el emulador esté listo
        Write-ColorOutput "       Esperando a que el emulador esté listo..." "Yellow"
        $maxWait = 180  # 3 minutos máximo
        $waitTime = 0
        $deviceReady = $false
        $bootComplete = $false
        
        # Esperar a que el dispositivo esté conectado
        Write-ColorOutput "       Esperando conexión del dispositivo..." "Gray"
        while ($waitTime -lt $maxWait -and -not $deviceReady) {
            Start-Sleep -Seconds 3
            $waitTime += 3
            $devices = & $adbPath devices 2>&1
            $deviceReady = $devices | Select-String "emulator.*device$"
            
            if ($waitTime % 15 -eq 0) {
                Write-ColorOutput "       Esperando conexión... ($waitTime segundos)" "Gray"
            }
        }
        
        if (-not $deviceReady) {
            Write-ColorOutput "       ERROR: El emulador no se conectó en el tiempo esperado" "Red"
            return $false
        }
        
        Write-ColorOutput "       Dispositivo conectado, esperando boot completo..." "Green"
        
        # Esperar a que el boot esté completo
        $bootWaitTime = 0
        $maxBootWait = 120  # 2 minutos adicionales para el boot
        while ($bootWaitTime -lt $maxBootWait -and -not $bootComplete) {
            Start-Sleep -Seconds 5
            $bootWaitTime += 5
            
            # Verificar si el boot está completo usando adb shell getprop
            try {
                $bootProp = & $adbPath shell getprop sys.boot_completed 2>&1
                if ($bootProp -eq "1") {
                    $bootComplete = $true
                }
            } catch {
                # Si falla, continuar esperando
            }
            
            # También verificar que el dispositivo siga conectado
            $devices = & $adbPath devices 2>&1
            $deviceStillReady = $devices | Select-String "emulator.*device$"
            if (-not $deviceStillReady) {
                Write-ColorOutput "       ADVERTENCIA: El dispositivo se desconectó" "Yellow"
                return $false
            }
            
            if ($bootWaitTime % 15 -eq 0) {
                Write-ColorOutput "       Esperando boot... ($bootWaitTime segundos)" "Gray"
            }
        }
        
        if ($bootComplete) {
            Write-ColorOutput "       Emulador completamente listo!" "Green"
            # Esperar un poco más para asegurar que todos los servicios estén iniciados
            Start-Sleep -Seconds 15
            return $true
        } else {
            Write-ColorOutput "       ADVERTENCIA: Boot no completado, pero continuando..." "Yellow"
            # Esperar un poco más de todas formas
            Start-Sleep -Seconds 20
            return $true
        }
        
        return $true
    } catch {
        Write-ColorOutput "       ERROR al iniciar emulador: $_" "Red"
        return $false
    }
}

# Obtener la ruta del script y del proyecto
$ScriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectRoot = Split-Path -Parent $ScriptPath  # Subir un nivel desde scripts/

# Verificar que estamos en el directorio correcto
if (-not (Test-Path "$ProjectRoot\backend\package.json")) {
    Write-ColorOutput "ERROR: No se encontró el directorio backend. Asegúrate de ejecutar el script desde MantenimientoApp/" "Red"
    exit 1
}

Write-Header "Sistema de Mantenimientos - Inicio de Servicios"

# Inicializar variable para el estado del emulador
$emulatorStarted = $false

# Paso 1: Detener servicios anteriores
Write-ColorOutput "[1/6] Deteniendo servicios anteriores..." "Yellow"
try {
    $nodeProcesses = Get-Process node -ErrorAction SilentlyContinue
    if ($nodeProcesses) {
        $nodeProcesses | Stop-Process -Force -ErrorAction SilentlyContinue
        Start-Sleep -Seconds 2
        Write-ColorOutput "       Servicios anteriores detenidos" "Green"
    } else {
        Write-ColorOutput "       No hay servicios previos en ejecución" "Gray"
    }
} catch {
    Write-ColorOutput "       No se pudieron detener servicios previos (continuando...)" "Yellow"
}

# Paso 2: Verificar dependencias
Write-ColorOutput "[2/6] Verificando dependencias..." "Yellow"
$dependenciesMissing = $false

if (-not (Test-Path "$ProjectRoot\backend\node_modules")) {
    Write-ColorOutput "       Backend: node_modules no encontrado. Ejecuta 'npm install' en backend/" "Red"
    $dependenciesMissing = $true
}

if (-not (Test-Path "$ProjectRoot\web-admin\node_modules")) {
    Write-ColorOutput "       Web Admin: node_modules no encontrado. Ejecuta 'npm install' en web-admin/" "Red"
    $dependenciesMissing = $true
}

if (-not (Test-Path "$ProjectRoot\mobile-app\node_modules")) {
    Write-ColorOutput "       Mobile App: node_modules no encontrado. Ejecuta 'npm install' en mobile-app/" "Red"
    $dependenciesMissing = $true
}

if ($dependenciesMissing) {
    Write-ColorOutput ""
    Write-ColorOutput "ADVERTENCIA: Faltan dependencias. Los servicios pueden no iniciar correctamente." "Yellow"
    Write-ColorOutput "Presiona cualquier tecla para continuar o Ctrl+C para cancelar..." "Yellow"
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
}

# Paso 3: Iniciar Backend
Write-ColorOutput "[3/6] Iniciando Backend (Puerto 3001)..." "Yellow"
$backendPath = "$ProjectRoot\backend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendPath'; Write-Host '`n=== BACKEND SERVER (Puerto 3001) ===' -ForegroundColor Green; Write-Host 'Iniciando servidor...' -ForegroundColor Gray; npm start"
Start-Sleep -Seconds 2
Write-ColorOutput "       Backend iniciado en nueva ventana" "Green"

# Paso 4: Iniciar Web Admin
Write-ColorOutput "[4/6] Iniciando Web Admin (Puerto 3000)..." "Yellow"
Start-Sleep -Seconds 4  # Esperar a que el backend se inicialice
$webAdminPath = "$ProjectRoot\web-admin"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$webAdminPath'; Write-Host '`n=== WEB ADMIN (Puerto 3000) ===' -ForegroundColor Cyan; Write-Host 'Iniciando aplicación React...' -ForegroundColor Gray; npm start"
Start-Sleep -Seconds 2
Write-ColorOutput "       Web Admin iniciado en nueva ventana" "Green"

# Paso 5: Iniciar Emulador de Android y Mobile App
Write-ColorOutput "[5/6] Iniciando Emulador de Android..." "Yellow"
$emulatorStarted = Start-AndroidEmulator
if (-not $emulatorStarted) {
    Write-ColorOutput "       ADVERTENCIA: No se pudo iniciar el emulador" "Yellow"
    Write-ColorOutput "       La app se iniciará en modo desarrollo normal" "Yellow"
}

Write-ColorOutput "[6/6] Iniciando Mobile App en Android..." "Yellow"
$mobileAppPath = "$ProjectRoot\mobile-app"

if ($emulatorStarted) {
    # Verificar una vez más que el dispositivo esté disponible
    $sdkPath = Get-AndroidSDKPath
    if ($sdkPath) {
        $adbPath = Join-Path $sdkPath "platform-tools\adb.exe"
        if (Test-Path $adbPath) {
            Write-ColorOutput "       Verificando dispositivo Android..." "Gray"
            Start-Sleep -Seconds 2
            $devices = & $adbPath devices 2>&1
            $deviceAvailable = $devices | Select-String "emulator.*device$"
            
            if ($deviceAvailable) {
                Write-ColorOutput "       Dispositivo verificado, iniciando app..." "Green"
                # Ejecutar la app directamente en Android
                # Usar --android para que Expo detecte y use el emulador
                $androidHomeCmd = "`$env:ANDROID_HOME='$sdkPath'"
                Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$mobileAppPath'; $androidHomeCmd; Write-Host '`n=== MOBILE APP (Android) ===' -ForegroundColor Magenta; Write-Host 'Iniciando app en emulador Android...' -ForegroundColor Gray; npx expo start --android"
                Write-ColorOutput "       Mobile App iniciando en emulador Android" "Green"
            } else {
                Write-ColorOutput "       ADVERTENCIA: Dispositivo no disponible, usando modo desarrollo" "Yellow"
                Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$mobileAppPath'; Write-Host '`n=== MOBILE APP (Expo) ===' -ForegroundColor Magenta; Write-Host 'Iniciando Expo...' -ForegroundColor Gray; npx expo start"
                Write-ColorOutput "       Mobile App iniciado en modo desarrollo" "Green"
            }
        } else {
            Write-ColorOutput "       ADVERTENCIA: No se encontró ADB, usando modo desarrollo" "Yellow"
            Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$mobileAppPath'; Write-Host '`n=== MOBILE APP (Expo) ===' -ForegroundColor Magenta; Write-Host 'Iniciando Expo...' -ForegroundColor Gray; npx expo start"
            Write-ColorOutput "       Mobile App iniciado en modo desarrollo" "Green"
        }
    } else {
        Write-ColorOutput "       ADVERTENCIA: SDK no encontrado, usando modo desarrollo" "Yellow"
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$mobileAppPath'; Write-Host '`n=== MOBILE APP (Expo) ===' -ForegroundColor Magenta; Write-Host 'Iniciando Expo...' -ForegroundColor Gray; npx expo start"
        Write-ColorOutput "       Mobile App iniciado en modo desarrollo" "Green"
    }
} else {
    # Modo fallback: iniciar Expo normalmente
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$mobileAppPath'; Write-Host '`n=== MOBILE APP (Expo) ===' -ForegroundColor Magenta; Write-Host 'Iniciando Expo...' -ForegroundColor Gray; npx expo start"
    Write-ColorOutput "       Mobile App iniciado en modo desarrollo" "Green"
}
Start-Sleep -Seconds 2

# Esperar unos segundos para que los servicios se inicialicen
Write-ColorOutput ""
Write-ColorOutput "Esperando inicialización de servicios..." "Yellow"
Start-Sleep -Seconds 6

# Verificación final
Write-Header "Estado de los Servicios"

# Verificar puertos
$ports = netstat -an | Select-String ":3001|:3000"
$backendActive = $ports -match ":3001"
$webAdminActive = $ports -match ":3000"

if ($backendActive) {
    Write-ColorOutput "[OK] Backend API - Puerto 3001 activo" "Green"
    Write-ColorOutput "     URL: http://localhost:3001" "Gray"
} else {
    Write-ColorOutput "[!] Backend API - Verificando..." "Yellow"
}

if ($webAdminActive) {
    Write-ColorOutput "[OK] Web Admin - Puerto 3000 activo" "Green"
    Write-ColorOutput "     URL: http://localhost:3000" "Gray"
} else {
    Write-ColorOutput "[!] Web Admin - Verificando..." "Yellow"
}

if ($emulatorStarted) {
    Write-ColorOutput "[OK] Mobile App - Ejecutándose en emulador Android" "Green"
    Write-ColorOutput "     La app se abrirá automáticamente en el emulador" "Gray"
} else {
    Write-ColorOutput "[OK] Mobile App - Expo iniciado" "Green"
    Write-ColorOutput "     Escanea el QR con Expo Go" "Gray"
}

# Probar health check del backend
Write-ColorOutput ""
Write-ColorOutput "Verificando conexión del backend..." "Yellow"
Start-Sleep -Seconds 2
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001/health" -TimeoutSec 3 -UseBasicParsing -ErrorAction Stop
    Write-ColorOutput "[OK] Backend respondiendo correctamente" "Green"
    $health = $response.Content | ConvertFrom-Json
    Write-ColorOutput "     Status: $($health.status)" "Gray"
} catch {
    Write-ColorOutput "[!] Backend aún iniciando. Espera unos segundos..." "Yellow"
}

Write-Header "Servicios Iniciados"

Write-ColorOutput "Se han abierto 3 ventanas de PowerShell:" "White"
Write-ColorOutput "  1. Backend Server (Puerto 3001)" "Cyan"
Write-ColorOutput "  2. Web Admin (Puerto 3000)" "Cyan"
if ($emulatorStarted) {
    Write-ColorOutput "  3. Mobile App (Android Emulator)" "Cyan"
    Write-ColorOutput "  4. Emulador de Android (ventana separada)" "Cyan"
} else {
    Write-ColorOutput "  3. Mobile App (Expo)" "Cyan"
}
Write-ColorOutput ""
Write-ColorOutput "Para detener los servicios:" "White"
Write-ColorOutput "  - Cierra las ventanas de PowerShell" "Gray"
Write-ColorOutput "  - O presiona Ctrl+C en cada ventana" "Gray"
Write-ColorOutput ""
Write-ColorOutput "URLs de acceso:" "White"
Write-ColorOutput "  - Web Admin: http://localhost:3000" "Cyan"
Write-ColorOutput "  - API Backend: http://localhost:3001" "Cyan"
Write-ColorOutput "  - Health Check: http://localhost:3001/health" "Cyan"
Write-ColorOutput ""
Write-ColorOutput "¡Listo! Todos los servicios están iniciándose." "Green"
Write-ColorOutput ""






