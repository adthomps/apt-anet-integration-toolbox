# Simple Checkout Button HTML

## Basic Button

This is the HTML snippet Authorize.net generates when you create a button in the Merchant Interface. Copy it from **Account → Settings → Payment Form → Simple Checkout → [your button] → Get Code**.

```html
<form method="post" action="https://secure2.authorize.net/order/simple">
  <input type="hidden" name="x_login"            value="YOUR_API_LOGIN_ID" />
  <input type="hidden" name="x_show_form"        value="PAYMENT_FORM" />
  <input type="hidden" name="x_amount"           value="25.00" />
  <input type="hidden" name="x_description"      value="Event Ticket" />
  <input type="hidden" name="x_receipt_link_url" value="https://yoursite.com/thank-you" />
  <input type="image"
         src="https://secure2.authorize.net/order/image?x_login=YOUR_API_LOGIN_ID"
         alt="Buy Now" />
</form>
```

## Sandbox Version

Change the `action` and image `src` domain to `test.authorize.net` for sandbox testing:

```html
<form method="post" action="https://test.authorize.net/order/simple">
  <input type="hidden" name="x_login"            value="YOUR_SANDBOX_LOGIN_ID" />
  <input type="hidden" name="x_show_form"        value="PAYMENT_FORM" />
  <input type="hidden" name="x_amount"           value="25.00" />
  <input type="hidden" name="x_description"      value="Event Ticket" />
  <input type="hidden" name="x_receipt_link_url" value="https://yoursite.com/thank-you" />
  <input type="image"
         src="https://test.authorize.net/order/image?x_login=YOUR_SANDBOX_LOGIN_ID"
         alt="Buy Now" />
</form>
```

## Custom HTML Button (No Image)

Replace the `<input type="image">` with a styled button using a regular form submit:

```html
<form method="post" action="https://secure2.authorize.net/order/simple">
  <input type="hidden" name="x_login"            value="YOUR_API_LOGIN_ID" />
  <input type="hidden" name="x_show_form"        value="PAYMENT_FORM" />
  <input type="hidden" name="x_amount"           value="25.00" />
  <input type="hidden" name="x_description"      value="Workshop Registration" />
  <input type="hidden" name="x_receipt_link_url" value="https://yoursite.com/thank-you" />
  <button type="submit" style="
    background-color: #1a73e8;
    color: white;
    padding: 12px 24px;
    border: none;
    border-radius: 4px;
    font-size: 16px;
    cursor: pointer;
  ">
    Pay $25.00
  </button>
</form>
```

## Multiple Items on One Page

Create one button per item in the Merchant Interface and embed each snippet separately:

```html
<!-- Item 1 -->
<div class="product">
  <h3>General Admission — $25</h3>
  <form method="post" action="https://secure2.authorize.net/order/simple">
    <input type="hidden" name="x_login"       value="YOUR_API_LOGIN_ID" />
    <input type="hidden" name="x_show_form"   value="PAYMENT_FORM" />
    <input type="hidden" name="x_amount"      value="25.00" />
    <input type="hidden" name="x_description" value="General Admission" />
    <button type="submit">Buy Now</button>
  </form>
</div>

<!-- Item 2 -->
<div class="product">
  <h3>VIP — $75</h3>
  <form method="post" action="https://secure2.authorize.net/order/simple">
    <input type="hidden" name="x_login"       value="YOUR_API_LOGIN_ID" />
    <input type="hidden" name="x_show_form"   value="PAYMENT_FORM" />
    <input type="hidden" name="x_amount"      value="75.00" />
    <input type="hidden" name="x_description" value="VIP Admission" />
    <button type="submit">Buy Now</button>
  </form>
</div>
```

## Key Fields

| Field | Required | Description |
|---|---|---|
| `x_login` | Yes | Your API Login ID — from Merchant Interface → Account → API Credentials |
| `x_show_form` | Yes | Must be `PAYMENT_FORM` |
| `x_amount` | Yes | Fixed amount (e.g., `25.00`) |
| `x_description` | No | Item description shown on the payment form |
| `x_receipt_link_url` | No | HTTPS URL to redirect after successful payment |
| `x_email_customer` | No | Set to `TRUE` to email the customer a receipt |
