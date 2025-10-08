# Bus Tracking System - GPS Simulator Starter
# This script starts the GPS data simulator

Write-Host "🛰️  Starting GPS Simulator..." -ForegroundColor Green
Write-Host "============================" -ForegroundColor Green

# Set environment variables
$env:TELEMETRY_HOST = "http://localhost"
$env:TELEMETRY_PORT = "3001"

Write-Host "📡 Simulator Configuration:" -ForegroundColor Cyan
Write-Host "   Target endpoint: $env:TELEMETRY_HOST`:$env:TELEMETRY_PORT/api/telemetry" -ForegroundColor White
Write-Host "   Number of buses: 7" -ForegroundColor White
Write-Host "   Update interval: 3 seconds" -ForegroundColor White
Write-Host ""

# Check if backend is running
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001/api/health" -Method GET -TimeoutSec 5 -ErrorAction Stop
    Write-Host "✅ Backend is running and reachable" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Warning: Backend may not be running on port 3001" -ForegroundColor Yellow
    Write-Host "   Make sure to start the backend first with: .\start-dev.ps1" -ForegroundColor Gray
    Write-Host ""
    $continue = Read-Host "Continue anyway? (y/N)"
    if ($continue -ne "y" -and $continue -ne "Y") {
        exit
    }
}

Write-Host "🚀 Starting GPS simulation..." -ForegroundColor Cyan
cd dev-scripts
node simulate_gps_to_node.js

Write-Host ""
Write-Host "📊 Simulation completed!" -ForegroundColor Green
Write-Host "Check the admin dashboard at http://localhost:3000/admin to see the live data" -ForegroundColor Gray
Write-Host ""
Write-Host "Press any key to exit..." -ForegroundColor Red
cd ..
Read-Host