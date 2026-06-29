# Simple Checkout Recurring Billing

## Setting Up Recurring Billing

Recurring billing in Simple Checkout is configured entirely in the Merchant Interface — no code changes required.

1. Go to **Account → Settings → Payment Form → Simple Checkout**
2. Create or edit a button
3. Enable **Recurring billing**
4. Set:
   - **Billing interval** — Weekly, Monthly, or Annually
   - **Number of occurrences** — number of total charges (or "Until cancelled")
   - **Trial period** — optional free or reduced-price trial before full billing starts
5. Save and copy the generated snippet

When a customer pays using this button, Authorize.net automatically creates an ARB (Automatic Recurring Billing) subscription for them.

## Generated Snippet (Recurring)

The snippet looks identical to a one-time button — the recurring settings are stored server-side in the button configuration, not in the HTML:

```html
<form method="post" action="https://secure2.authorize.net/order/simple">
  <input type="hidden" name="x_login"            value="YOUR_API_LOGIN_ID" />
  <input type="hidden" name="x_show_form"        value="PAYMENT_FORM" />
  <input type="hidden" name="x_amount"           value="9.99" />
  <input type="hidden" name="x_description"      value="Monthly Newsletter Subscription" />
  <input type="hidden" name="x_receipt_link_url" value="https://yoursite.com/subscribed" />
  <input type="image"
         src="https://secure2.authorize.net/order/image?x_login=YOUR_API_LOGIN_ID"
         alt="Subscribe" />
</form>
```

## Managing Subscriptions

Simple Checkout creates subscriptions but doesn't give you a dashboard for managing them. Use the Merchant Interface or the ARB XML/JSON API:

### Cancel via Merchant Interface

1. Go to **Recurring Billing → Subscriptions**
2. Find the subscription by customer name, email, or subscription ID
3. Click **Cancel**

### Cancel via ARB API (XML)

```xml
<?xml version="1.0" encoding="utf-8"?>
<ARBCancelSubscriptionRequest xmlns="AnetApi/xml/v1/schema/AnetApiSchema.xsd">
  <merchantAuthentication>
    <name>YOUR_API_LOGIN_ID</name>
    <transactionKey>YOUR_TRANSACTION_KEY</transactionKey>
  </merchantAuthentication>
  <subscriptionId>123456</subscriptionId>
</ARBCancelSubscriptionRequest>
```

```bash
curl -X POST https://apitest.authorize.net/xml/v1/request.api \
  -H "Content-Type: application/xml" \
  -d @cancel-subscription.xml
```

### Get Subscription Status via ARB API (JSON)

```bash
curl -X POST https://apitest.authorize.net/xml/v1/request.api \
  -H "Content-Type: application/json" \
  -d '{
    "ARBGetSubscriptionRequest": {
      "merchantAuthentication": {
        "name": "YOUR_API_LOGIN_ID",
        "transactionKey": "YOUR_TRANSACTION_KEY"
      },
      "subscriptionId": "123456"
    }
  }'
```

## Limitations

- You cannot change the billing amount for an existing Simple Checkout subscription — cancel and recreate it
- You cannot add trial periods after the button is created without editing the button config
- For full programmatic subscription control, use the [ARB XML/JSON API](https://developer.authorize.net/api/reference/index.html#recurring-billing) directly rather than Simple Checkout
