param(
  [string]$WorkerBase = "https://apt-anet-integration-toolbox-worker.apt-account.workers.dev"
)

$base = $WorkerBase.TrimEnd('/')
$apiBase = "$base/api"

Write-Host "Testing /api/get-auth-config at: $apiBase/get-auth-config"

try {
  $resp = Invoke-RestMethod -Uri "$apiBase/get-auth-config" -TimeoutSec 20
  if ($resp.success -ne $true -or -not $resp.clientKey -or -not $resp.apiLoginId) {
    throw "Unexpected payload: $($resp | ConvertTo-Json -Compress)"
  }
  Write-Host "Auth config OK (apiLoginId=$($resp.apiLoginId))"
} catch {
  Write-Host "Auth config FAILED: $_"; exit 1
}

Write-Host "Auth config smoke passed"