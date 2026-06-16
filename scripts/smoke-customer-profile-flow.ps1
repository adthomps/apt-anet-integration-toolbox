param(
  [string]$WorkerBase = "https://apt-anet-integration-toolbox-worker.apt-account.workers.dev",
  [string]$TestEmail = "smoke+${([guid]::NewGuid().ToString().Substring(0,8))}@example.com"
)

$base = $WorkerBase.TrimEnd('/')
$apiBase = "$base/api"

Write-Host "Creating customer profile via: $apiBase/create-customer-profile"

try {
  $cust = @{ 
    customerInfo = @{ 
      firstName = "Smoke"; lastName = "Test"; email = $TestEmail 
    };
    debug = $false
  } | ConvertTo-Json
  $create = Invoke-RestMethod -Uri "$apiBase/create-customer-profile" -Method Post -ContentType 'application/json' -Body $cust -TimeoutSec 30
  if ($create.success -ne $true -or -not $create.customerProfileId) { throw "Create failed: $($create | ConvertTo-Json -Compress)" }
  $profileId = $create.customerProfileId
  Write-Host "Created profileId=$profileId (email=$TestEmail)"

  Write-Host "Fetching profile via: $apiBase/get-customer-profile"
  $getBody = @{ customerProfileId = $profileId; debug = $false } | ConvertTo-Json
  $getResp = Invoke-RestMethod -Uri "$apiBase/get-customer-profile" -Method Post -ContentType 'application/json' -Body $getBody -TimeoutSec 30
  if ($getResp.success -ne $true -or -not $getResp.profile) { throw "Get failed: $($getResp | ConvertTo-Json -Compress)" }
  Write-Host "Get profile OK (paymentProfiles=$($getResp.profile.paymentProfiles.Count))"

  Write-Host "Customer profile flow smoke passed"
} catch {
  Write-Host "Customer profile flow FAILED: $_"; exit 1
}