@echo off
echo ========================================================
echo        Starting SuryaTrip Travel System
echo ========================================================
echo [1/2] Starting Laravel REST API Backend on http://127.0.0.1:8000 ...
start "SuryaTrip Backend (Laravel)" cmd /k "cd backend && php artisan serve --port=8000"

echo [2/2] Starting React + Vite Frontend on http://localhost:5173 ...
start "SuryaTrip Frontend (React)" cmd /k "cd frontend && npm run dev"

echo.
echo Both servers started!
echo Frontend: http://localhost:5173
echo Backend API: http://127.0.0.1:8000/api
echo.
echo Demo Accounts: available in the login modal during local dev.
echo ========================================================
