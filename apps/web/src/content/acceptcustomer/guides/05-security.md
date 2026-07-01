# Accept Customer – Security

Security requirements for a production-grade Accept Customer integration.

## Authentication Before Profile Access

Every request to `getHostedProfilePageRequest` must be preceded by a verified user session. Do not generate a profile token for an unauthenticated request.

```javascript
app.post('/profile/token', requireAuth, async (req, res) => {
  const customerId = req.user.id;
  const profileId = await db.getCustomerProfileId(customerId);
  if (!profileId) return res.status(404).json({ error: 'Profile not found' });

  const token = await getHostedProfileToken(profileId);
  res.json({ token });
});
```

`requireAuth` is your session middleware. Never skip it.

## iFrameCommunicator Security

The communicator page must be served over **HTTPS** on your domain. HTTP will be blocked by the browser.

- Validate the `origin` of incoming `message` events against the expected Authorize.net domain
- Do not act on arbitrary `message` events without origin verification:

```javascript
window.addEventListener('message', (event) => {
  // Only accept messages from Accept Customer hosted page
  const allowedOrigins = [
    'https://accept.authorize.net',
    'https://test.authorize.net'
  ];
  if (!allowedOrigins.includes(event.origin)) return;
  const data = JSON.parse(event.data);
  handleCommunicatorMessage(data);
});
```

## Webhook Signature Verification

All profile webhooks include `X-ANET-Signature`. Verify every request before acting on it.

```javascript
const crypto = require('crypto');

function verifyWebhookSignature(rawBody, signatureHeader, signatureKey) {
  const expected = crypto
    .createHmac('sha512', signatureKey)
    .update(rawBody)
    .digest('hex');
  const received = (signatureHeader || '').replace(/^sha512=/i, '').toLowerCase();
  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(received, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

app.post('/webhooks/authorizenet', express.raw({ type: 'application/json' }), (req, res) => {
  if (!verifyWebhookSignature(req.body, req.headers['x-anet-signature'], process.env.ANET_SIGNATURE_KEY)) {
    return res.sendStatus(401);
  }
  res.sendStatus(200);
  setImmediate(() => handleProfileEvent(JSON.parse(req.body)));
});
```

**Use the Signature Key** (Account → Security Settings → General Security Settings) — not the Transaction Key. They are different credentials.

## Stale Profile ID Prevention

When a customer deletes a payment profile, Authorize.net fires `net.authorize.customer.paymentProfile.deleted`. Handle this event to remove or mark the profile ID as invalid in your database. Attempting to charge a deleted `customerPaymentProfileId` returns error E00040.

```javascript
async function handleProfileEvent(event) {
  const { eventType, payload } = event;
  if (eventType === 'net.authorize.customer.paymentProfile.deleted') {
    await db.invalidatePaymentProfile(payload.id);
  }
}
```

## What Not to Do

- Do not log the `formToken` — it grants access to a customer's profile page
- Do not share `customerProfileId` between users
- Do not expose the `customerProfileId` in client-side URLs without access control
- Do not store CVV codes — Authorize.net does not return them and storing them is a PCI violation
- Do not cache profile tokens — they are single-use and expire
