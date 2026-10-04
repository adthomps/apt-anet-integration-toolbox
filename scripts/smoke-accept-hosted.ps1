param(
  [string]$WorkerBase = "https://apt-anet-integration-toolbox-worker.apt-account.workers.dev"
)

$base = $WorkerBase.TrimEnd('/')
$apiBase = "$base/api"
$auth = Invoke-RestMethod -Uri "$apiBase/get-auth-config?environmentName=sandbox&gatewayFlavor=general" -TimeoutSec 20
if ($auth.success -ne $true -or $auth.data.environment.name -ne 'sandbox') { throw 'Sandbox routing could not be verified; no gateway action sent.' }


Write-Host "Testing Accept Hosted token endpoint: $apiBase/accept-hosted-token?environmentName=sandbox&gatewayFlavor=general"

try {
  # Match Worker schema: amount under customerInfo; include redirect returnUrl
  $returnUrl = "$WorkerBase/accept-hosted-return"
  $bodyObj = @{
    environmentName = "sandbox"; gatewayFlavor = "general"; displayMode = "redirect";
    returnUrl = $returnUrl;
    customerInfo = @{ amount = 19.99 }
  }
  $body = $bodyObj | ConvertTo-Json
  $resp = Invoke-RestMethod -Uri "$apiBase/accept-hosted-token?environmentName=sandbox&gatewayFlavor=general" -Method Post -ContentType 'application/json' -Body $body -TimeoutSec 20
  if ($resp.success -ne $true -or -not $resp.data.token) {
    throw "Unexpected payload: [response omitted]"
  }
  Write-Host "Token OK (length=$($resp.data.token.Length))"
} catch {
  Write-Host "Accept Hosted FAILED (details suppressed)"; exit 1
}

Write-Host "All Accept Hosted smoke tests passed"
