param(
  [string]$WorkerBase = "https://apt-anet-integration-toolbox-worker.apt-account.workers.dev"
)

$base = $WorkerBase.TrimEnd('/')
$apiBase = "$base/api"

Write-Host "Testing Accept Hosted token endpoint: $apiBase/accept-hosted-token"

try {
  # Match Worker schema: amount under customerInfo; include redirect returnUrl
  $returnUrl = "$WorkerBase/accept-hosted-return"
  $bodyObj = @{ 
    displayMode = "redirect";
    returnUrl = $returnUrl;
    customerInfo = @{ amount = 19.99 }
  }
  $body = $bodyObj | ConvertTo-Json
  $resp = Invoke-RestMethod -Uri "$apiBase/accept-hosted-token" -Method Post -ContentType 'application/json' -Body $body -TimeoutSec 20
  if ($resp.success -ne $true -or -not $resp.token) {
    throw "Unexpected payload: $($resp | ConvertTo-Json -Compress)"
  }
  Write-Host "Token OK (length=$($resp.token.Length))"
} catch {
  Write-Host "Accept Hosted FAILED: $_"; exit 1
}

Write-Host "All Accept Hosted smoke tests passed"
