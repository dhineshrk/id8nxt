$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ScriptDir

function Refresh-Path {
  $machinePath = [System.Environment]::GetEnvironmentVariable("Path", "Machine")
  $userPath = [System.Environment]::GetEnvironmentVariable("Path", "User")
  $env:Path = "$machinePath;$userPath"
}

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host "[PulseOps] Node.js not found. Installing Node.js LTS..."
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
    Refresh-Path
  } elseif (Get-Command choco -ErrorAction SilentlyContinue) {
    choco install nodejs-lts -y
    Refresh-Path
  } else {
    Write-Host "[PulseOps] Please install Node.js LTS from https://nodejs.org and re-run start.bat"
    exit 1
  }
}

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host "[PulseOps] Node.js was installed, but PATH needs a new terminal. Please open a new terminal and run start.bat"
  exit 1
}

node "$ScriptDir\scripts\start.mjs"
