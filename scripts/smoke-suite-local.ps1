param(
  [string]$WorkerBase = "http://127.0.0.1:8787"
)

$script:results = @()

function Add-Result($name, $ok, $detail) {
  $script:results += [pscustomobject]@{ Test = $name; Success = $ok; Detail = $detail }
}

Write-Host "Running local smoke suite against $WorkerBase"

# Read default customer profile ID from apps/worker/.dev.vars if present
$devVarsPath = Join-Path -Path (Join-Path -Path $PSScriptRoot -ChildPath '..\\apps\\worker') -ChildPath '.dev.vars'
$defaultCustomerProfileIdFromDev = $null
if (Test-Path $devVarsPath) {
  try {
    $lines = Get-Content -Path $devVarsPath
    foreach ($line in $lines) {
      if ($line -match '^\s*AUTHORIZE_NET_DEFAULT_CUSTOMER_PROFILE_ID\s*=\s*(\d+)\s*$') {
        $defaultCustomerProfileIdFromDev = [int]$Matches[1]
        break
      }
    }
  } catch { }
}

$null = powershell -NoLogo -NonInteractive -ExecutionPolicy Bypass -File .\scripts\smoke-auth-config.ps1 -WorkerBase $WorkerBase | Out-Null
if ($LASTEXITCODE -eq 0) { Add-Result 'Auth Config' $true 'OK' } else { Add-Result 'Auth Config' $false "ExitCode=$LASTEXITCODE" }

$null = powershell -NoLogo -NonInteractive -ExecutionPolicy Bypass -File .\scripts\smoke-accept-hosted.ps1 -WorkerBase $WorkerBase | Out-Null
if ($LASTEXITCODE -eq 0) { Add-Result 'Accept Hosted Token' $true 'OK' } else { Add-Result 'Accept Hosted Token' $false "ExitCode=$LASTEXITCODE" }

$null = powershell -NoLogo -NonInteractive -ExecutionPolicy Bypass -File .\scripts\smoke-process-payment-negative.ps1 -WorkerBase $WorkerBase | Out-Null
if ($LASTEXITCODE -eq 0) { Add-Result 'Process Payment (neg)' $true 'OK' } else { Add-Result 'Process Payment (neg)' $false "ExitCode=$LASTEXITCODE" }

$null = powershell -NoLogo -NonInteractive -ExecutionPolicy Bypass -File .\scripts\smoke-payment-status-negative.ps1 -WorkerBase $WorkerBase | Out-Null
if ($LASTEXITCODE -eq 0) { Add-Result 'Payment Status (neg)' $true 'OK' } else { Add-Result 'Payment Status (neg)' $false "ExitCode=$LASTEXITCODE" }

if (Test-Path .\scripts\smoke-customer-profile-flow.ps1) {
  $null = powershell -NoLogo -NonInteractive -ExecutionPolicy Bypass -File .\scripts\smoke-customer-profile-flow.ps1 -WorkerBase $WorkerBase | Out-Null
  if ($LASTEXITCODE -eq 0) { Add-Result 'Customer Profile Flow' $true 'OK' } else { Add-Result 'Customer Profile Flow' $false "ExitCode=$LASTEXITCODE" }
} else {
  Write-Host 'SKIPPED Customer Profile Flow: script missing'
}

if ((Test-Path .\scripts\smoke-hosted-profile-token.ps1) -and $defaultCustomerProfileIdFromDev) {
  $defaultCustomerProfileId = if ($defaultCustomerProfileIdFromDev) { $defaultCustomerProfileIdFromDev } else { $null }
  $null = powershell -NoLogo -NonInteractive -ExecutionPolicy Bypass -File .\scripts\smoke-hosted-profile-token.ps1 -WorkerBase $WorkerBase -CustomerProfileId $defaultCustomerProfileId | Out-Null
  if ($LASTEXITCODE -eq 0) { Add-Result 'Hosted Profile Token' $true "OK (profileId=$defaultCustomerProfileId)" } else { Add-Result 'Hosted Profile Token' $false "ExitCode=$LASTEXITCODE (profileId=$defaultCustomerProfileId)" }
} else {
  Write-Host 'SKIPPED Hosted Profile Token: no explicit fixture ID or script'
}

$null = powershell -NoLogo -NonInteractive -ExecutionPolicy Bypass -File .\scripts\smoke-hosted-return-routes.ps1 -WorkerBase $WorkerBase | Out-Null
if ($LASTEXITCODE -eq 0) { Add-Result 'Hosted Return Routes' $true 'OK' } else { Add-Result 'Hosted Return Routes' $false "ExitCode=$LASTEXITCODE" }

$null = powershell -NoLogo -NonInteractive -ExecutionPolicy Bypass -File .\scripts\smoke-simple-checkout.ps1 -WorkerBase $WorkerBase | Out-Null
if ($LASTEXITCODE -eq 0) { Add-Result 'Simple Checkout Matrix' $true 'OK' } else { Add-Result 'Simple Checkout Matrix' $false "ExitCode=$LASTEXITCODE" }

Write-Host "\nSmoke Summary"
$script:results | Sort-Object Test | Format-Table @{Label='Test';Expression={$_.Test}}, @{Label='Status';Expression={ if ($_.Success) { 'PASS' } else { 'FAIL' } }}, @{Label='Detail';Expression={$_.Detail}} -AutoSize

$passCount = ($script:results | Where-Object { $_.Success } | Measure-Object).Count
$failCount = ($script:results | Where-Object { -not $_.Success } | Measure-Object).Count
$skippedCount = ($script:results | Where-Object { ($_.Detail -is [string]) -and ($_.Detail -like 'Skipped*') } | Measure-Object).Count
Write-Host ("Summary: {0} passed, {1} failed, {2} skipped" -f $passCount, $failCount, $skippedCount)

if (($script:results | Where-Object { -not $_.Success }).Count -gt 0) { exit 1 } else { exit 0 }
