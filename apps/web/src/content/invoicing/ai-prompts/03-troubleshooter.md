# Invoicing Troubleshooter Prompts

---

## Customer Never Received the Invoice Email

```
I sent an invoice but the customer says they never received it.

Debug:
1. Verify the email address on the invoice (open it in Merchant Interface → Invoicing → Invoice List)
2. Ask the customer to check their spam/junk folder for email from @authorize.net
3. Resend the invoice: open the invoice → Resend
4. If still not received: confirm the customer's email domain isn't blocking Authorize.net's mail servers
5. Alternative: copy the payment link from the invoice detail page and send it to the customer manually

My invoice details:
- Invoice number: [e.g. INV-1042]
- Customer email: [e.g. customer@example.com]
- Sent date: [e.g. 2024-03-28]
- Current status: [Sent / Viewed / Overdue]

What's the payment link format and where do I find it in the Merchant Interface?
```

---

## Invoice Status Not Updating After Payment

```
A customer paid the invoice but the status in the Merchant Interface still shows "Sent."

Diagnose:
1. Wait 1-2 minutes and refresh — status updates may lag slightly
2. Check Search & Reports → Transaction Search for the payment — does the transaction exist?
3. If the transaction exists but the invoice didn't update: note the transaction ID and contact Authorize.net support
4. If no transaction exists: the customer may not have actually completed payment — check with them

My situation:
- Invoice number: [INV-1042]
- Customer claims they paid at: [approximate time]
- Environment: [sandbox / production]
- Transaction ID (if visible anywhere): [if known]

Also: how do I search for a specific transaction in the Merchant Interface to confirm it went through?
```

---

## Webhook Not Firing When Invoice Is Paid

```
I have a webhook registered but it's not receiving events when invoices are paid.

My webhook setup:
- Webhook URL: [https://myserver.com/webhooks/anet]
- Event types: [net.authorize.payment.authcapture.created]
- Status: [active]
- Environment: [sandbox / production]

Debug checklist:
1. Verify the webhook is active: GET https://apitest.authorize.net/rest/v1/webhooks with Basic auth
2. Confirm the webhook URL is publicly accessible — is it behind a firewall or pointing to localhost?
3. Test with ngrok if running locally: ngrok http 3000
4. Check your server access logs — is Authorize.net's POST reaching the server at all?
5. Confirm your handler responds with HTTP 200 within 5 seconds
6. Check if the wrong event type is registered — invoice payments fire authcapture.created

Show me:
- How to list my registered webhooks via the API
- How to test my webhook URL manually with a curl POST
- How to re-register the webhook if the existing one is misconfigured
```

---

## Webhook Signature Validation Failing

```
My webhook handler is rejecting all events with "Invalid signature" even though Authorize.net is sending real events.

My current validation code:
[paste your signature validation code here]

Debug:
1. Confirm I'm using the Signature Key (not Transaction Key or API Secret Key)
   - Find it in: Merchant Interface → Account → API Credentials & Keys → Signature Key
2. Confirm I'm reading the raw request body (not parsed JSON) for the HMAC input
3. Confirm the expected format: sha512=HEXDIGEST (lowercase hex)
4. Confirm I'm using HMAC-SHA512 with the Signature Key as the key (not the payload)
5. Confirm no middleware is parsing or transforming the body before my handler sees it

Write the correct validation function for [Node.js/Express / PHP / Python/Django] that I can drop in as a replacement.
```

---

## Reporting API Authentication Error

```
I'm calling getTransactionDetailsRequest but getting E00007: "User authentication failed."

My request:
[paste your request JSON or curl command, with credentials redacted]

Check:
1. Are the API Login ID and Transaction Key from the correct environment?
   - Sandbox: from sandbox.authorize.net → Account → API Credentials & Keys
   - Production: from account.authorize.net → Account → API Credentials & Keys
2. Am I hitting the correct endpoint?
   - Sandbox: https://apitest.authorize.net/xml/v1/request.api
   - Production: https://api2.authorize.net/xml/v1/request.api
3. Are there any whitespace or encoding issues in the credentials?
   - Try logging the exact login ID and transaction key length to confirm no extra characters

Show me a working minimal curl command to test authentication.
```
