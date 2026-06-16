param(
    [ValidateSet('sandbox','production')]
    [string]$Env = 'sandbox'
)

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$source = Join-Path $root 'envs.example'
$dest = Join-Path $root '.dev.vars'

if (-not (Test-Path $source)) {
    Write-Error "envs.example not found at $source"
    exit 1
}

$content = Get-Content -Raw -Path $source -Encoding UTF8 -ErrorAction Stop
if ($Env -eq 'sandbox') {
    $start = '### SANDBOX_START'
    $end = '### SANDBOX_END'
} else {
    $start = '### PRODUCTION_START'
    $end = '### PRODUCTION_END'
}

$lines = $content -split "\r?\n"
$sIdx = [Array]::IndexOf($lines, $start)
$eIdx = [Array]::IndexOf($lines, $end)

if ($sIdx -lt 0 -or $eIdx -lt 0 -or $eIdx -le $sIdx) {
    Write-Error "Could not find markers for '$Env' in envs.example"
    exit 2
}

$block = $lines[($sIdx + 1)..($eIdx - 1)] -join "`n"

Set-Content -Path $dest -Value $block -Encoding UTF8
Write-Output "Wrote $dest with $Env values (placeholders)."
Write-Output "Remember: replace placeholders with real secrets for local testing, and do not commit .dev.vars."