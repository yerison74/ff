# ============================================
# Script de Reinicio - Sistema de Mantenimientos
# Detiene todos los servicios y los reinicia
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

Write-Header "Reiniciando Sistema de Mantenimientos"

# Obtener la ruta del script
$ScriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectRoot = Split-Path -Parent $ScriptPath

# Paso 1: Detener todos los procesos Node.js
Write-ColorOutput "[1/3] Deteniendo procesos Node.js..." "Yellow"
try {
    $nodeProcesses = Get-Process node -ErrorAction SilentlyContinue
    if ($nodeProcesses) {
        $nodeProcesses | Stop-Process -Force -ErrorAction SilentlyContinue
        Start-Sleep -Seconds 2
        Write-ColorOutput "       Procesos Node.js detenidos" "Green"
    } else {
        Write-ColorOutput "       No hay procesos Node.js en ejecución" "Gray"
    }
} catch {
    Write-ColorOutput "       Error al detener procesos Node.js: $_" "Yellow"
}

# Paso 2: Detener emuladores de Android
Write-ColorOutput "[2/3] Deteniendo emuladores de Android..." "Yellow"
try {
    # Buscar SDK de Android
    $androidHome = $env:ANDROID_HOME
    if (-not $androidHome) {
        $androidHome = $env:ANDROID_SDK_ROOT
    }
    if (-not $androidHome) {
        $androidHome = "$env:LOCALAPPDATA\Android\Sdk"
    }
    
    if (Test-Path $androidHome) {
        $adbPath = Join-Path $androidHome "platform-tools\adb.exe"
        if (Test-Path $adbPath) {
            # Cerrar todos los emuladores
            $emulatorProcesses = Get-Process -Name "emulator*" -ErrorAction SilentlyContinue
            if ($emulatorProcesses) {
                $emulatorProcesses | Stop-Process -Force -ErrorAction SilentlyContinue
                Start-Sleep -Seconds 3
                Write-ColorOutput "       Emuladores detenidos" "Green"
            } else {
                Write-ColorOutput "       No hay emuladores en ejecución" "Gray"
            }
            
            # Cerrar servidor ADB (opcional, puede causar problemas)
            # & $adbPath kill-server 2>&1 | Out-Null
        }
    }
} catch {
    Write-ColorOutput "       Error al detener emuladores: $_" "Yellow"
}

# Paso 3: Detener procesos de Expo
Write-ColorOutput "[3/3] Deteniendo procesos de Expo..." "Yellow"
try {
    $expoProcesses = Get-Process -Name "expo*" -ErrorAction SilentlyContinue
    if ($expoProcesses) {
        $expoProcesses | Stop-Process -Force -ErrorAction SilentlyContinue
        Write-ColorOutput "       Procesos Expo detenidos" "Green"
    } else {
        Write-ColorOutput "       No hay procesos Expo en ejecución" "Gray"
    }
    
    # También buscar procesos relacionados con Metro bundler
    $metroProcesses = Get-Process | Where-Object { $_.ProcessName -like "*metro*" -or $_.CommandLine -like "*metro*" } -ErrorAction SilentlyContinue
    if ($metroProcesses) {
        $metroProcesses | Stop-Process -Force -ErrorAction SilentlyContinue
    }
} catch {
    Write-ColorOutput "       Error al detener procesos Expo: $_" "Yellow"
}

# Esperar un momento para que todo se cierre
Write-ColorOutput ""
Write-ColorOutput "Esperando a que los procesos se cierren completamente..." "Yellow"
Start-Sleep -Seconds 3

Write-Header "Servicios Detenidos"

# Ahora iniciar los servicios
Write-ColorOutput "Iniciando servicios..." "Yellow"
Write-ColorOutput ""

# Ejecutar el script de inicio (está en la misma carpeta scripts/)
$startScript = Join-Path $ScriptPath "iniciar-servicios.ps1"
if (Test-Path $startScript) {
    & $startScript
} else {
    Write-ColorOutput "ERROR: No se encontró el script iniciar-servicios.ps1 en $ScriptPath" "Red"
    exit 1
}

