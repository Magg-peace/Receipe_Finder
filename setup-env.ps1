# Setup script to configure package download locations
# Run this in PowerShell to set environment variables for the session

# Set npm configuration
npm config set prefix "e:/ReceipeFolder"
npm config set cache "e:/ReceipeFolder/.npm-cache"

# Set Python pip target
$env:PIP_TARGET = "e:/ReceipeFolder/python_packages"
$env:PYTHONPATH = "e:/ReceipeFolder/python_packages"

# Set environment variables for this session
$env:NPM_CONFIG_PREFIX = "e:/ReceipeFolder"
$env:NPM_CONFIG_CACHE = "e:/ReceipeFolder/.npm-cache"

Write-Host "Environment configured for local package installation in e:/ReceipeFolder" -ForegroundColor Green
Write-Host "npm packages will be installed to: e:/ReceipeFolder/node_modules" -ForegroundColor Cyan
Write-Host "Python packages will be installed to: e:/ReceipeFolder/python_packages" -ForegroundColor Cyan
