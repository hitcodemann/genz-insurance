@echo off
echo ============================================
echo   GenZ Insurance Copilot - Starting App
echo ============================================
echo.

set PATH=%PATH%;C:\Program Files\nodejs

cd /d "%~dp0"

echo [1/3] Installing dependencies if needed...
if not exist "backend\node_modules\" (
  cd backend && call npm install && cd ..
)
if not exist "frontend\node_modules\" (
  cd frontend && call npm install && cd ..
)

echo.
echo [2/3] Starting backend API on http://localhost:5000 ...
start "GenZ Backend" cmd /k "cd /d %~dp0backend && npm run start:all"

timeout /t 8 /nobreak > nul

echo.
echo [3/3] Starting frontend on http://localhost:5173 ...
start "GenZ Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ============================================
echo   App is starting!
echo   Open: http://localhost:5173
echo.
echo   Demo Login: alex@demo.com / password123
echo   Admin Login: admin@genzinsurance.com / admin123
echo ============================================
pause
