param(
  [string]$PagesUrl = "https://apt-anet-integration-toolbox.pages.dev",
  [string]$WorkerUrl = "https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/api/get-auth-config"
)

Write-Host "Testing Pages (canonical): $PagesUrl"
try {
  $resp = Invoke-WebRequest -Uri $PagesUrl -UseBasicParsing -TimeoutSec 20
  if ($resp.StatusCode -ge 200 -and $resp.StatusCode -lt 400) {
    Write-Host "Pages OK ($($resp.StatusCode))"
  } else {
    throw "Pages returned status $($resp.StatusCode)"
  }
} catch {
  Write-Host "Pages FAILED: $_"; exit 1
}

Write-Host "Testing Worker (config): $WorkerUrl"
try {
  $json = Invoke-RestMethod -Uri $WorkerUrl -TimeoutSec 20
  if ($json.success -eq $true -and $json.clientKey -and $json.apiLoginId) {
    Write-Host "Worker OK (apiLoginId=$($json.apiLoginId))"
  } else {
    throw "Worker returned unexpected payload: $($json | ConvertTo-Json -Compress)"
  }
} catch {
  Write-Host "Worker FAILED: $_"; exit 1
}

Write-Host "Smoke tests passed"
