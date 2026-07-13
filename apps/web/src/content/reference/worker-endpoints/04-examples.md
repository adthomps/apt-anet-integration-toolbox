# Worker Endpoint Examples

## Payment Status Lookup

`GET /api/payment-status?referenceId=ref_123`

## Accept Webhook Callback

`POST /api/accept-webhook`

Form keys commonly observed:

- `x_invoice_num`
- `x_trans_id`
- `x_response_code`

## Silent Post Callback

`POST /api/silent-post`

Form keys commonly observed:

- `x_invoice_num`
- `x_trans_id`
- `x_response_code`
- `x_auth_code`

## OAuth Callback Diagnostic

`GET /api/oauth-callback?code=test_code&state=test_state`

## Authorize.net Webhooks Self-Test

`POST /api/webhooks/self-test`

Sends a synthetic, signed event to this Worker's own public
`/api/webhooks/authorize-net` URL to prove the endpoint is deployed and
reachable over HTTPS before registering it in Authorize.net's dashboard.

```json
{
  "success": true,
  "data": {
    "reachable": true,
    "targetUrl": "https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/api/webhooks/authorize-net",
    "httpStatus": 200,
    "signatureConfigured": true
  }
}
```

## Authorize.net Webhooks Health

`GET /api/webhooks/health`

```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "lastEventAt": "2026-07-12T18:04:00.000Z",
    "eventsLast24h": 3,
    "signatureFailuresLast24h": 0,
    "lastSelfTest": { "at": "2026-07-12T18:00:00.000Z", "httpStatus": 200, "signatureValid": true }
  }
}
```

## SIM/DPM Receipt And Relay Workers

- Receipt GET: `https://anetreceiptpageget.apt-account.workers.dev/`
- Receipt POST: `https://anetreceiptpagepost.apt-account.workers.dev/`
- Relay: `https://anetrelayresponse.apt-account.workers.dev/`

## Legacy SIM/DPM Form Signature

`POST /api/legacy-form-signature`

```json
{
  "method": "sim",
  "amount": "10.00",
  "currency": "USD",
  "invoiceNumber": "inv-123",
  "environmentName": "sandbox",
  "gatewayFlavor": "general"
}
```

The response includes `x_login`, `x_fp_sequence`, `x_fp_timestamp`, and the legacy HMAC-MD5 `x_fp_hash` for the browser form. Transaction keys stay in Worker environment variables.
