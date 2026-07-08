# Simple Checkout Implementation

## Button Configuration Reference

All configuration is done in the Merchant Interface (**Account → Settings → Payment Form → Simple Checkout → Add New Button**). There is no server-side code to write.

| Setting | Description |
|---|---|
| **Button name** | Internal label — not shown to customers |
| **Item name** | Shown on the Authorize.net payment form |
| **Price** | Fixed amount for this button — cannot be changed per transaction |
| **Currency** | Defaults to the merchant account currency |
| **Quantity** | Fixed or customer-selectable |
| **Recurring** | Enable to set up automatic recurring charges on a schedule |
| **Button image** | Choose from Authorize.net defaults or upload a custom image |
| **Redirect URL** | Where to send the customer after payment (optional) |
| **Receipt email** | Authorize.net sends a receipt email to the customer automatically |

## Generated HTML Snippet

```html
<form method="post" action="https://secure2.authorize.net/order/simple">
  <input type="hidden" name="x_login"            value="YOUR_API_LOGIN_ID" />
  <input type="hidden" name="x_show_form"        value="PAYMENT_FORM" />
  <input type="hidden" name="x_amount"           value="25.00" />
  <input type="hidden" name="x_description"      value="Item Name" />
  <input type="hidden" name="x_receipt_link_url" value="https://yoursite.com/thank-you" />
  <input type="image"
         src="https://secure2.authorize.net/order/image?x_login=YOUR_API_LOGIN_ID"
         alt="Buy Now" />
</form>
```

### Sandbox vs Production Endpoint

| Environment | Form Action URL |
|---|---|
| Production | `https://secure2.authorize.net/order/simple` |
| Sandbox | `https://test.authorize.net/order/simple` |

## Demo Card Matrix (Toolbox UI)

The Simple Checkout demo page now includes environment-specific configuration sections in the Demo tab:

- Sandbox (toggle selection): Dummy Product, Dummy Service, Dummy Donate
- Production (toggle selection): Dummy Product, Dummy Service, Dummy Donate

Each checkout card exposes three interaction configurations that you can replace with your own values:

1. HTML button configuration (`action` + `LinkId`)
2. Direct link configuration (`href`)
3. QR image URL configuration (`imageUrl`)

### Configuration Update Checklist

For each environment and checkout type, replace:

- HTML button configuration values with the LinkId generated from Merchant Interface
- Direct link configuration values with your actual hosted link URL
- QR image URL configuration values with your real QR image URL

Recommended naming alignment:

- Dummy Product: one-time fixed amount item
- Dummy Service: service/subscription-style item
- Dummy Donate: donation or contribution item

## Multiple Buttons

Create one button per item or price point. Each button is an independent configuration in the Merchant Interface with its own snippet. There is no way to dynamically set the amount at runtime — use Accept Hosted for that.

## Post-Payment Redirect

Set `x_receipt_link_url` in the button configuration to redirect customers to your site after payment. Requirements:
- Must be an **HTTPS** URL
- Authorize.net appends no transaction data to the URL (it's a simple redirect)
- To get the transaction result programmatically, use the [Reporting API](https://developer.authorize.net/api/reference/index.html#reporting) to query for the transaction

## Custom Button Image

1. In button configuration, select **Upload Custom Image**
2. Upload a PNG or GIF (recommended: 150 × 50 px)
3. Authorize.net replaces the default button image with yours in the generated snippet

## Recurring Billing Setup

1. In button configuration, enable **Recurring billing**
2. Set billing interval (weekly, monthly, annually) and number of occurrences
3. Authorize.net creates an ARB (Automatic Recurring Billing) subscription after the first payment
4. Subscription management must be done through the Merchant Interface or the ARB XML/JSON API

> For programmatic subscription control — mid-cycle changes, webhooks, prorating — use the [ARB XML/JSON API](https://developer.authorize.net/api/reference/index.html#recurring-billing) directly.

## Security Notes

The generated snippet includes your API Login ID in the page source. This is expected — the API Login ID is not secret on its own. **Never add your Transaction Key or Signature Key to this form.** Simple Checkout uses session-based verification on Authorize.net's side; no fingerprint is required.
