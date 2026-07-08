param(
  [string]$WorkerBase = "https://apt-anet-integration-toolbox-worker.apt-account.workers.dev"
)

$script:results = @()

function Add-Result($name, $ok, $detail) {
  $script:results += [pscustomobject]@{ Test = $name; Success = $ok; Detail = $detail }
}

function Assert-Contains($content, $needle, $testName) {
  if ($content -like "*${needle}*") {
    Add-Result $testName $true 'Found'
  } else {
    Add-Result $testName $false "Missing: $needle"
  }
}

$demoPagePath = Join-Path -Path (Join-Path -Path $PSScriptRoot -ChildPath '..') -ChildPath 'apps/web/src/pages/DemoPage.tsx'

Write-Host "Validating Simple Checkout configuration matrix in $demoPagePath"
Write-Host "Worker base parameter is accepted for smoke suite compatibility: $WorkerBase"

if (-not (Test-Path $demoPagePath)) {
  Write-Host "Simple Checkout smoke FAILED: unable to find DemoPage source"
  exit 1
}

$content = Get-Content -Path $demoPagePath -Raw

# Matrix size checks: 2 environments x 3 checkout types
$sandboxCount = ([regex]::Matches($content, "environment:\s*'sandbox'")).Count
$productionCount = ([regex]::Matches($content, "environment:\s*'production'")).Count

if ($sandboxCount -eq 3) {
  Add-Result 'Sandbox card count' $true "Count=$sandboxCount"
} else {
  Add-Result 'Sandbox card count' $false "Expected 3, found $sandboxCount"
}

if ($productionCount -eq 3) {
  Add-Result 'Production card count' $true "Count=$productionCount"
} else {
  Add-Result 'Production card count' $false "Expected 3, found $productionCount"
}

$cases = @(
  @{ Name = 'Sandbox Dummy Product'; LinkId = 'b158b188-9316-4979-bffa-b394a1405b08'; Action = 'https://scotest.authorize.net/payment/CatalogPayment.aspx'; Link = 'https://scotest.authorize.net/payment/CatalogPayment.aspx?LinkId=b158b188-9316-4979-bffa-b394a1405b08'; Qr = '/qr/simple-checkout/sandbox-dummy-product.png' },
  @{ Name = 'Sandbox Dummy Service'; LinkId = 'd38fe8fe-2356-475b-83bc-d455bf28edae'; Action = 'https://scotest.authorize.net/payment/CatalogPayment.aspx'; Link = 'https://scotest.authorize.net/payment/CatalogPayment.aspx?LinkId=d38fe8fe-2356-475b-83bc-d455bf28edae'; Qr = '/qr/simple-checkout/sandbox-dummy-service.png' },
  @{ Name = 'Sandbox Dummy Donate'; LinkId = 'a1485738-849b-45cc-89ab-29c3231a2548'; Action = 'https://scotest.authorize.net/payment/CatalogPayment.aspx'; Link = 'https://scotest.authorize.net/payment/CatalogPayment.aspx?LinkId=a1485738-849b-45cc-89ab-29c3231a2548'; Qr = '/qr/simple-checkout/sandbox-dummy-donate.png' },
  @{ Name = 'Production Dummy Product'; LinkId = '9e2eb953-45ba-4295-a8d3-2f49bb5dce94'; Action = 'https://simplecheckout.authorize.net/payment/CatalogPayment.aspx'; Link = 'https://simplecheckout.authorize.net/payment/CatalogPayment.aspx?LinkId=9e2eb953-45ba-4295-a8d3-2f49bb5dce94'; Qr = '/qr/simple-checkout/production-dummy-product.png' },
  @{ Name = 'Production Dummy Service'; LinkId = 'e875d0ba-beee-48b2-ad67-c79ddbfa6edc'; Action = 'https://simplecheckout.authorize.net/payment/CatalogPayment.aspx'; Link = 'https://simplecheckout.authorize.net/payment/CatalogPayment.aspx?LinkId=e875d0ba-beee-48b2-ad67-c79ddbfa6edc'; Qr = '/qr/simple-checkout/production-dummy-service.png' },
  @{ Name = 'Production Dummy Donate'; LinkId = '65a1ba01-6dc3-46a9-90ed-aa9698eeb792'; Action = 'https://simplecheckout.authorize.net/payment/CatalogPayment.aspx'; Link = 'https://simplecheckout.authorize.net/payment/CatalogPayment.aspx?LinkId=65a1ba01-6dc3-46a9-90ed-aa9698eeb792'; Qr = '/qr/simple-checkout/production-dummy-donate.png' }
)

foreach ($case in $cases) {
  Assert-Contains $content $case.LinkId "$($case.Name) HTML button configuration"
  Assert-Contains $content $case.Action "$($case.Name) action endpoint"
  Assert-Contains $content $case.Link "$($case.Name) link configuration"
  Assert-Contains $content $case.Qr "$($case.Name) QR configuration"
}

Write-Host "`nSimple Checkout Smoke Summary"
$script:results | Sort-Object Test | Format-Table @{Label='Test';Expression={$_.Test}}, @{Label='Status';Expression={ if ($_.Success) { 'PASS' } else { 'FAIL' } }}, @{Label='Detail';Expression={$_.Detail}} -AutoSize

$passCount = ($script:results | Where-Object { $_.Success } | Measure-Object).Count
$failCount = ($script:results | Where-Object { -not $_.Success } | Measure-Object).Count
Write-Host ("Summary: {0} passed, {1} failed" -f $passCount, $failCount)

if ($failCount -gt 0) { exit 1 } else { exit 0 }
