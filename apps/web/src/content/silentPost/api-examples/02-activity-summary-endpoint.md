# API Example – Silent Post Activity Summary

`GET /api/silent-post/events?limit=25`

## When to use

- Building or debugging the activity dashboard
- Confirming a test delivery was received and which credential set it matched

## What this does

Returns the most recent Silent Post deliveries, newest first — summary level only (no full payload), capped at 100.

## Example request

```bash
curl "https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/api/silent-post/events?limit=10"
```

## Example response

```json
{
  "success": true,
  "data": {
    "events": [
      {
        "id": 42,
        "reference_id": "inv-1001",
        "trans_id": "60123456789",
        "response_code": "1",
        "credential_set": "CAS",
        "received_at": "2026-07-12T18:04:00.000Z"
      }
    ]
  }
}
```

## Tips

- `credential_set` is `"CAS"`, `"PROD"`, or `null` if the delivery's `x_login` didn't match either configured API login ID.
- This is deliberately lighter than the Authorize.net Webhooks activity feed (`GET /api/webhooks/events`) — no raw payload, no expandable row detail — since Silent Post doesn't carry a verifiable signature to justify surfacing more.
- For the authoritative status of a specific transaction, use `GET /api/payment-status?referenceId=...` instead — this endpoint is for the activity dashboard, not fulfillment logic.
