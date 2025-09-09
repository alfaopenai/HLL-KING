# PowerShell script to add Node.js to system PATH permanently
# Run this script as Administrator

# Check if running as Administrator
if (-NOT ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")) {
    Write-Host "This script requires Administrator privileges. Please run PowerShell as Administrator." -ForegroundColor Red
    exit 1
}

# Node.js installation path
$nodejsPath = "C:\Program Files\nodejs"

# Check if Node.js is installed
if (-not (Test-Path $nodejsPath)) {
    Write-Host "Node.js not found at $nodejsPath" -ForegroundColor Red
    Write-Host "Please install Node.js first or update the path in this script." -ForegroundColor Red
    exit 1
}

# Get current system PATH
$currentPath = [Environment]::GetEnvironmentVariable("Path", "Machine")

# Check if Node.js is already in PATH
if ($currentPath -like "*$nodejsPath*") {
    Write-Host "Node.js is already in the system PATH." -ForegroundColor Green
    exit 0
}

# Add Node.js to system PATH
$newPath = $currentPath + ";" + $nodejsPath
[Environment]::SetEnvironmentVariable("Path", $newPath, "Machine")

Write-Host "Node.js has been added to the system PATH successfully!" -ForegroundColor Green
Write-Host "Path added: $nodejsPath" -ForegroundColor Green
Write-Host "You may need to restart your terminal or computer for changes to take effect." -ForegroundColor Yellow

# Verify the change
$updatedPath = [Environment]::GetEnvironmentVariable("Path", "Machine")
if ($updatedPath -like "*$nodejsPath*") {
    Write-Host "Verification successful: Node.js is now in the system PATH." -ForegroundColor Green
} else {
    Write-Host "Warning: Could not verify the PATH change." -ForegroundColor Yellow
}
