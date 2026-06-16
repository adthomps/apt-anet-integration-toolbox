param(
  [switch]$Upgrade
)

Write-Host "Checking Wrangler CLI version..."

# Try npm exec first to avoid global path issues
$wranglerVersion = $null
try {
  $wranglerVersion = (npx wrangler --version) 2>$null
} catch {
  $wranglerVersion = $null
}

if (-not $wranglerVersion) {
  try {
    $wranglerVersion = (wrangler --version) 2>$null
  } catch {
    $wranglerVersion = $null
  }
}

if ($wranglerVersion) {
  Write-Host ("Wrangler installed: {0}" -f $wranglerVersion)
} else {
  Write-Host "Wrangler not found via npx or PATH."
  Write-Host "Install globally: npm install -g wrangler"
}

if ($Upgrade) {
  Write-Host "Upgrading Wrangler to latest..."
  npm install -g wrangler | Out-Null
  try {
    $newVersion = (wrangler --version)
    Write-Host ("Wrangler upgraded: {0}" -f $newVersion)
  } catch {
    Write-Host "Upgrade completed, but unable to read new version from PATH."
  }
}

Write-Host "Tip: use 'npx wrangler' to run the local version bundled with the project, if present."
