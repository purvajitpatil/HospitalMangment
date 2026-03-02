# Set JAVA_HOME for this session
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-17.0.16.8-hotspot"

Write-Host "Starting Hospital Management System..." -ForegroundColor Cyan
Write-Host ""

Write-Host "[1/3] Starting AI Microservice on port 8000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd ai-microservice; python main.py"

Start-Sleep -Seconds 3

Write-Host "[2/3] Starting Backend on port 8080..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:JAVA_HOME='C:\Program Files\Eclipse Adoptium\jdk-17.0.16.8-hotspot'; cd backend; mvn spring-boot:run"

Start-Sleep -Seconds 3

Write-Host "[3/3] Starting Frontend on port 3000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm install; npm start"

Write-Host ""
Write-Host "All services starting..." -ForegroundColor Yellow
Write-Host "AI Microservice: http://localhost:8000" -ForegroundColor White
Write-Host "Backend API:     http://localhost:8080/api" -ForegroundColor White
Write-Host "Frontend UI:     http://localhost:3000" -ForegroundColor White
Write-Host ""
Write-Host "Press any key to close this window..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")


