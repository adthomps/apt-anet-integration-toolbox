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
$auth = Invoke-RestMethod -Uri "$apiBase/get-auth-config?environmentName=sandbox&gatewayFlavor=general" -TimeoutSec 20
if ($auth.success -ne $true -or $auth.data.environment.name -ne 'sandbox') { throw 'Sandbox routing could not be verified; no gateway action sent.' }


Write-Host "Testing hosted profile token: $apiBase/get-hosted-profile-token for profile $CustomerProfileId"

try {
  $body = @{
    customerProfileId = $CustomerProfileId;
    displayMode = "redirect";
    returnUrl = "$WorkerBase/accept-hosted-return";
    environmentName = 'sandbox'; gatewayFlavor = 'general'; debug = $false
  } | ConvertTo-Json
  $resp = Invoke-RestMethod -Uri "$apiBase/get-hosted-profile-token?environmentName=sandbox&gatewayFlavor=general" -Method Post -ContentType 'application/json' -Body $body -TimeoutSec 30
  if ($resp.success -ne $true -or -not $resp.data.token -or -not $resp.data.gatewayUrl) {
    throw "Unexpected payload: [response omitted]"
  }
  Write-Host "Hosted profile token OK (length=$($resp.data.token.Length))"
  Write-Host "Hosted profile token smoke passed"
} catch {
  Write-Host "Hosted profile token FAILED (details suppressed)"; exit 1
}
