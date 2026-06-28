---
title: "Developer Guide — Accept Customer"
type: "developer"
audience: ["developer"]
method: "AcceptCustomer"
tags: ["acceptcustomer", "cim", "profiles", "iframe"]
draft: false
---

# Developer Guide — Accept Customer (CIM)

Technical integration reference for Accept Customer (CIM): profile data model, `createCustomerProfileRequest` with `opaqueData`, `getHostedProfilePageRequest` settings, iFrame messages, and common pitfalls.


## Architecture Summary

Accept Customer (CIM) is a two-layer system:

1. **Profile API** — create, update, and charge customer/payment profiles via REST/XML API
2. **Hosted Profile Page** — embed an Authorize.net-hosted form for customers to self-manage their saved payment methods (add, edit, delete) without card data touching your server

Card data is collected either via Accept.js/Accept UI (tokenized before profile creation) or via the hosted profile page directly. Your server stores only `customerProfileId` and `customerPaymentProfileId` — both meaningless without Authorize.net's keys.

## Environment URLs

| Purpose | Sandbox | Production |
|---|---|---|
| API endpoint | `https://apitest.authorize.net/xml/v1/request.api` | `https://api2.authorize.net/xml/v1/request.api` |
| Hosted profile — manage | `https://test.authorize.net/customer/manage` | `https://accept.authorize.net/customer/manage` |
| Hosted profile — add payment | `https://test.authorize.net/customer/addPayment` | `https://accept.authorize.net/customer/addPayment` |
| Hosted profile — edit payment | `https://test.authorize.net/customer/editPayment` | `https://accept.authorize.net/customer/editPayment` |
| Hosted profile — add shipping | `https://test.authorize.net/customer/addShipping` | `https://accept.authorize.net/customer/addShipping` |
| Hosted profile — edit shipping | `https://test.authorize.net/customer/editShipping` | `https://accept.authorize.net/customer/editShipping` |

## Core API Flow

### 1. Create Customer Profile

```json
{
  "createCustomerProfileRequest": {
    "merchantAuthentication": {
      "name": "API_LOGIN_ID",
      "transactionKey": "TRANS_KEY"
    },
    "profile": {
      "merchantCustomerId": "CUST-001",
      "description": "Jane Doe",
      "email": "jane.doe@example.com",
      "paymentProfiles": [{
        "customerType": "individual",
        "payment": {
          "opaqueData": {
            "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
            "dataValue": "<NONCE_FROM_ACCEPTJS_OR_ACCEPTUI>"
          }
        },
        "billTo": {
          "firstName": "Jane",
          "lastName": "Doe",
          "zip": "10001"
        }
      }]
    },
    "validationMode": "testMode"
  }
}
```

Response contains `customerProfileId` and `customerPaymentProfileIdList[0]`. Store both.

### 2. Charge a Stored Profile

```json
{
  "createTransactionRequest": {
    "merchantAuthentication": {
      "name": "API_LOGIN_ID",
      "transactionKey": "TRANS_KEY"
    },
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

### 3. Get Hosted Profile Page Token

Call `getHostedProfilePageRequest` to get a 15-minute token for the self-service profile page:

```json
{
  "getHostedProfilePageRequest": {
    "merchantAuthentication": {
      "name": "API_LOGIN_ID",
      "transactionKey": "TRANS_KEY"
    },
    "customerProfileId": "123456789",
    "hostedProfileSettings": {
      "setting": [
        { "settingName": "hostedProfileReturnUrl",
          "settingValue": "https://yoursite.com/profile/updated" },
        { "settingName": "hostedProfileReturnUrlText",
          "settingValue": "Return to my account" },
        { "settingName": "hostedProfilePageBorderVisible",
          "settingValue": "false" },
        { "settingName": "hostedProfileIFrameCommunicatorUrl",
          "settingValue": "https://yoursite.com/iFrameCommunicator.html" },
        { "settingName": "hostedProfileValidationMode",
          "settingValue": "liveMode" },
        { "settingName": "hostedProfilePaymentOptions",
          "settingValue": "showAll" }
      ]
    }
  }
}
```

### 4. Embed the Hosted Profile Form

```html
<form method="post" action="https://test.authorize.net/customer/manage" target="profileFrame">
  <input type="hidden" name="token" value="TOKEN_FROM_STEP_3" />
  <button type="submit">Manage Payment Methods</button>
</form>

<iframe name="profileFrame" id="profileFrame" style="width:100%;height:600px;border:0;"></iframe>
<iframe id="anetComm" src="https://yoursite.com/iFrameCommunicator.html" style="display:none;"></iframe>
```

Use the same `iFrameCommunicator.html` as Accept Hosted (see Accept Hosted developer guide).

### 5. Handle iFrame Messages

```javascript
window.addEventListener("message", function(e) {
  const data = (typeof e.data === "string") ? e.data : "";
  const params = new URLSearchParams(data);

  if (data.startsWith("action=resizeWindow")) {
    document.getElementById("profileFrame").style.height = params.get("height") + "px";
  }
  if (data.startsWith("action=cancel") || data.startsWith("action=requestCancelled")) {
    // Customer exited without saving
  }
  if (data.startsWith("action=changesSaved")) {
    // Customer saved a change — refresh their payment profiles
    fetchUpdatedProfiles(customerId);
  }
}, false);
```

## Hosted Profile Settings Reference

| settingName | Description |
|---|---|
| `hostedProfileReturnUrl` | Redirect URL when session ends (redirect mode) |
| `hostedProfileReturnUrlText` | Return button label (up to 200 chars) |
| `hostedProfileSaveButtonText` | Save button label (up to 20 chars). Default: `Save` |
| `hostedProfilePageBorderVisible` | `true`/`false`. Set `false` for iframe embed |
| `hostedProfileHeadingBgColor` | Accent color as RGB hex (e.g., `#E0E0E0`) |
| `hostedProfileIFrameCommunicatorUrl` | URL to your communicator page — **required for iframe** |
| `hostedProfilePaymentOptions` | `showAll`, `showCreditCard`, or `showBankAccount` |
| `hostedProfileValidationMode` | `liveMode` (auth/void) or `testMode` (field validation only) |
| `hostedProfileBillingAddressRequired` | `true`/`false` |
| `hostedProfileCardCodeRequired` | `true`/`false` |
| `hostedProfileBillingAddressOptions` | `showBillingAddress` or `showNone` |
| `hostedProfileManageOptions` | `showAll`, `showPayment`, or `showShipping` |

## Validation Modes

| Mode | What Happens | When to Use |
|---|---|---|
| `testMode` | Field format validation only | Development, free trial signups |
| `liveMode` | $0 auth/void to verify card is valid | Production profile creation — requires billing address |

## Common Pitfalls

| Problem | Cause | Fix |
|---|---|---|
| `E00039` on profile creation | Profile already exists for that email/`merchantCustomerId` | Catch E00039, look up the existing profile instead |
| iFrame shows blank page | Token expired or communicator not loading | Fresh token per session, verify communicator is on HTTPS |
| `changesSaved` never fires | iFrameCommunicator not on HTTPS or wrong domain | Check browser console for blocked postMessage |
| `liveMode` profile creation fails | Billing address not included | Collect and send billing address, or use `testMode` |
| Charge on stored profile fails with E00114 | Wrong `customerPaymentProfileId` | Re-fetch profiles via `getCustomerProfileRequest` |
| Expired card not auto-updated | Account Updater not enabled | Enable Account Updater in Merchant Interface |

## Key API Methods Reference

| Operation | API Method |
|---|---|
| Create customer + payment profile | `createCustomerProfileRequest` |
| Add payment profile to existing customer | `createCustomerPaymentProfileRequest` |
| Update payment profile | `updateCustomerPaymentProfileRequest` |
| Delete payment profile | `deleteCustomerPaymentProfileRequest` |
| Delete entire customer profile | `deleteCustomerProfileRequest` |
| Get customer profile (all payment profiles) | `getCustomerProfileRequest` |
| Get hosted profile page token | `getHostedProfilePageRequest` |
| Charge stored profile | `createTransactionRequest` (with `profile` block) |
