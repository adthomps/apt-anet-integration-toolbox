# Medusa Commerce + Authorize.net — Overview

> **npm package:** `payment-authorizenet-medusa`
>
> **React helper:** `authorizenet-react`
>
> **Authorize.net Developer Center:** https://developer.authorize.net/

Authorize.net integrates with Medusa v2 as a payment provider plugin. The `payment-authorizenet-medusa` package registers with Medusa's payment module and uses the Authorize.net XML/JSON API to process payments. On the storefront, `authorizenet-react` provides `<AuthorizeNetProvider>` and `<Card>` components that wrap Accept.js for browser-side tokenization.

**PCI scope:** SAQ A-EP — your storefront hosts the card input fields, but Accept.js tokenizes before submission, so card data never reaches your server.

---

## Prerequisites

- Medusa v2 backend with the payment module enabled
- Next.js storefront (Medusa Next.js Starter or equivalent)
- Authorize.net merchant account with:
  - API Login ID
  - Transaction Key
  - Public Client Key (for browser-side Accept.js)

To generate the **Public Client Key**: Merchant Interface → **Account → Settings → Security Settings → General Security Settings → Manage Public Client Key**.

---

## Backend Setup

### Step 1: Install the Plugin

```bash
npm install payment-authorizenet-medusa
```

### Step 2: Set Environment Variables

```env
AUTHORIZE_NET_API_LOGIN_ID=<your API Login ID>
AUTHORIZE_NET_TRANSACTION_KEY=<your Transaction Key>
```

> Never commit `.env` to source control. These are secret credentials.

### Step 3: Register the Provider

```typescript
// medusa-config.ts
module.exports = defineConfig({
  modules: [
    {
      resolve: "@medusajs/medusa/payment",
      options: {
        providers: [
          {
            resolve: "payment-authorizenet-medusa",
            id: "authorizenet",
            options: {
              api_login_id: process.env.AUTHORIZE_NET_API_LOGIN_ID,
              transaction_key: process.env.AUTHORIZE_NET_TRANSACTION_KEY,
              capture: true,           // true = auth+capture; false = auth only
              environment: "sandbox",  // "sandbox" | "production"
            },
          },
        ],
      },
    },
  ],
});
```

---

## Storefront Setup

### Step 1: Install the React Helper

```bash
npm install authorizenet-react
```

### Step 2: Set Client-Side Environment Variables

```env
NEXT_PUBLIC_AUTHORIZENET_PUBLIC_CLIENT_KEY=<your Public Client Key>
NEXT_PUBLIC_AUTHORIZENET_API_LOGIN_ID=<your API Login ID>
```

> The Public Client Key is safe for client-side use. Never expose the Transaction Key in the browser.

### Step 3: Provider Detection Helper

```typescript
// src/lib/constants.tsx
export const isAuthorizeNet = (providerId?: string) => {
  return providerId?.startsWith("pp_authorizenet");
};
```

### Step 4: Card Component

```typescript
import { AuthorizeNetProvider, Card } from "authorizenet-react";

<AuthorizeNetProvider
  apiLoginId={process.env.NEXT_PUBLIC_AUTHORIZENET_API_LOGIN_ID}
  clientKey={process.env.NEXT_PUBLIC_AUTHORIZENET_PUBLIC_CLIENT_KEY}
>
  <Card
    onChange={(e: any) => {
      setCardComplete(e.complete);
      setError(e.error?.message || null);
    }}
  />
</AuthorizeNetProvider>
```

### Step 5: Tokenize and Initiate Payment Session

```typescript
import { createToken } from "authorizenet-react";

const handleSubmit = async () => {
  const response = await createToken(); // tokenizes card via Accept.js
  await initiatePaymentSession(cart, {
    provider_id: selectedPaymentMethod,
    data: { ...response, cart },
  });
};
```

---

## Integration Flow

```mermaid
sequenceDiagram
    participant C as Customer Browser
    participant AJ as Accept.js (authorizenet-react)
    participant AN as Authorize.net
    participant M as Medusa Backend
    participant P as payment-authorizenet-medusa

    C->>AJ: Enter card in <Card> component
    AJ->>AN: Tokenize card data
    AN-->>AJ: opaqueData nonce
    AJ-->>C: Token returned via createToken()
    C->>M: initiatePaymentSession (opaqueData + cart)
    M->>P: Plugin receives opaqueData
    P->>AN: createTransactionRequest
    AN-->>P: transactionResponse (transId, responseCode)
    P-->>M: Payment session confirmed
    M-->>C: Proceed to order confirmation
```

---

## Sandbox Test Cards

| Card Number | Network | Expected Result |
|---|---|---|
| `4111111111111111` | Visa | Approved |
| `5424000000000015` | Mastercard | Approved |
| `6011000000000012` | Discover | Approved |
| `370000000000002` | Amex | Approved |
| `4000000000000002` | Visa | Declined |

Use any future expiration date and any 3-digit CVV (4-digit for Amex).

---

## Troubleshooting

| Issue | Likely Cause | Fix |
|---|---|---|
| `createToken()` throws "Invalid API credentials" | Storefront env vars missing or wrong | Verify `NEXT_PUBLIC_AUTHORIZENET_API_LOGIN_ID` and `NEXT_PUBLIC_AUTHORIZENET_PUBLIC_CLIENT_KEY` |
| Medusa backend rejects payment | Backend env vars missing | Verify `AUTHORIZE_NET_API_LOGIN_ID` + `AUTHORIZE_NET_TRANSACTION_KEY`; restart Medusa |
| Approved in sandbox, declined in production | Sandbox credentials used in production | Set `environment: "production"` and use production credentials |
| `<Card>` not rendering | `AuthorizeNetProvider` missing | Ensure `<Card>` is always a child of `<AuthorizeNetProvider>` |
| No transaction in Authorize.net | `cart` not passed to `initiatePaymentSession` | Confirm `data: { ...response, cart }` in submit handler |

---

## Official Documentation

This guide is intentionally kept high-level. Medusa's own payment provider and module docs are the authoritative source for plugin configuration, lifecycle hooks, and version-specific breaking changes — this toolbox does not duplicate or maintain that reference material.

- [Medusa Documentation](https://docs.medusajs.com/) — core Medusa v2 concepts, modules, and configuration
- [Medusa Payment Module](https://docs.medusajs.com/resources/commerce-modules/payment) — payment provider architecture this plugin registers into
- [Authorize.net Developer Center](https://developer.authorize.net/) — Accept.js, API credentials, and the underlying XML/JSON API this plugin calls
- `payment-authorizenet-medusa` and `authorizenet-react` — check the package README/repository for the exact version you install, since plugin options can change between releases

For anything beyond initial setup (custom payment lifecycle hooks, multi-provider configurations, Medusa admin customization), treat the official Medusa docs as the primary reference and use this guide only as a starting orientation.
