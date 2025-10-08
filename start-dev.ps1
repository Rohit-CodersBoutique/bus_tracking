# Bus Tracking System - Development Startup Script
# This script starts all services required for the bus tracking system

Write-Host "Starting Bus Tracking System..." -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green

# Set environment variables
$env:TELEMETRY_HOST = "http://localhost"
$env:TELEMETRY_PORT = "3001"
$env:NEXT_PORT = "3000"  # For Next.js frontend
$env:AI_PORT = "5000"    # For AI microservice

# Create log directories
if (-not (Test-Path "backend\backend_logs")) {
    New-Item -ItemType Directory -Path "backend\backend_logs" -Force
    Write-Host "Created backend logs directory" -ForegroundColor Yellow
}

# Function to start service in new window
function Start-Service {
    param(
        [string]$Name,
        [string]$Command,
        [string]$WorkingDirectory = ".",
        [string]$WindowTitle
    )
    
    Write-Host "Starting $Name..." -ForegroundColor Cyan
    
    $startInfo = New-Object System.Diagnostics.ProcessStartInfo
    $startInfo.FileName = "powershell.exe"
    $startInfo.Arguments = "-NoExit -Command `"cd '$WorkingDirectory'; $Command; Write-Host 'Press any key to close...' -ForegroundColor Red; Read-Host`""
    $startInfo.WorkingDirectory = $PWD
    $startInfo.UseShellExecute = $true
    $startInfo.CreateNoWindow = $false
    
    if ($WindowTitle) {
        $startInfo.Arguments = "-NoExit -Command `"cd '$WorkingDirectory'; `$host.ui.RawUI.WindowTitle='$WindowTitle'; $Command; Write-Host 'Press any key to close...' -ForegroundColor Red; Read-Host`""
    }
    
    [System.Diagnostics.Process]::Start($startInfo) | Out-Null
    Start-Sleep -Seconds 2
}

# Start Backend (Node.js/Express with Socket.IO)
Start-Service -Name "Backend Server" -Command "pnpm run dev" -WorkingDirectory "backend" -WindowTitle "Bus Tracking Backend (Port 3001)"

# Start Frontend (Next.js)
Start-Service -Name "Frontend" -Command "`$env:PORT=3000; pnpm dev" -WorkingDirectory "frontend" -WindowTitle "Bus Tracking Frontend (Port 3000)"

# Start AI Microservice (Flask)
Start-Service -Name "AI Microservice" -Command "`$env:PORT=5000; python app.py" -WorkingDirectory "ai-microservice" -WindowTitle "AI Microservice (Port 5000)"

# Start Camera Backend (FastAPI)
Start-Service -Name "Camera Backend" -Command "python main.py" -WorkingDirectory "Camera-backend" -WindowTitle "Camera Backend (Port 5001)"

Write-Host ""
Write-Host "All services started successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Access URLs:" -ForegroundColor Magenta
Write-Host "   Frontend (Main App): http://localhost:3000" -ForegroundColor White
Write-Host "   Admin Dashboard:     http://localhost:3000/admin" -ForegroundColor White
Write-Host "   Bus Tracker:         http://localhost:3000/tracker" -ForegroundColor White
Write-Host "   Simulator:           http://localhost:3000/simulator" -ForegroundColor White
Write-Host "   Backend API:         http://localhost:3001/api" -ForegroundColor White
Write-Host "   AI Microservice:     http://localhost:5000" -ForegroundColor White
Write-Host "   Camera Backend:      http://localhost:5001" -ForegroundColor White
Write-Host ""
Write-Host "Optional commands:" -ForegroundColor Yellow
Write-Host "   Run data seeder:     pnpm run dev:seed" -ForegroundColor Gray
Write-Host "   Start GPS simulator: pnpm run dev:simulator" -ForegroundColor Gray
Write-Host ""
Write-Host "Press any key to exit this window..." -ForegroundColor Red
Read-Host