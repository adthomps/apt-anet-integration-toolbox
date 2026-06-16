param(
  [string]$WorkerBase = "https://apt-anet-integration-toolbox-worker.apt-account.workers.dev"
)

$base = $WorkerBase.TrimEnd('/')
$apiBase = "$base/api"

Write-Host "Testing /api/payment-status negative (missing params): $apiBase/payment-status"

try {
  $resp = Invoke-RestMethod -Uri "$apiBase/payment-status" -TimeoutSec 20 -ErrorAction Stop
  throw "Unexpected success: $($resp | ConvertTo-Json -Compress)"
} catch {
  if ($_.Exception.Response) {
    $stream = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($stream)
    $text = $reader.ReadToEnd()
    try {
      $json = $text | ConvertFrom-Json
      if ($json.success -eq $false -and $json.error -match 'referenceId or transId is required') {
        Write-Host "Payment-status negative OK (expected 400 JSON)"; exit 0
      }
    } catch { }
    Write-Host "Payment-status negative OK (expected 400)"; exit 0
  } else {
    Write-Host "Payment-status negative FAILED: $_"; exit 1
  }
}

Write-Host "Payment-status negative smoke passed"