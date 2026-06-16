
# Utility to check and free up ports, then start frontend and backend processes
# Windows PowerShell version
# Usage: Edit FRONTEND_PORT, BACKEND_PORT, FRONTEND_COMMAND, BACKEND_COMMAND as needed

param(
    [int]$FRONTEND_PORT = 8081,
    [string]$FRONTEND_COMMAND = "npm run dev",
    [int]$BACKEND_PORT = 8787,
    # Start Cloudflare Worker dev server from the apps/worker folder
    [string]$BACKEND_COMMAND = "pushd apps/worker; pnpm dev; popd"
)

function Kill-Port {
    param([int]$Port)
    $tcpConnections = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
    if ($tcpConnections) {
        $pids = $tcpConnections | Select-Object -ExpandProperty OwningProcess | Sort-Object -Unique
        foreach ($procId in $pids) {
            try {
                Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
                Write-Host "Killed process $procId using port $Port"
            } catch {
                Write-Host "Failed to kill process $procId"
            }
        }
    } else {
        Write-Host "Port $Port is free."
    }
}

# Kill frontend port if needed
Kill-Port -Port $FRONTEND_PORT
# Kill backend port if needed
Kill-Port -Port $BACKEND_PORT

# Start frontend process
Write-Host "Starting frontend: $FRONTEND_COMMAND on port $FRONTEND_PORT"
Start-Process powershell -ArgumentList "-NoProfile -Command $FRONTEND_COMMAND" -WindowStyle Normal

# Start backend process
Write-Host "Starting backend: $BACKEND_COMMAND on port $BACKEND_PORT"
Start-Process powershell -ArgumentList "-NoProfile -Command $BACKEND_COMMAND" -WindowStyle Normal
