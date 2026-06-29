# Simple Checkout Quickstart

Get a payment button live in 3 steps — no code required.

## Prerequisites

- An active Authorize.net merchant account with Simple Checkout enabled
- Access to [account.authorize.net](https://account.authorize.net)
- A webpage where you can paste HTML

For testing, use a sandbox account from [developer.authorize.net](https://developer.authorize.net/hello_world/sandbox/).

## Step 1: Create a Button

1. Log in to the **Merchant Interface** (production: `account.authorize.net`, sandbox: `sandbox.authorize.net`).
2. Go to **Account → Settings → Payment Form → Simple Checkout**.
3. Click **Add New Button**.
4. Fill in:
   - **Item name** — shown to the customer on the payment page
   - **Price** — the fixed amount customers will be charged
   - **Redirect URL** — where to send customers after a successful payment (optional)
5. Click **Save**.

## Step 2: Copy the Button Code

After saving, Authorize.net generates an HTML snippet. Copy the entire block — it looks like this:

```html
<form method="post" action="https://secure2.authorize.net/order/simple">
  <input type="hidden" name="x_login" value="YOUR_API_LOGIN_ID" />
  <input type="hidden" name="x_show_form" value="PAYMENT_FORM" />
  <input type="hidden" name="x_amount" value="25.00" />
  <input type="hidden" name="x_description" value="Event Ticket" />
  <input type="hidden" name="x_receipt_link_url" value="https://yoursite.com/thank-you" />
  <input type="image" src="https://secure2.authorize.net/order/image?x_login=YOUR_API_LOGIN_ID" />
</form>
```

> **Sandbox:** Change the action to `https://test.authorize.net/order/simple` for sandbox testing.

## Step 3: Paste It Into Your Page

Paste the snippet wherever you want the button to appear. No JavaScript, no server-side code, no additional setup.

## What Happens When a Customer Clicks

1. Browser POSTs to Authorize.net's hosted payment form
2. Customer enters card details on Authorize.net's servers (your server never sees card data)
3. Authorize.net processes the payment
4. Customer sees a receipt page (or is redirected to your `x_receipt_link_url`)
5. Both merchant and customer receive confirmation emails
6. Transaction appears in **Search & Reports → Transaction Search** in the Merchant Interface
