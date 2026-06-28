---
type: "technical"
---

# Accept Customer – Implementation Details

Full implementation reference: profile and payment profile data model, all CIM create/update/delete patterns, hosted profile page settings, action URLs, validation modes, and GDPR data lifecycle.


## Profile Data Model

```
Authorize.net
  └── Customer Profile (customerProfileId)
        ├── Payment Profiles (customerPaymentProfileId × up to 10)
        │     ├── Credit card (masked)
        │     ├── Bank account (masked)
        │     └── billTo address
        └── Shipping Addresses (customerAddressId × up to 100)
```

Map `customerProfileId` 1:1 to your internal user ID. Store `customerPaymentProfileId` per saved card — display these at checkout for one-click selection.

## Profile Creation Patterns

### First-Time Customer — Tokenize then Profile

Use Accept.js or Accept UI to get `opaqueData`, then create the profile server-side:

```json
{
  "createCustomerProfileRequest": {
    "merchantAuthentication": { "name": "...", "transactionKey": "..." },
    "profile": {
      "merchantCustomerId": "INTERNAL_USER_ID",
      "email": "customer@example.com",
      "paymentProfiles": [{
        "customerType": "individual",
        "payment": {
          "opaqueData": {
            "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
            "dataValue": "<NONCE>"
          }
        },
        "billTo": { "firstName": "Jane", "lastName": "Doe", "zip": "10001" }
      }]
    },
    "validationMode": "testMode"
  }
}
```

### Existing Customer — Add a New Payment Profile

```json
{
  "createCustomerPaymentProfileRequest": {
    "merchantAuthentication": { "name": "...", "transactionKey": "..." },
    "customerProfileId": "123456789",
    "paymentProfile": {
      "payment": {
        "opaqueData": { "dataDescriptor": "...", "dataValue": "<NONCE>" }
      },
      "billTo": { "zip": "10001" }
    },
    "validationMode": "liveMode"
  }
}
```

### Update Existing Payment Profile

```json
{
  "updateCustomerPaymentProfileRequest": {
    "merchantAuthentication": { "name": "...", "transactionKey": "..." },
    "customerProfileId": "123456789",
    "paymentProfile": {
      "customerPaymentProfileId": "987654321",
      "payment": {
        "opaqueData": { "dataDescriptor": "...", "dataValue": "<NEW_NONCE>" }
      },
      "billTo": { "zip": "10001" }
    },
    "validationMode": "liveMode"
  }
}
```

## Charging Stored Profiles

### Basic Charge

```json
{
  "createTransactionRequest": {
    "merchantAuthentication": { "name": "...", "transactionKey": "..." },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "29.99",
      "profile": {
        "customerProfileId": "123456789",
        "paymentProfile": { "paymentProfileId": "987654321" }
      }
    }
  }
}
```

### Charge with Shipping Address from Profile

```json
"profile": {
  "customerProfileId": "123456789",
  "paymentProfile": { "paymentProfileId": "987654321" },
  "shippingProfileId": "555444333"
}
```

## Hosted Profile Page — Complete Setup

### Token Request with All Settings

```json
{
  "getHostedProfilePageRequest": {
    "merchantAuthentication": { "name": "...", "transactionKey": "..." },
    "customerProfileId": "123456789",
    "hostedProfileSettings": {
      "setting": [
        { "settingName": "hostedProfileReturnUrl",
          "settingValue": "https://yoursite.com/account/updated" },
        { "settingName": "hostedProfileReturnUrlText",
          "settingValue": "Return to my account" },
        { "settingName": "hostedProfilePageBorderVisible",
          "settingValue": "false" },
        { "settingName": "hostedProfileIFrameCommunicatorUrl",
          "settingValue": "https://yoursite.com/iFrameCommunicator.html" },
        { "settingName": "hostedProfileValidationMode",
          "settingValue": "liveMode" },
        { "settingName": "hostedProfilePaymentOptions",
          "settingValue": "showAll" },
        { "settingName": "hostedProfileBillingAddressRequired",
          "settingValue": "true" },
        { "settingName": "hostedProfileCardCodeRequired",
          "settingValue": "true" }
      ]
    }
  }
}
```

### Action URL Selection

| Customer Action | POST to (Sandbox) |
|---|---|
| Manage all profiles | `https://test.authorize.net/customer/manage` |
| Add new payment method | `https://test.authorize.net/customer/addPayment` |
| Edit specific payment method | `https://test.authorize.net/customer/editPayment` + `paymentProfileId` hidden input |
| Add new shipping address | `https://test.authorize.net/customer/addShipping` |
| Edit specific shipping address | `https://test.authorize.net/customer/editShipping` + `shippingAddressId` hidden input |

For edit flows, include the relevant ID as a hidden input:

```html
<form method="post" action="https://test.authorize.net/customer/editPayment" target="profileFrame">
  <input type="hidden" name="token" value="TOKEN" />
  <input type="hidden" name="paymentProfileId" value="987654321" />
</form>
```

### iFrame Messages

| Message | Meaning |
|---|---|
| `action=resizeWindow&height=NNN` | Resize iframe to avoid scrollbars |
| `action=changesSaved` | Customer saved a change — refresh profiles |
| `action=requestCancelled` | Customer exited without saving |

Use the same `iFrameCommunicator.html` pattern as Accept Hosted (relay postMessage from iframe to parent page).

## Validation Modes

| Mode | What Triggers | Requires |
|---|---|---|
| `testMode` | Field format validation only | Nothing extra |
| `liveMode` | $0 auth/void on the card | Billing address (`billTo.zip` at minimum) |

Use `testMode` for development and free trial signups. Use `liveMode` in production to validate cards are real and chargeable before storing them.

## Duplicate Profile Handling (E00039)

Authorize.net rejects `createCustomerProfileRequest` if a profile already exists for the same email or `merchantCustomerId`. Catch this and look up the existing profile:

```javascript
// Pseudocode
try {
  const result = await createCustomerProfile(email, opaqueData);
  await saveProfile(userId, result.customerProfileId, result.paymentProfileId);
} catch (err) {
  if (err.code === 'E00039') {
    const existing = await getCustomerProfileByMerchantId(userId);
    await saveProfile(userId, existing.customerProfileId, existing.paymentProfiles[0].id);
  }
}
```

## Data Lifecycle

- **Update card:** call `updateCustomerPaymentProfileRequest` with new `opaqueData`
- **Delete a payment method:** `deleteCustomerPaymentProfileRequest`
- **Delete entire account:** `deleteCustomerProfileRequest` — removes all payment/shipping profiles from Authorize.net
- **GDPR/account deletion:** always call `deleteCustomerProfileRequest` when a customer requests data deletion
