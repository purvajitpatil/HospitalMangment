@echo off
echo Starting Hospital Management System...
echo.

echo [1/3] Starting AI Microservice on port 8000...
start "AI Microservice" cmd /k "cd ai-microservice && python main.py"

timeout /t 3 /nobreak >nul

echo [2/3] Starting Backend on port 8080...
start "Backend API" cmd /k "set JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.16.8-hotspot && cd backend && mvn spring-boot:run"

timeout /t 3 /nobreak >nul

echo [3/3] Starting Frontend on port 3000...
start "Frontend" cmd /k "cd frontend && npm install && npm start"

echo.
echo All services starting...
echo AI Microservice: http://localhost:8000
echo Backend API: http://localhost:8080/api
echo Frontend UI: http://localhost:3000
echo.
pause

`   