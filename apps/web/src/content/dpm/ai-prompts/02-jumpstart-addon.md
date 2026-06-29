# DPM Jumpstart Add-On Prompts

Copy-paste these prompts into any AI assistant to extend a base DPM implementation.

---

## Add AVS Validation Feedback

```
My DPM relay handler receives AVS codes in x_avs_code. Add logic to:

1. Map each AVS code to a customer-facing message:
   - A = Address matches, ZIP doesn't — show "Address matches but ZIP doesn't. Please verify your ZIP."
   - B = Address not provided — no message needed
   - E = Not eligible — treat as a generic decline
   - N = Neither matches — show "Billing address and ZIP don't match your card. Please check both."
   - P = Not applicable — no message
   - R = Unavailable — proceed (retry up to 1 time)
   - S = Not supported — proceed
   - U = Unavailable — proceed
   - W = ZIP matches, address doesn't — show "ZIP matches but address doesn't. Please verify your street address."
   - X / Y / Z = Full or partial match — no message (approved)

2. Log the AVS code to the transaction record
3. Return the message to the customer's redirect URL as a query param: ?avs_msg=...
4. Show the message on the receipt/error page

Language: [PHP / Node.js / Python]
```

---

## Add Order Metadata

```
My DPM form currently only sends amount. Add order metadata to improve reporting.

Add these fields to the form (server-side generated):
- x_invoice_num   — unique order ID (alphanumeric, max 20 chars)
- x_description   — order summary (e.g. "Order #1042: 2x Widget")
- x_po_num        — purchase order number (optional)
- x_cust_id       — your internal customer ID (optional, not shown in gateway reports)
- x_email         — customer email (enables Authorize.net's customer receipt email)
- x_email_customer — set to TRUE to trigger the customer receipt

Show me how to include these in:
1. The fingerprint generation (x_amount is the only amount-related fingerprint field — invoice_num is not included)
2. The form hidden fields
3. The relay log record

Language: [PHP / Node.js / Python]
```

---

## Add Shipping Address

```
Add shipping address fields to my DPM form. I need:

Required fields (x_ship_to_*):
- x_ship_to_first_name
- x_ship_to_last_name
- x_ship_to_company (optional)
- x_ship_to_address
- x_ship_to_city
- x_ship_to_state
- x_ship_to_zip
- x_ship_to_country

Also:
1. Add a "Same as billing" checkbox that copies billing fields to shipping via JavaScript
2. These fields are NOT part of the fingerprint
3. They appear in x_SHA2_Hash validation — include them in the signature validation field list
4. Show them in my relay log

Current relay language: [PHP / Node.js / Python]
```

---

## Improve Receipt Page

```
Build a receipt page for my DPM integration.

After a successful transaction, Authorize.net redirects to:
/receipt?txn=60123456789&auth=ABC123

Build a page that:
1. Reads txn (x_trans_id) and auth (x_auth_code) from the query string
2. Looks up the full transaction from my database using trans_id
3. Shows a confirmation summary: amount, masked card (x_account_number), auth code, date
4. Shows a "pending" banner if the pending=1 param is set (held-for-review transactions)
5. Sends a confirmation email using [Nodemailer / PHPMailer / SendGrid]
6. Prevents replay attacks by verifying the trans_id is in the database with status=completed
7. Includes a print-friendly CSS class

Framework: [Express/EJS / Laravel Blade / Django templates / Next.js]
```

---

## Idempotent Relay Handler

```
Make my relay handler idempotent to prevent double-processing if Authorize.net retries the POST.

Requirements:
1. Check if x_trans_id already exists in the database before processing
2. If it exists, skip the insert and just redirect the customer to the same URL as before
3. If it doesn't exist, insert and redirect as normal
4. Use a database unique constraint on trans_id
5. Handle the race condition where two POSTs arrive within milliseconds of each other (use INSERT ... ON CONFLICT or try/catch on duplicate key)

Current stack: [PHP/MySQL / Node.js/PostgreSQL / Python/SQLite]
```
