@echo off
echo.
echo ========================================
echo Hospital Management System - Quick Open
echo ========================================
echo.
echo Choose an option:
echo.
echo [1] Open Frontend (Main UI)
echo [2] Open Backend API
echo [3] Open AI Microservice
echo [4] Open All
echo [5] Exit
echo.
set /p choice="Enter your choice (1-5): "

if "%choice%"=="1" (
    echo Opening Frontend...
    start http://localhost:3000
)
if "%choice%"=="2" (
    echo Opening Backend API...
    start http://localhost:8080/api
)
if "%choice%"=="3" (
    echo Opening AI Microservice...
    start http://localhost:8000
)
if "%choice%"=="4" (
    echo Opening all services...
    start http://localhost:3000
    start http://localhost:8000
    start http://localhost:8080/api
)
if "%choice%"=="5" (
    exit
)

echo.
pause




