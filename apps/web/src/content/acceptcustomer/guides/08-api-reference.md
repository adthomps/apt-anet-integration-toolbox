# Accept Customer — API Reference

Accept Customer is Authorize.net's hosted Customer Information Manager (CIM) profile page. It lets customers view, add, and update their saved payment methods inside an Authorize.net-hosted iFrame. Your server requests a hosted profile page token, embeds the page, and then charges stored profiles directly via the CIM XML/JSON API — no card data ever touches your server.

---

## XML/JSON API — Server-Side Calls

**Endpoint:**
- Sandbox: `https://apitest.authorize.net/xml/v1/request.api`
- Production: `https://api2.authorize.net/xml/v1/request.api`

### Get the Hosted Profile Page Token — `getHostedProfilePageRequest`

```json
POST https://apitest.authorize.net/xml/v1/request.api
Content-Type: application/json

{
  "getHostedProfilePageRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "customerProfileId": "CUSTOMER_PROFILE_ID",
    "hostedProfileSettings": {
      "setting": [
        {
          "settingName": "hostedProfileReturnUrl",
          "settingValue": "https://yoursite.com/profile-return"
        },
        {
          "settingName": "hostedProfileReturnUrlText",
          "settingValue": "Back to My Account"
        },
        {
          "settingName": "hostedProfileHeadingBgColor",
          "settingValue": "#1a1a2e"
        },
        {
          "settingName": "hostedProfileIFrameCommunicatorUrl",
          "settingValue": "https://yoursite.com/iFrameCommunicator.html"
        },
        {
          "settingName": "hostedProfilePageBorderVisible",
          "settingValue": "true"
        }
      ]
    }
  }
}
```

Response returns a `token` string. Pass it to:
- **Sandbox:** `https://test.authorize.net/customer/manage?token=<TOKEN>`
- **Production:** `https://accept.authorize.net/customer/manage?token=<TOKEN>`

---

### Create a Customer Profile

Before requesting the hosted profile page, you need a `customerProfileId`. Create one if the customer doesn't have one yet:

```json
{
  "createCustomerProfileRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "profile": {
      "merchantCustomerId": "YOUR_INTERNAL_CUSTOMER_ID",
      "email": "customer@example.com",
      "description": "John Doe — premium member"
    }
  }
}
```

Response returns `customerProfileId` — persist this in your database and use it for all future hosted profile page requests and CIM charges for this customer.

---

### Charge a Stored Profile — `createTransactionRequest` with Profile

```json
{
  "createTransactionRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "79.99",
      "profile": {
        "customerProfileId": "CUSTOMER_PROFILE_ID",
        "paymentProfile": {
          "paymentProfileId": "CUSTOMER_PAYMENT_PROFILE_ID"
        }
      }
    }
  }
}
```

The `paymentProfileId` is returned when the customer adds a card via the hosted profile page (received via `successfulSave` postMessage) or when you call `getCustomerProfileRequest` to retrieve the profile's payment profiles.

---

### Get All Payment Profiles for a Customer

```json
{
  "getCustomerProfileRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "customerProfileId": "CUSTOMER_PROFILE_ID",
    "includeIssuerInfo": "true"
  }
}
```

Response includes an array of `paymentProfiles`, each with `customerPaymentProfileId`, masked card number, and expiration date.

---

### Create a Payment Profile from a Nonce (Alternative to Hosted Page)

If you collect payment info via Accept.js or AcceptUI before the profile exists:

```json
{
  "createCustomerPaymentProfileRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "customerProfileId": "CUSTOMER_PROFILE_ID",
    "paymentProfile": {
      "customerType": "individual",
      "payment": {
        "opaqueData": {
          "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
          "dataValue": "NONCE_FROM_ACCEPTJS_OR_ACCEPTUI"
        }
      },
      "billTo": {
        "firstName": "John",
        "lastName": "Doe",
        "zip": "94107"
      }
    },
    "validationMode": "liveMode"
  }
}
```

---

## iFrameCommunicator Pattern

Accept Customer uses the same iFrameCommunicator pattern as Accept Hosted. Host this file on your domain and set `hostedProfileIFrameCommunicatorUrl` to its URL.

**iFrameCommunicator.html:**

```html
<!DOCTYPE html>
<html>
<head><title>iFrame Communicator</title></head>
<body>
<script>
  function callParentFunction(str) {
    if (str && window.parent && window.parent.parsePaymentFormResponse) {
      window.parent.parsePaymentFormResponse(str);
    }
  }
  function receiveMessage(event) {
    if (event && event.data) {
      callParentFunction(event.data);
    }
  }
  if (window.addEventListener) {
    window.addEventListener('message', receiveMessage, false);
  } else if (window.attachEvent) {
    window.attachEvent('onmessage', receiveMessage);
  }
</script>
</body>
</html>
```

**Parent page handler:**

```javascript
function parsePaymentFormResponse(str) {
  const data = JSON.parse(str);
  if (data.action === 'successfulSave') {
    // Customer saved a new payment method
    // Call getCustomerProfileRequest to get the new paymentProfileId
    fetchLatestPaymentProfiles(customerId);
  } else if (data.action === 'cancel') {
    // Customer closed without saving
    closeProfileModal();
  } else if (data.action === 'resizeWindow') {
    resizeIframe(data.width, data.height);
  }
}
```

---

## SOAP API Equivalent (Legacy Reference)

The CIM SOAP API (`https://api.authorize.net/soap/v1/Service.asmx`) provides equivalent profile management calls:

| XML/JSON | SOAP Equivalent |
|---|---|
| `createCustomerProfileRequest` | `CreateCustomerProfile` |
| `createCustomerPaymentProfileRequest` | `CreateCustomerPaymentProfile` |
| `getCustomerProfileRequest` | `GetCustomerProfile` |
| `createTransactionRequest` (profile) | `CreateCustomerProfileTransaction` |

SOAP is legacy — no new features will be added and the hosted profile page is XML/JSON only. Use XML/JSON for all new development.

---

## REST API — Webhooks for Fulfillment

Subscribe to customer profile and payment events to receive real-time notifications when profiles are created or updated, and when profile-based charges complete.

```json
POST https://apitest.authorize.net/rest/v1/webhooks
Authorization: Basic <Base64(API_LOGIN_ID:TRANSACTION_KEY)>
Content-Type: application/json

{
  "name": "Accept Customer Profile Events",
  "url": "https://yourserver.com/webhooks/anet",
  "eventTypes": [
    "net.authorize.customer.created",
    "net.authorize.customer.paymentProfile.created",
    "net.authorize.customer.paymentProfile.updated",
    "net.authorize.customer.paymentProfile.deleted",
    "net.authorize.payment.authcapture.created",
    "net.authorize.payment.fraud.held"
  ],
  "status": "active"
}
```

Verify `X-ANET-Signature` using HMAC-SHA512 with your **Signature Key**. Respond HTTP 200 immediately.

---

## Authentication Reference

| Credential | Used where |
|---|---|
| API Login ID | `merchantAuthentication.name` in all XML/JSON calls |
| Transaction Key | `merchantAuthentication.transactionKey` — server-side only |
| Signature Key | Webhook `X-ANET-Signature` verification |

The Public Client Key is not required for Accept Customer — the hosted profile page is served by Authorize.net's domain and handles its own security.

---

## Related Guides

- [03-implementation.md](./03-implementation.md) — profile page token request, iFrame embed
- [04-iframe-communicator.md](./04-iframe-communicator.md) — cross-domain messaging setup
- [05-security.md](./05-security.md) — profile ID storage, charge authorization
- [API Reference — CIM](https://developer.authorize.net/api/reference/#customer-profiles) — full CIM XML/JSON field reference
