param(
  [string]$WorkerBase = "https://apt-anet-integration-toolbox-worker.apt-account.workers.dev"
)

$base = $WorkerBase.TrimEnd('/')
$apiBase = "$base/api"

Write-Host "Testing /api/process-payment negative (missing data): $apiBase/process-payment"

try {
  $body = @{ } | ConvertTo-Json
  $resp = Invoke-RestMethod -Uri "$apiBase/process-payment" -Method Post -ContentType 'application/json' -Body $body -TimeoutSec 20 -ErrorAction Stop
  # If we got here, the endpoint returned 2xx unexpectedly
  throw "Unexpected success: $($resp | ConvertTo-Json -Compress)"
} catch {
  if ($_.Exception.Response) {
    $stream = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($stream)
    $text = $reader.ReadToEnd()
    try { $json = $text | ConvertFrom-Json } catch { $json = $null }
    if ($json -and $json.success -eq $false -and ($json.error -match 'Missing or invalid payment token|Missing payment data')) {
      Write-Host "Process-payment negative OK (expected 400 JSON)"; exit 0
    }
    if ([string]::IsNullOrWhiteSpace($text)) { Write-Host "Process-payment negative OK (expected 400 empty body)"; exit 0 }
    Write-Host "Process-payment negative FAILED: body=$text"; exit 1
  } else {
    Write-Host "Process-payment negative FAILED: $_"; exit 1
  }
}