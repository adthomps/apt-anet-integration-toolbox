param(
  [string]$WorkerBase = "https://apt-anet-integration-toolbox-worker.apt-account.workers.dev",
  [string]$TestEmail = "smoke+${([guid]::NewGuid().ToString().Substring(0,8))}@example.com"
)

$base = $WorkerBase.TrimEnd('/')
$apiBase = "$base/api"
$auth = Invoke-RestMethod -Uri "$apiBase/get-auth-config?environmentName=sandbox&gatewayFlavor=general" -TimeoutSec 20
if ($auth.success -ne $true -or $auth.data.environment.name -ne 'sandbox') { throw 'Sandbox routing could not be verified; no gateway action sent.' }


Write-Host "Creating customer profile via: $apiBase/create-customer-profile?environmentName=sandbox&gatewayFlavor=general"

try {
  $cust = @{
    customerInfo = @{
      firstName = "Smoke"; lastName = "Test"; email = $TestEmail
    };
    environmentName = 'sandbox'; gatewayFlavor = 'general'; debug = $false
  } | ConvertTo-Json
  $create = Invoke-RestMethod -Uri "$apiBase/create-customer-profile?environmentName=sandbox&gatewayFlavor=general" -Method Post -ContentType 'application/json' -Body $cust -TimeoutSec 30
  if ($create.success -ne $true -or -not $create.data.customerProfileId) { throw "Create failed: [response omitted]" }
  $profileId = $create.data.customerProfileId
  Write-Host "Created sandbox fixture profile"

  Write-Host "Fetching profile via: $apiBase/get-customer-profile?environmentName=sandbox&gatewayFlavor=general"
  $getBody = @{ customerProfileId = $profileId; environmentName = 'sandbox'; gatewayFlavor = 'general'; debug = $false } | ConvertTo-Json
  $getResp = Invoke-RestMethod -Uri "$apiBase/get-customer-profile?environmentName=sandbox&gatewayFlavor=general" -Method Post -ContentType 'application/json' -Body $getBody -TimeoutSec 30
  if ($getResp.success -ne $true -or -not $getResp.data.profile) { throw "Get failed: [response omitted]" }
  Write-Host "Get profile OK (paymentProfiles=$($getResp.data.profile.paymentProfiles.Count))"

  $tokenBody = @{ customerProfileId=$profileId; environmentName='sandbox'; gatewayFlavor='general'; displayMode='redirect'; returnUrl="$WorkerBase/accept-hosted-return"; debug=$false } | ConvertTo-Json
  $token = Invoke-RestMethod -Uri "$apiBase/get-hosted-profile-token" -Method Post -ContentType 'application/json' -Body $tokenBody -TimeoutSec 30
  if (-not $token.success -or -not $token.data.token) { throw 'Hosted profile token missing' }
  Write-Host "Customer profile create/read/token flow passed; hosted browser actions remain separate."

} catch {
  Write-Host "Customer profile flow FAILED (details suppressed)"; exit 1
}
