# GenZ Insurance Copilot - Start Script
$ErrorActionPreference = "Stop"
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  GenZ Insurance Copilot - Starting App" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan

Set-Location $PSScriptRoot

if (-not (Test-Path "backend\node_modules")) {
  Write-Host "[1/3] Installing backend dependencies..." -ForegroundColor Yellow
  Set-Location backend; npm install; Set-Location ..
} else {
  Write-Host "[1/3] Backend dependencies OK" -ForegroundColor Green
}

if (-not (Test-Path "frontend\node_modules")) {
  Write-Host "[1/3] Installing frontend dependencies..." -ForegroundColor Yellow
  Set-Location frontend; npm install; Set-Location ..
} else {
  Write-Host "[1/3] Frontend dependencies OK" -ForegroundColor Green
}

Write-Host "[2/3] Starting backend on http://localhost:5000 ..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; npm run start:all"

Start-Sleep -Seconds 10

Write-Host "[3/3] Starting frontend on http://localhost:5173 ..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; npm run dev"

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "  App is starting!" -ForegroundColor Green
Write-Host "  Open: http://localhost:5173" -ForegroundColor White
Write-Host ""
Write-Host "  Demo: alex@demo.com / password123" -ForegroundColor Gray
Write-Host "  Admin: admin@genzinsurance.com / admin123" -ForegroundColor Gray
Write-Host "============================================" -ForegroundColor Green
