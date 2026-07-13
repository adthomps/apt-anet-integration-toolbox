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

## Silent Post Activity Summary

`GET /api/silent-post/events?limit=25`

```json
{
  "success": true,
  "data": {
    "events": [
      {
        "referenceId": "ref_123",
        "transId": "123456789",
        "responseCode": "1",
        "credentialSet": "CAS",
        "receivedAt": "2026-07-12T18:04:00.000Z"
      }
    ]
  }
}
```

## OAuth Callback Diagnostic

`GET /api/oauth-callback?code=test_code&state=test_state`

## Authorize.net Webhooks Health

`GET /api/webhooks/health`

Status is derived purely from real delivery activity — there is no reachability self-test.

```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "lastEventAt": "2026-07-12T18:04:00.000Z",
    "eventsLast24h": 3,
    "signatureFailuresLast24h": 0
  }
}
```

## Authorize.net Webhooks Events

`GET /api/webhooks/events?limit=25`

```json
{
  "success": true,
  "data": {
    "events": [
      {
        "notificationId": "abc123-def456",
        "eventType": "net.authorize.payment.authcapture.created",
        "source": "live",
        "signaturePresent": true,
        "signatureValid": true,
        "credentialSet": "CAS",
        "httpStatus": 200,
        "payload": "{...raw JSON...}",
        "errorMessage": null,
        "receivedAt": "2026-07-12T18:04:00.000Z"
      }
    ]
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
