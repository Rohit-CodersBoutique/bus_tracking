# Test Service Startup - Individual Service Testing
# This script starts services one by one to debug issues

Write-Host "Testing Bus Tracking System Services..." -ForegroundColor Green
Write-Host "=======================================" -ForegroundColor Green

# Function to test service
function Test-Service {
    param(
        [string]$Name,
        [string]$Command,
        [string]$WorkingDirectory = ".",
        [int]$TestPort,
        [string]$TestUrl
    )
    
    Write-Host ""
    Write-Host "Testing $Name..." -ForegroundColor Cyan
    Write-Host "Command: $Command" -ForegroundColor Gray
    Write-Host "Directory: $WorkingDirectory" -ForegroundColor Gray
    Write-Host "Expected Port: $TestPort" -ForegroundColor Gray
    Write-Host ""
    
    # Change to working directory and run command
    $originalLocation = Get-Location
    try {
        Set-Location $WorkingDirectory
        Write-Host "Starting service..." -ForegroundColor Yellow
        
        # Start the process in background
        $process = Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit", "-Command", $Command -PassThru -WindowStyle Normal
        
        Write-Host "Process started with ID: $($process.Id)" -ForegroundColor Green
        Write-Host "Waiting 5 seconds for startup..." -ForegroundColor Yellow
        Start-Sleep -Seconds 5
        
        # Test if port is listening
        try {
            $connection = Test-NetConnection -ComputerName "localhost" -Port $TestPort -WarningAction SilentlyContinue
            if ($connection.TcpTestSucceeded) {
                Write-Host "✅ $Name is running on port $TestPort" -ForegroundColor Green
                if ($TestUrl) {
                    Write-Host "   URL: $TestUrl" -ForegroundColor White
                }
                return $true
            } else {
                Write-Host "❌ $Name is not responding on port $TestPort" -ForegroundColor Red
                return $false
            }
        } catch {
            Write-Host "❌ Failed to test port $TestPort" -ForegroundColor Red
            return $false
        }
        
    } finally {
        Set-Location $originalLocation
    }
}

# Test each service
Write-Host "Press Enter to start testing services..." -ForegroundColor Yellow
Read-Host

# Test Backend
$backendSuccess = Test-Service -Name "Backend Server" -Command "pnpm run dev" -WorkingDirectory "backend" -TestPort 3001 -TestUrl "http://localhost:3001/api"

Read-Host "Press Enter to continue to Frontend test..."

# Test Frontend
$frontendSuccess = Test-Service -Name "Frontend" -Command "pnpm dev" -WorkingDirectory "frontend" -TestPort 3000 -TestUrl "http://localhost:3000"

Read-Host "Press Enter to continue to AI Microservice test..."

# Test AI Microservice
$aiSuccess = Test-Service -Name "AI Microservice" -Command "python app.py" -WorkingDirectory "ai-microservice" -TestPort 5000 -TestUrl "http://localhost:5000"

Read-Host "Press Enter to continue to Camera Backend test..."

# Test Camera Backend
$cameraSuccess = Test-Service -Name "Camera Backend" -Command "python main.py" -WorkingDirectory "Camera-backend" -TestPort 5001 -TestUrl "http://localhost:5001"

# Summary
Write-Host ""
Write-Host "Service Test Results:" -ForegroundColor Magenta
Write-Host "===================" -ForegroundColor Magenta
Write-Host "Backend Server:  $(if($backendSuccess) { '✅ SUCCESS' } else { '❌ FAILED' })" -ForegroundColor $(if($backendSuccess) { 'Green' } else { 'Red' })
Write-Host "Frontend:        $(if($frontendSuccess) { '✅ SUCCESS' } else { '❌ FAILED' })" -ForegroundColor $(if($frontendSuccess) { 'Green' } else { 'Red' })
Write-Host "AI Microservice: $(if($aiSuccess) { '✅ SUCCESS' } else { '❌ FAILED' })" -ForegroundColor $(if($aiSuccess) { 'Green' } else { 'Red' })
Write-Host "Camera Backend:  $(if($cameraSuccess) { '✅ SUCCESS' } else { '❌ FAILED' })" -ForegroundColor $(if($cameraSuccess) { 'Green' } else { 'Red' })

if ($backendSuccess -and $frontendSuccess) {
    Write-Host ""
    Write-Host "🎉 Core services are working! You can access:" -ForegroundColor Green
    Write-Host "   Main App: http://localhost:3000" -ForegroundColor White
    Write-Host "   Admin Dashboard: http://localhost:3000/admin" -ForegroundColor White  
    Write-Host "   Bus Tracker: http://localhost:3000/tracker" -ForegroundColor White
}

Write-Host ""
Write-Host "Press any key to exit..." -ForegroundColor Red
Read-Host