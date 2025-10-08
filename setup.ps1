# Bus Tracking System - Setup Script
# This script sets up the development environment

Write-Host "🛠️  Setting up Bus Tracking System..." -ForegroundColor Green
Write-Host "====================================" -ForegroundColor Green

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed. Please install Node.js first." -ForegroundColor Red
    exit 1
}

# Check if Python is installed
try {
    $pythonVersion = python --version
    Write-Host "✅ Python version: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Python is not installed. Please install Python first." -ForegroundColor Red
    exit 1
}

# Check if pnpm is installed
try {
    $pnpmVersion = pnpm --version
    Write-Host "✅ pnpm version: $pnpmVersion" -ForegroundColor Green
} catch {
    Write-Host "⚠️  pnpm not found. Installing pnpm..." -ForegroundColor Yellow
    npm install -g pnpm
}

# Install backend dependencies
Write-Host "📦 Installing backend dependencies..." -ForegroundColor Cyan
cd backend
pnpm install
cd ..

# Install frontend dependencies
Write-Host "📦 Installing frontend dependencies..." -ForegroundColor Cyan
cd frontend
pnpm install
cd ..

# Create Python virtual environments for AI services
Write-Host "🐍 Setting up Python environments for AI services..." -ForegroundColor Cyan

# AI Microservice
if (-not (Test-Path "ai-microservice\venv")) {
    Write-Host "Creating virtual environment for AI microservice..." -ForegroundColor Yellow
    cd ai-microservice
    python -m venv venv
    .\venv\Scripts\Activate.ps1
    pip install -r requirements.txt
    deactivate
    cd ..
}

# Camera Backend
if (-not (Test-Path "Camera-backend\venv")) {
    Write-Host "Creating virtual environment for Camera backend..." -ForegroundColor Yellow
    cd Camera-backend
    python -m venv venv
    .\venv\Scripts\Activate.ps1
    pip install -r requirements.txt
    deactivate
    cd ..
}

# Create required directories
Write-Host "📁 Creating required directories..." -ForegroundColor Cyan
$directories = @(
    "backend\backend_logs",
    "backend\uploads",
    "config"
)

foreach ($dir in $directories) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force
        Write-Host "Created: $dir" -ForegroundColor Gray
    }
}

# Seed the database with simulator data
Write-Host "🌱 Seeding database with simulator data..." -ForegroundColor Cyan
cd backend
node scripts/seedSimulatorData.js --clear
cd ..

Write-Host ""
Write-Host "✅ Setup completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "🚀 To start the development environment, run:" -ForegroundColor Magenta
Write-Host "   .\start-dev.ps1" -ForegroundColor White
Write-Host ""
Write-Host "📚 Documentation:" -ForegroundColor Yellow
Write-Host "   - Frontend runs on: http://localhost:3000" -ForegroundColor Gray
Write-Host "   - Backend API on:   http://localhost:3001" -ForegroundColor Gray
Write-Host "   - AI services on:   http://localhost:5000-5001" -ForegroundColor Gray
Write-Host ""
Write-Host "Press any key to exit..." -ForegroundColor Red
Read-Host