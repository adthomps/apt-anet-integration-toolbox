# API Example – Silent Post Receiver

`POST /api/silent-post`

## When to use

- Registering the Silent Post URL in Authorize.net's Merchant Interface for an existing SIM/DPM integration
- Testing the receiver locally before pointing a real Authorize.net account at it

## What this does

Accepts a form-encoded delivery, upserts the corresponding `pending_payments` row, logs a summary row to the activity feed, and always returns HTTP 200 (see [Security & Verification](../guides/04-security-and-verification.md) for why authenticity can't be checked the way Webhooks does).

## Endpoint

```
POST https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/api/silent-post
Content-Type: application/x-www-form-urlencoded
```

## Example request (test payload)

```bash
curl -X POST https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/api/silent-post \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "x_trans_id=60123456789" \
  -d "x_response_code=1" \
  -d "x_invoice_num=inv-1001" \
  -d "x_auth_code=ABC123" \
  -d "x_account_number=XXXX1111" \
  -d "x_account_type=Visa" \
  -d "x_login=your_api_login_id"
```

## Response

```
Silent Post received
```

(Plain-text `200 OK` acknowledgment — Authorize.net does not expect a JSON response here, unlike Webhooks.)

## Tips

- `GET` (or any non-POST method) returns a minimal HTML placeholder page instead of a 404 — useful if you open the URL directly in a browser to sanity-check it's deployed.
- The response is always `200`, even if persistence fails internally (logged, not surfaced) — this mirrors the Authorize.net Webhooks receiver's always-200 contract so a transient DB issue doesn't cause indefinite retries.
