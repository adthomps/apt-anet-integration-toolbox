Write-Host "Building frontend for production"
try {
  npm run build
} catch {
  Write-Host "Build failed: $_"; exit 1
}

Write-Host "Deploying Worker to production"
try {
  Push-Location .\workers
  npx wrangler deploy --env production
  Pop-Location
} catch {
  Write-Host "Worker deploy failed: $_"; exit 1
}

Write-Host "Production deploy complete"
