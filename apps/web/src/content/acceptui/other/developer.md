---
title: "Developer Guide — AcceptUI"
type: "developer"
audience: ["developer", "integrator"]
method: "AcceptUI"
framework: "react"
tags: ["acceptui", "tokenization"]
draft: false
---

# Developer Guide — AcceptUI

Concise developer-focused integration steps, requirements, and code snippets.

## Environment & Credentials
- **Frontend:** `API Login ID` (public), `Public Client Key` (public).
- **Backend:** `transactionKey` / secret credentials for server-side calls to Authorize.net.

## Architecture & trust boundaries
- Browser ↔ Authorize.net (card PAN only)
- Browser ↔ Merchant backend (token / `opaqueData`)
- Backend ↔ Authorize.net (transaction processing)

## API Endpoints (example)
- `POST /acceptui/token` — Exchange client-side token with your backend for processing.
- `POST /payments` — Backend endpoint to call Authorize.net `createTransactionRequest`.

## Example: Tokenize (client)
```js
// Example: register global handler to receive opaqueData
window.acceptUIResponseHandler = function(response) {
	// response.opaqueData contains tokenized data
	fetch('/acceptui/token', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ opaqueData: response.opaqueData })
	});
}
```

## Example: Process Payment (server)
```js
// Example payload for createTransactionRequest (server-side)
const createTransactionRequest = {
	transactionRequest: {
		transactionType: 'authCaptureTransaction',
		amount: '10.00',
		payment: {
			opaqueData: {
				dataDescriptor: 'COMMON.ACCEPT.INAPP.PAYMENT',
				dataValue: '<opaqueDataValue>'
			}
		}
	}
};
// Call Authorize.net SDK / API with this payload using your transactionKey/API credentials.
```

## Error mapping and normalized responses
- Map AcceptUI client errors to safe, user-facing messages.
- Use a consistent error envelope between frontend and backend and include correlation IDs for logs.

## Token handling rules
- Treat `opaqueData` as single-use and short-lived.
- Do not log tokens or store them long-term.

## Testing & CI
- Use Sandbox keys for automated tests.
- Add smoke tests for common success and failure flows.

## Common pitfalls
- Script load order, CSP blocking, and mixing Sandbox/Production keys are the most common issues.

## Production checklist
- HTTPS enabled and verified.
- CSP updated to include AcceptUI sources.
- Error handling and logging sanitized.
- Accessibility verified.
- Keys rotated and stored securely.