# Script para obtener la IP del servidor para compartir con desarrolladores
# Ejecuta este script para obtener la información de conexión del backend

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  INFORMACIÓN DEL BACKEND" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Obtener IPs de las interfaces de red
$networkAdapters = Get-NetIPAddress -AddressFamily IPv4 | Where-Object { 
    $_.IPAddress -notlike "127.*" -and 
    $_.IPAddress -notlike "169.254.*" 
} | Select-Object IPAddress, InterfaceAlias

if ($networkAdapters.Count -eq 0) {
    Write-Host "❌ No se encontraron interfaces de red activas" -ForegroundColor Red
    exit 1
}

Write-Host "📍 IPs disponibles del servidor:" -ForegroundColor Yellow
Write-Host ""

$ipCount = 1
$ips = @()

foreach ($adapter in $networkAdapters) {
    $ip = $adapter.IPAddress
    $interface = $adapter.InterfaceAlias
    $ips += $ip
    
    Write-Host "  [$ipCount] $ip" -ForegroundColor Green
    Write-Host "      Interfaz: $interface" -ForegroundColor Gray
    Write-Host ""
    $ipCount++
}

# Si hay múltiples IPs, preguntar cuál usar
$selectedIP = $ips[0]
if ($ips.Count -gt 1) {
    Write-Host "Selecciona la IP a usar (1-$($ips.Count)) [1]: " -NoNewline -ForegroundColor Yellow
    $selection = Read-Host
    if ($selection -match '^\d+$' -and [int]$selection -ge 1 -and [int]$selection -le $ips.Count) {
        $selectedIP = $ips[[int]$selection - 1]
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  INFORMACIÓN PARA COMPARTIR" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "🔌 URL Base del Backend:" -ForegroundColor Yellow
Write-Host "   http://$selectedIP:3001/api" -ForegroundColor Green
Write-Host ""

Write-Host "🏥 Health Check:" -ForegroundColor Yellow
Write-Host "   http://$selectedIP:3001/health" -ForegroundColor Green
Write-Host ""

Write-Host "📱 Para Expo Go:" -ForegroundColor Yellow
Write-Host "   Usa esta IP en tu configuración:" -ForegroundColor White
Write-Host "   const SERVER_IP = '$selectedIP';" -ForegroundColor Green
Write-Host ""

# Verificar si el backend está corriendo
Write-Host "🔍 Verificando si el backend está corriendo..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001/health" -TimeoutSec 2 -UseBasicParsing -ErrorAction Stop
    Write-Host "✅ Backend está corriendo en localhost:3001" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Backend no responde en localhost:3001" -ForegroundColor Yellow
    Write-Host "   Asegúrate de iniciar el backend antes de compartir la IP" -ForegroundColor Gray
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Copiar al portapapeles (opcional)
Write-Host "¿Copiar IP al portapapeles? (S/N) [N]: " -NoNewline -ForegroundColor Yellow
$copy = Read-Host
if ($copy -eq 'S' -or $copy -eq 's') {
    Set-Clipboard -Value $selectedIP
    Write-Host "✅ IP copiada al portapapeles: $selectedIP" -ForegroundColor Green
}

Write-Host ""
Write-Host "📄 Documentación completa:" -ForegroundColor Yellow
Write-Host "   - GUIA_DESARROLLADOR_EXPO.md" -ForegroundColor White
Write-Host "   - INFORMACION_BACKEND_DESARROLLADOR.md" -ForegroundColor White
Write-Host ""





