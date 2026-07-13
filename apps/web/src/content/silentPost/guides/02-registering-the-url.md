# Registering the Silent Post URL

## Where to configure it

In the Authorize.net Merchant Interface: **Account > Settings > Transaction Format Settings** (or **Response/Receipt URLs**, depending on account type) → **Silent Post URL**.

Set the same URL for both your Sandbox/CAS test account and your Production account:

```
https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/api/silent-post
```

One deployed Worker serves both environments — there is no separate sandbox URL, and no signature-based routing the way Authorize.net Webhooks handles it. See [Payload Field Reference](./03-payload-reference.md) for how environment is inferred instead.

## What happens after you save it

Every subsequent SIM or DPM transaction (in whichever environment you configured) will trigger a form-encoded `POST` to this URL, independent of whether the customer's browser completes the relay-response redirect back to your site.

## Verifying it's working

There is no reachability self-test for Silent Post (same design decision as the Authorize.net Webhooks receiver — see that guide for the reasoning). Instead:

1. Run a test transaction through the SIM or DPM demo in this toolbox.
2. Check `GET /api/silent-post/events` or the dashboard at `/reference/silent-post/activity` — a new row should appear with the transaction ID, response code, and matched credential set.
3. Cross-check against `GET /api/payment-status?referenceId=...` to confirm the `pending_payments` record was also updated.

## Local development

There is no local tunnel requirement to test the receiver logic itself — `apps/worker/src/silent.js` can be exercised directly with a form-encoded `POST` request (see [API Examples](../api-examples/01-silent-post-endpoint.md)). You only need a public HTTPS URL when you want Authorize.net's sandbox environment to actually deliver to it.
