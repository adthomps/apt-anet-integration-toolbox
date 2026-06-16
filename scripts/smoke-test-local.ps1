param(
  [string]$WorkerBase = "http://127.0.0.1:8787"
)

Write-Host "Local smoke: hitting $WorkerBase"

$base = $WorkerBase.TrimEnd('/')
$apiBase = "$base/api"

# GET /api/get-auth-config
$getAuthUrl = "$apiBase/get-auth-config"
Write-Host "GET $getAuthUrl"
try {
  $auth = Invoke-RestMethod -Method GET -Uri $getAuthUrl -TimeoutSec 20
  if (-not $auth.success) { throw "get-auth-config failed: $($auth | ConvertTo-Json -Compress)" }
  if (-not $auth.clientKey -or -not $auth.apiLoginId) { throw "Missing clientKey/apiLoginId in response" }
  Write-Host "get-auth-config OK (apiLoginId present)"
} catch {
  Write-Host "get-auth-config FAILED: $_"; exit 1
}

# POST /api/accept-hosted-token (minimal payload)
$postTokenUrl = "$apiBase/accept-hosted-token"
Write-Host "POST $postTokenUrl"

$payload = @{ 
  debug = $true
  displayMode = "redirect"
  customerInfo = @{ 
    email = "local.test@example.com"
    firstName = "Local"
    lastName = "Tester"
    address = "1 Main St"
    city = "Austin"
    state = "TX"
    zipCode = "78701"
    country = "US"
    amount = 1.00
  }
  returnUrl = "$WorkerBase/accept-hosted-return"
  cancelUrl = "$WorkerBase/accept-hosted-return?cancelled=true"
} | ConvertTo-Json -Depth 6

try {
  $tokenResp = Invoke-RestMethod -Method POST -Uri $postTokenUrl -ContentType 'application/json' -Body $payload -TimeoutSec 30
  if (-not $tokenResp.success) { throw "accept-hosted-token failed: $($tokenResp | ConvertTo-Json -Compress)" }
  if (-not $tokenResp.token) { throw "No token in response" }
  Write-Host "accept-hosted-token OK (token length=$($tokenResp.token.Length))"
  Write-Host "Gateway URL: $($tokenResp.gatewayUrl)"
} catch {
  Write-Host "accept-hosted-token FAILED: $_"; exit 1
}

Write-Host "Local smoke tests passed"
