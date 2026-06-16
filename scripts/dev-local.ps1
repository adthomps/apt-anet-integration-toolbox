param(
  [int]$Port = 8080
)

Write-Host "Starting local dev server on port $Port"
try {
  powershell -ExecutionPolicy Bypass -File .\scripts\start-on-port.ps1 $Port
} catch {
  Write-Host "Local dev failed: $_"; exit 1
}

Write-Host "Local dev started"
