param(
  [string]$WorkerBase = "http://127.0.0.1:8787"
)

$ErrorActionPreference = "Stop"

function Assert-Contains($Name, $Text, $Expected) {
  if ($Text -notlike "*$Expected*") {
    throw "$Name did not contain expected text: $Expected"
  }
}

$receiptGet = Invoke-WebRequest -Uri "$WorkerBase/api/receipt-get?x_trans_id=smoke_get&x_amount=10.00" -Method GET
if ($receiptGet.StatusCode -ne 200) { throw "receipt-get failed with $($receiptGet.StatusCode)" }
Assert-Contains "receipt-get" $receiptGet.Content "smoke_get"

$form = @{
  x_trans_id = "smoke_post"
  x_response_code = "1"
  x_response_reason_text = "Approved"
  x_amount = "10.00"
}

$receiptPost = Invoke-WebRequest -Uri "$WorkerBase/api/receipt-post" -Method POST -Body $form
if ($receiptPost.StatusCode -ne 200) { throw "receipt-post failed with $($receiptPost.StatusCode)" }
Assert-Contains "receipt-post" $receiptPost.Content "smoke_post"

$relay = Invoke-WebRequest -Uri "$WorkerBase/api/relay" -Method POST -Body $form
if ($relay.StatusCode -ne 200) { throw "relay failed with $($relay.StatusCode)" }
Assert-Contains "relay" $relay.Content "Your payment was successful"

$silent = Invoke-WebRequest -Uri "$WorkerBase/api/silent-post" -Method POST -Body @{ x_trans_id = "smoke_silent" }
if ($silent.StatusCode -ne 200) { throw "silent-post failed with $($silent.StatusCode)" }
Assert-Contains "silent-post" $silent.Content "Silent Post received"

Write-Host "Hosted return route smoke checks passed."
