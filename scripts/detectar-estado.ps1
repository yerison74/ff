# Script para detectar dispositivos, procesos y errores

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  DETECCIÓN DE DISPOSITIVOS Y ESTADO" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 1. Dispositivos Android
Write-Host "[1] Dispositivos Android:" -ForegroundColor Yellow
$androidHome = $env:ANDROID_HOME
if (-not $androidHome) { $androidHome = $env:ANDROID_SDK_ROOT }
if (-not $androidHome) { $androidHome = "$env:LOCALAPPDATA\Android\Sdk" }

if (Test-Path $androidHome) {
    $adbPath = Join-Path $androidHome "platform-tools\adb.exe"
    if (Test-Path $adbPath) {
        $devices = & $adbPath devices 2>&1
        $deviceFound = $false
        foreach ($line in $devices) {
            if ($line -match "device$") {
                Write-Host "  [OK] $line" -ForegroundColor Green
                $deviceFound = $true
            } elseif ($line -match "offline") {
                Write-Host "  [OFFLINE] $line" -ForegroundColor Yellow
            } elseif ($line -match "unauthorized") {
                Write-Host "  [NO AUTORIZADO] $line" -ForegroundColor Yellow
            } elseif ($line -notmatch "List of devices" -and $line.Trim() -ne "") {
                Write-Host "  $line" -ForegroundColor Gray
            }
        }
        if (-not $deviceFound) {
            Write-Host "  [INFO] No hay dispositivos Android conectados" -ForegroundColor Gray
        }
    } else {
        Write-Host "  [INFO] ADB no encontrado" -ForegroundColor Gray
    }
} else {
    Write-Host "  [INFO] Android SDK no encontrado" -ForegroundColor Gray
}
Write-Host ""

# 2. Procesos Node.js
Write-Host "[2] Procesos Node.js/Expo:" -ForegroundColor Yellow
$nodeProcesses = Get-Process node -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    $expoFound = $false
    $backendFound = $false
    foreach ($proc in $nodeProcesses) {
        try {
            $cmdLine = (Get-CimInstance Win32_Process -Filter "ProcessId = $($proc.Id)" -ErrorAction SilentlyContinue).CommandLine
            if ($cmdLine) {
                if ($cmdLine -match "expo|metro") {
                    Write-Host "  [EXPO] PID $($proc.Id) - Expo/Metro" -ForegroundColor Green
                    $expoFound = $true
                } elseif ($cmdLine -match "backend|server\.js") {
                    Write-Host "  [BACKEND] PID $($proc.Id) - Backend API" -ForegroundColor Green
                    $backendFound = $true
                } elseif ($cmdLine -match "react-scripts") {
                    Write-Host "  [WEB] PID $($proc.Id) - Web Admin" -ForegroundColor Green
                }
            }
        } catch {
            # Ignorar errores al obtener command line
        }
    }
    if (-not $expoFound) {
        Write-Host "  [INFO] No se encontró proceso de Expo" -ForegroundColor Gray
    }
    if (-not $backendFound) {
        Write-Host "  [INFO] No se encontró proceso de Backend" -ForegroundColor Gray
    }
} else {
    Write-Host "  [INFO] No hay procesos Node.js corriendo" -ForegroundColor Gray
}
Write-Host ""

# 3. Puertos
Write-Host "[3] Puertos en Uso:" -ForegroundColor Yellow
$ports = netstat -an | Select-String ":3001|:3000|:8081|:19000"
$port3001 = $ports | Where-Object { $_ -match ":3001" }
$port3000 = $ports | Where-Object { $_ -match ":3000" }
$port8081 = $ports | Where-Object { $_ -match ":8081" }
$port19000 = $ports | Where-Object { $_ -match ":19000" }

if ($port3001) {
    Write-Host "  [OK] Puerto 3001 (Backend API) - ACTIVO" -ForegroundColor Green
} else {
    Write-Host "  [INFO] Puerto 3001 - No en uso" -ForegroundColor Gray
}

if ($port3000) {
    Write-Host "  [OK] Puerto 3000 (Web Admin) - ACTIVO" -ForegroundColor Green
} else {
    Write-Host "  [INFO] Puerto 3000 - No en uso" -ForegroundColor Gray
}

if ($port8081) {
    Write-Host "  [OK] Puerto 8081 (Metro Bundler) - ACTIVO" -ForegroundColor Green
} else {
    Write-Host "  [INFO] Puerto 8081 (Metro) - No en uso" -ForegroundColor Gray
}

if ($port19000) {
    Write-Host "  [OK] Puerto 19000 (Expo) - ACTIVO" -ForegroundColor Green
} else {
    Write-Host "  [INFO] Puerto 19000 (Expo) - No en uso" -ForegroundColor Gray
}
Write-Host ""

# 4. Estado de Servicios
Write-Host "[4] Estado de Servicios:" -ForegroundColor Yellow
try {
    $backendHealth = Invoke-WebRequest -Uri "http://localhost:3001/health" -TimeoutSec 2 -UseBasicParsing -ErrorAction Stop
    Write-Host "  [OK] Backend API - Respondiendo" -ForegroundColor Green
    try {
        $health = $backendHealth.Content | ConvertFrom-Json
        Write-Host "      Status: $($health.status)" -ForegroundColor Gray
    } catch {
        Write-Host "      Respuesta: $($backendHealth.StatusCode)" -ForegroundColor Gray
    }
} catch {
    Write-Host "  [ERROR] Backend API - No responde" -ForegroundColor Red
}

try {
    $webAdmin = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 2 -UseBasicParsing -ErrorAction Stop
    Write-Host "  [OK] Web Admin - Respondiendo" -ForegroundColor Green
} catch {
    Write-Host "  [ERROR] Web Admin - No responde" -ForegroundColor Red
}
Write-Host ""

# 5. Información del Sistema
Write-Host "[5] Información del Sistema:" -ForegroundColor Yellow
try {
    $nodeVersion = node --version 2>&1
    Write-Host "  Node.js: $nodeVersion" -ForegroundColor Gray
} catch {
    Write-Host "  Node.js: No encontrado" -ForegroundColor Red
}

try {
    $npmVersion = npm --version 2>&1
    Write-Host "  npm: $npmVersion" -ForegroundColor Gray
} catch {
    Write-Host "  npm: No encontrado" -ForegroundColor Red
}

try {
    $expoVersion = npx expo --version 2>&1
    Write-Host "  Expo CLI: $expoVersion" -ForegroundColor Gray
} catch {
    Write-Host "  Expo CLI: No encontrado (usa: npm install -g @expo/cli)" -ForegroundColor Yellow
}
Write-Host ""

# 6. Resumen
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  RESUMEN" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host 'Para ver errores detallados:' -ForegroundColor Yellow
Write-Host '  - Revisa la ventana de PowerShell donde corre Expo' -ForegroundColor Gray
Write-Host '  - Revisa la consola del emulador/dispositivo' -ForegroundColor Gray
Write-Host '  - Ejecuta: cd mobile-app' -ForegroundColor Cyan
Write-Host '  - Luego: npm start -c' -ForegroundColor Cyan
Write-Host ""

