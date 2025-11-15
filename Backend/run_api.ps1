# PowerShell script to run CLIP API
$ErrorActionPreference = "Stop"

# Get the script directory
$scriptDir = Split-Path -Parent -Path $MyInvocation.MyCommand.Definition

# Activate virtual environment
Write-Host "🔄 Activating virtual environment..." -ForegroundColor Yellow
& "$scriptDir\..\\.venv\Scripts\Activate.ps1"

# Check if activation worked
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to activate virtual environment" -ForegroundColor Red
    exit 1
}

# Start Flask API
Write-Host "🚀 Starting CLIP API server..." -ForegroundColor Green
python "$scriptDir\clip_api.py"
