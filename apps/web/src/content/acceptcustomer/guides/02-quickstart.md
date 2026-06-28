---
type: "technical"
---

# Accept Customer – Quickstart

Get customer profile management working end-to-end in sandbox. Covers profile creation, hosted profile page embed, and charging a stored card.

## Prerequisites

- Authorize.net sandbox account
- API Login ID + Transaction Key
- HTTPS domain (required for iFrame Communicator)
- Accept.js or Accept UI wired up for tokenization (to collect the initial opaqueData nonce)

## Step 1: Create a Customer Profile

On a customer's first checkout, create a profile with their tokenized payment data:

```json
POST https://apitest.authorize.net/xml/v1/request.api

{
  "createCustomerProfileRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "profile": {
      "merchantCustomerId": "YOUR_INTERNAL_USER_ID",
      "description": "Customer display name",
      "email": "customer@example.com",
      "paymentProfiles": [{
        "customerType": "individual",
        "payment": {
          "opaqueData": {
            "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
            "dataValue": "NONCE_FROM_ACCEPTJS_OR_ACCEPTUI"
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

**Store the response values:**
- `customerProfileId` — your user's permanent Authorize.net profile ID
- `customerPaymentProfileIdList[0]` — the first stored payment method ID

Map `customerProfileId` to your internal user ID in your database.

## Step 2: Charge a Stored Profile

On future checkouts, no card entry needed — just pass the stored IDs:

```json
{
  "createTransactionRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "29.99",
      "profile": {
        "customerProfileId": "123456789",
        "paymentProfile": {
          "paymentProfileId": "987654321"
        }
      },
      "order": { "invoiceNumber": "INV-9001" }
    }
  }
}
```

Check `transactionResponse.responseCode`: `1` = Approved, `2` = Declined.

## Step 3: Let Customers Manage Their Saved Cards

Get a hosted profile page token so customers can add/edit/remove cards themselves:

```json
{
  "getHostedProfilePageRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "customerProfileId": "123456789",
    "hostedProfileSettings": {
      "setting": [
        { "settingName": "hostedProfilePageBorderVisible", "settingValue": "false" },
        { "settingName": "hostedProfileIFrameCommunicatorUrl",
          "settingValue": "https://yourdomain.com/iFrameCommunicator.html" },
        { "settingName": "hostedProfilePaymentOptions", "settingValue": "showCreditCard" },
        { "settingName": "hostedProfileValidationMode", "settingValue": "liveMode" }
      ]
    }
  }
}
```

Then embed the form in an iframe:

```html
<form method="post" action="https://test.authorize.net/customer/manage" target="profileFrame">
  <input type="hidden" name="token" value="TOKEN_FROM_ABOVE" />
</form>
<iframe name="profileFrame" id="profileFrame" style="width:100%;height:600px;border:0;"></iframe>
<iframe id="anetComm" src="https://yourdomain.com/iFrameCommunicator.html" style="display:none;"></iframe>

<script>
  document.forms[0].submit();

  window.addEventListener("message", function(e) {
    const data = (typeof e.data === "string") ? e.data : "";
    if (data.startsWith("action=changesSaved")) {
      // Refresh the customer's stored profiles from your DB
      reloadPaymentMethods();
    }
  }, false);
</script>
```

**Production:** Replace `test.authorize.net` with `accept.authorize.net`.

## Step 4: Read Back Updated Profiles

After `changesSaved`, fetch the current state of the customer's profiles:

```json
{
  "getCustomerProfileRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "customerProfileId": "123456789",
    "includeIssuerInfo": "true"
  }
}
```

Response contains `profile.paymentProfiles[]` — sync any new or updated `customerPaymentProfileId` values to your database.

## Error: E00039 (Duplicate Profile)

If you attempt to create a profile for an email that already exists, you'll receive `E00039`. Handle it by looking up the existing profile instead:

```json
{
  "getCustomerProfileRequest": {
    "merchantAuthentication": { "name": "...", "transactionKey": "..." },
    "merchantCustomerId": "YOUR_INTERNAL_USER_ID"
  }
}
```

## Sandbox Test Cards

| Card | Result |
|---|---|
| 4111111111111111 | Approved |
| 4111111111111112 | Declined |
| 370000000000002 | Approved (Amex) |

Use any future expiry date, CVV `123`, ZIP `10001`.

For `liveMode` validation, use routing number `121042882` and account number `123456789` for eCheck testing.
