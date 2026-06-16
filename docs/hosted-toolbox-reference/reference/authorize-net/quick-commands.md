# Quick Commands (Condensed)

## Local Development

```powershell
# Start frontend
npm install
npm run dev

# Start backend Worker
Push-Location .\workers; npx wrangler dev; Pop-Location

# Run
PowerShell -ExecutionPolicy Bypass -File .\scripts\start-on-port.ps1

# Run local smoke tests
powershell -ExecutionPolicy Bypass -File scripts/smoke-suite-local.ps1
```

## Production Deployment

```powershell
# Update dependencies (recommended)
npx npm-check-updates -u
npm install

# Build frontend
npm run build

# Deploy Worker (backend)
Push-Location .\workers; npx wrangler deploy --env production; Pop-Location

# Deploy Pages (frontend, from project root)

	# Preview deploy (recommended before main)
	Push-Location .; npx wrangler pages deploy dist; Pop-Location
    
	# Production deploy to main branch
	Push-Location .; npx wrangler pages deploy dist --branch=main; Pop-Location
	# For multiple projects, add: --project-name <your-pages-project>

# Run production smoke tests
powershell -ExecutionPolicy Bypass -File scripts/smoke-suite-prod.ps1
```

## Tips & Notes
- `VITE_API_BASE` must match your Worker URL (local: `http://127.0.0.1:8787`)
- Set Cloudflare secrets via Wrangler before deploying (see `README.md`)
- For Radix UI updates, always verify latest versions on npmjs.com before updating
- Ensure `ALLOWED_ORIGIN` in `apps/worker/wrangler.toml` matches your Pages domain
- Smoke scripts print concise PASS/FAIL tables and exit non-zero on failures
- Use `scripts/check-wrangler-version.ps1` to check or upgrade Wrangler CLI
