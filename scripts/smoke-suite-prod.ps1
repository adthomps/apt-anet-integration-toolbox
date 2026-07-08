param(
  [string]$WorkerBase = "https://apt-anet-integration-toolbox-worker.apt-account.workers.dev"
)

$script:results = @()

function Add-Result($name, $ok, $detail) {
  $script:results += [pscustomobject]@{ Test = $name; Success = $ok; Detail = $detail }
}

Write-Host "Running prod smoke suite against $WorkerBase"

# Load default customer profile id from wrangler.toml if available
$workersDir = Join-Path -Path (Join-Path -Path $PSScriptRoot -ChildPath '..') -ChildPath 'apps/worker'
$wranglerPath = Join-Path -Path $workersDir -ChildPath 'wrangler.toml'
$defaultCustomerProfileIdFromToml = $null
if (Test-Path $wranglerPath) {
  try {
    $toml = Get-Content -Raw -Path $wranglerPath
    # Locate [env.production.vars] section and read AUTHORIZE_NET_DEFAULT_CUSTOMER_PROFILE_ID
    $varsSectionMatch = [regex]::Match($toml, '\[env\.production\.vars\](?<content>[\s\S]*?)(\n\[|$)')
    if ($varsSectionMatch.Success) {
      $varsContent = $varsSectionMatch.Groups['content'].Value
      $idMatch = [regex]::Match($varsContent, 'AUTHORIZE_NET_DEFAULT_CUSTOMER_PROFILE_ID\s*=\s*"(?<id>\d+)"')
      if ($idMatch.Success) { $defaultCustomerProfileIdFromToml = [int]$idMatch.Groups['id'].Value }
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

# Optional: Customer profile flow
if (Test-Path .\scripts\smoke-customer-profile-flow.ps1) {
  $null = powershell -NoLogo -NonInteractive -ExecutionPolicy Bypass -File .\scripts\smoke-customer-profile-flow.ps1 -WorkerBase $WorkerBase | Out-Null
  if ($LASTEXITCODE -eq 0) { Add-Result 'Customer Profile Flow' $true 'OK' } else { Add-Result 'Customer Profile Flow' $false "ExitCode=$LASTEXITCODE" }
} else {
  Add-Result 'Customer Profile Flow' $true 'Skipped (script not found)'
}

# Optional: Hosted profile token
if (Test-Path .\scripts\smoke-hosted-profile-token.ps1) {
  # Use default customer profile id from wrangler.toml when available, fallback to known ID
  $defaultCustomerProfileId = if ($defaultCustomerProfileIdFromToml) { $defaultCustomerProfileIdFromToml } else { 524732491 }
  $null = powershell -NoLogo -NonInteractive -ExecutionPolicy Bypass -File .\scripts\smoke-hosted-profile-token.ps1 -WorkerBase $WorkerBase -CustomerProfileId $defaultCustomerProfileId | Out-Null
  if ($LASTEXITCODE -eq 0) { Add-Result 'Hosted Profile Token' $true "OK (profileId=$defaultCustomerProfileId)" } else { Add-Result 'Hosted Profile Token' $false "ExitCode=$LASTEXITCODE (profileId=$defaultCustomerProfileId)" }
} else {
  Add-Result 'Hosted Profile Token' $true 'Skipped (script not found)'
}

$null = powershell -NoLogo -NonInteractive -ExecutionPolicy Bypass -File .\scripts\smoke-hosted-return-routes.ps1 -WorkerBase $WorkerBase | Out-Null
if ($LASTEXITCODE -eq 0) { Add-Result 'Hosted Return Routes' $true 'OK' } else { Add-Result 'Hosted Return Routes' $false "ExitCode=$LASTEXITCODE" }

$null = powershell -NoLogo -NonInteractive -ExecutionPolicy Bypass -File .\scripts\smoke-simple-checkout.ps1 -WorkerBase $WorkerBase | Out-Null
if ($LASTEXITCODE -eq 0) { Add-Result 'Simple Checkout Matrix' $true 'OK' } else { Add-Result 'Simple Checkout Matrix' $false "ExitCode=$LASTEXITCODE" }

Write-Host "\nSmoke Summary"
$script:results | Sort-Object Test | Format-Table @{Label='Test';Expression={$_.Test}}, @{Label='Status';Expression={ if ($_.Success) { 'PASS' } else { 'FAIL' } }}, @{Label='Detail';Expression={$_.Detail}} -AutoSize

# Compact summary line
$passCount = ($script:results | Where-Object { $_.Success } | Measure-Object).Count
$failCount = ($script:results | Where-Object { -not $_.Success } | Measure-Object).Count
$skippedCount = ($script:results | Where-Object { ($_.Detail -is [string]) -and ($_.Detail -like 'Skipped*') } | Measure-Object).Count
Write-Host ("Summary: {0} passed, {1} failed, {2} skipped" -f $passCount, $failCount, $skippedCount)

# Exit code reflects overall success
if (($script:results | Where-Object { -not $_.Success }).Count -gt 0) { exit 1 } else { exit 0 }
