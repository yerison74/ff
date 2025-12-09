# ============================================
# Script: inicio-total.ps1
# Inicia: Backend + API + Web Admin + Mobile App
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

# Obtener la ruta del script y del proyecto
$ScriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectRoot = Split-Path -Parent $ScriptPath

# Verificar que estamos en el directorio correcto
if (-not (Test-Path "$ProjectRoot\backend\package.json")) {
    Write-ColorOutput "ERROR: No se encontró el directorio backend." "Red"
    exit 1
}

Write-Header "Iniciando Backend + API + Web Admin + Mobile App"

# Paso 1: Detener servicios anteriores
Write-ColorOutput "[1/5] Deteniendo servicios anteriores..." "Yellow"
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
Write-ColorOutput "[2/5] Verificando dependencias..." "Yellow"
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
Write-ColorOutput "[3/5] Iniciando Backend (Puerto 3001)..." "Yellow"
$backendPath = "$ProjectRoot\backend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendPath'; Write-Host '`n=== BACKEND API (Puerto 3001) ===' -ForegroundColor Green; Write-Host 'Iniciando servidor...' -ForegroundColor Gray; npm start"
Start-Sleep -Seconds 3
Write-ColorOutput "       Backend iniciado en nueva ventana" "Green"

# Paso 4: Iniciar Web Admin
Write-ColorOutput "[4/5] Iniciando Web Admin (Puerto 3000)..." "Yellow"
Start-Sleep -Seconds 4  # Esperar a que el backend se inicialice
$webAdminPath = "$ProjectRoot\web-admin"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$webAdminPath'; Write-Host '`n=== WEB ADMIN (Puerto 3000) ===' -ForegroundColor Cyan; Write-Host 'Iniciando aplicación React...' -ForegroundColor Gray; npm start"
Start-Sleep -Seconds 2
Write-ColorOutput "       Web Admin iniciado en nueva ventana" "Green"

# Paso 5: Iniciar Mobile App
Write-ColorOutput "[5/5] Iniciando Mobile App..." "Yellow"
Start-Sleep -Seconds 4  # Esperar a que el backend y web se inicialicen
$mobileAppPath = "$ProjectRoot\mobile-app"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$mobileAppPath'; Write-Host '`n=== MOBILE APP (Expo) ===' -ForegroundColor Magenta; Write-Host 'Backend API: http://localhost:3001' -ForegroundColor Gray; Write-Host 'Web Admin: http://localhost:3000' -ForegroundColor Gray; Write-Host '`nPresiona `"w`" para abrir en navegador web' -ForegroundColor Yellow; Write-Host 'O escanea el QR con Expo Go en tu teléfono' -ForegroundColor Yellow; Write-Host '`nIniciando Expo...' -ForegroundColor Gray; npm start"
Start-Sleep -Seconds 2
Write-ColorOutput "       Mobile App iniciado en nueva ventana" "Green"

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
    Write-ColorOutput "     Health: http://localhost:3001/health" "Gray"
} else {
    Write-ColorOutput "[!] Backend API - Verificando..." "Yellow"
}

if ($webAdminActive) {
    Write-ColorOutput "[OK] Web Admin - Puerto 3000 activo" "Green"
    Write-ColorOutput "     URL: http://localhost:3000" "Gray"
} else {
    Write-ColorOutput "[!] Web Admin - Verificando..." "Yellow"
}

Write-ColorOutput "[OK] Mobile App - Expo iniciado" "Green"
Write-ColorOutput "     Presiona 'w' en la ventana de Expo para abrir en navegador" "Gray"
Write-ColorOutput "     O escanea el QR con Expo Go en tu teléfono" "Gray"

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
Write-ColorOutput "  1. Backend API (Puerto 3001)" "Cyan"
Write-ColorOutput "  2. Web Admin (Puerto 3000)" "Cyan"
Write-ColorOutput "  3. Mobile App (Expo)" "Cyan"
Write-ColorOutput ""
Write-ColorOutput "Para detener los servicios:" "White"
Write-ColorOutput "  - Cierra las ventanas de PowerShell" "Gray"
Write-ColorOutput "  - O presiona Ctrl+C en cada ventana" "Gray"
Write-ColorOutput ""
Write-ColorOutput "URLs de acceso:" "White"
Write-ColorOutput "  - Web Admin: http://localhost:3000" "Cyan"
Write-ColorOutput "  - API Backend: http://localhost:3001" "Cyan"
Write-ColorOutput "  - Health Check: http://localhost:3001/health" "Cyan"
Write-ColorOutput "  - Mobile App: Presiona 'w' en Expo para abrir en navegador" "Cyan"
Write-ColorOutput ""
Write-ColorOutput "¡Listo! Todos los servicios están iniciándose." "Green"
Write-ColorOutput ""






