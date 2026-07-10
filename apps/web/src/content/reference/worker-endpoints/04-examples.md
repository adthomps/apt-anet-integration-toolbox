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

## Receipt Return Routes

- `GET /api/receipt-get?x_trans_id=abc123&x_amount=10.00`
- `POST /api/receipt-post`
- `POST /api/relay`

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

The response includes `x_login`, `x_fp_sequence`, `x_fp_timestamp`, and `x_fp_hash` for the browser form. Signing secrets stay in Worker environment variables.
