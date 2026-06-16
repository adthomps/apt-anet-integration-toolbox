param(
  [string]$WorkerBase = "https://apt-anet-integration-toolbox-worker.apt-account.workers.dev",
  [string]$CustomerProfileId
)

if (-not $CustomerProfileId) {
  Write-Host "Usage: powershell -File scripts/smoke-hosted-profile-token.ps1 -CustomerProfileId <ID>"
  exit 2
}

$base = $WorkerBase.TrimEnd('/')
$apiBase = "$base/api"

Write-Host "Testing hosted profile token: $apiBase/get-hosted-profile-token for profile $CustomerProfileId"

try {
  $body = @{ 
    customerProfileId = $CustomerProfileId; 
    displayMode = "redirect"; 
    returnUrl = "$WorkerBase/accept-hosted-return"; 
    debug = $false 
  } | ConvertTo-Json
  $resp = Invoke-RestMethod -Uri "$apiBase/get-hosted-profile-token" -Method Post -ContentType 'application/json' -Body $body -TimeoutSec 30
  if ($resp.success -ne $true -or -not $resp.token -or -not $resp.gatewayUrl) {
    throw "Unexpected payload: $($resp | ConvertTo-Json -Compress)"
  }
  Write-Host "Hosted profile token OK (length=$($resp.token.Length))"
  Write-Host "Hosted profile token smoke passed"
} catch {
  Write-Host "Hosted profile token FAILED: $_"; exit 1
}