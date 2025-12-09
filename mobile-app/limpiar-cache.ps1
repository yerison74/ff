# Script para limpiar cache de Expo y Metro

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Limpiando Cache de Expo/Metro" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptPath

Write-Host "Limpiando cache de Metro..." -ForegroundColor Yellow
if (Test-Path ".metro") {
    Remove-Item -Recurse -Force ".metro" -ErrorAction SilentlyContinue
    Write-Host "  ✓ .metro eliminado" -ForegroundColor Green
}

if (Test-Path ".expo") {
    Remove-Item -Recurse -Force ".expo" -ErrorAction SilentlyContinue
    Write-Host "  ✓ .expo eliminado" -ForegroundColor Green
}

Write-Host ""
Write-Host "Limpiando node_modules/.cache..." -ForegroundColor Yellow
if (Test-Path "node_modules\.cache") {
    Remove-Item -Recurse -Force "node_modules\.cache" -ErrorAction SilentlyContinue
    Write-Host "  ✓ node_modules/.cache eliminado" -ForegroundColor Green
}

Write-Host ""
Write-Host "Limpiando watchman..." -ForegroundColor Yellow
try {
    watchman watch-del-all 2>&1 | Out-Null
    Write-Host "  ✓ Watchman limpiado" -ForegroundColor Green
} catch {
    Write-Host "  ⚠ Watchman no disponible (opcional)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Cache Limpiado" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Ahora ejecuta:" -ForegroundColor Yellow
Write-Host "  npm start" -ForegroundColor Cyan
Write-Host ""






