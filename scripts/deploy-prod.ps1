Write-Host "Building frontend for production"
try {
  pnpm --filter @apt-anet-integration/web build
} catch {
  Write-Host "Build failed: $_"; exit 1
}

Write-Host "Deploying Worker to production"
try {
  pnpm --filter @apt-anet-integration/worker run deploy
} catch {
  Write-Host "Worker deploy failed: $_"; exit 1
}

Write-Host "Deploying Pages to production (main branch)"
try {
  pnpm --filter @apt-anet-integration/worker run pages:deploy
} catch {
  Write-Host "Pages production deploy failed: $_"; exit 1
}

Write-Host "Production deploy complete"
