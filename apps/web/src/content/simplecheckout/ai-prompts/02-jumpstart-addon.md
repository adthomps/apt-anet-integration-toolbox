# Simple Checkout Jumpstart Add-On Prompts

Copy-paste these prompts to extend a base Simple Checkout button.

---

## Style the Button to Match Your Brand

```
I have a working Simple Checkout button but it uses Authorize.net's default image. Replace it with a styled HTML button that matches my brand.

Current snippet:
[paste your form snippet]

My brand:
- Primary color: [hex code, e.g. #2563eb]
- Font: [e.g. Inter, system-ui]
- Button text: [e.g. "Buy Now", "Pay $25", "Register"]
- Border radius preference: [sharp / slightly rounded / pill]

Requirements:
1. Replace <input type="image"> with a <button type="submit">
2. Apply inline CSS (no external stylesheet dependency)
3. Add a hover state with slightly darker background
4. Disable the button on click to prevent double-submission (the form will submit naturally)
5. Keep all hidden fields identical to the original snippet
```

---

## Add a Confirmation Step

```
Before the customer is sent to the Authorize.net payment form, show them a confirmation modal or page.

Current button: [paste snippet]

Implement:
1. A confirmation dialog when the button is clicked: "You're about to pay $[amount] for [item]. Continue?"
2. "Confirm" submits the form to Authorize.net
3. "Cancel" closes the dialog
4. Pure JavaScript (no external dependencies)

Also add a spinner on the "Confirm" button after click to indicate loading.
```

---

## Track Button Clicks with Analytics

```
I want to track when users click my Simple Checkout button in Google Analytics / Plausible / Fathom.

Current snippet:
[paste your form snippet]

Add event tracking that:
1. Fires a custom event on button click: { event: 'payment_initiated', item: '[description]', amount: [amount] }
2. Works for GA4 (gtag.js), Plausible (plausible()), or Fathom (fathom.trackEvent())
3. Does not block or delay the form submission
4. Handles cases where the analytics library hasn't loaded yet

Analytics platform I'm using: [GA4 / Plausible / Fathom / other]
```

---

## Build a Thank-You Page

```
Build a thank-you page for after Simple Checkout payment.

The customer is redirected to this URL after a successful payment: https://mysite.com/thank-you

Requirements:
1. Display a generic confirmation message (Simple Checkout doesn't pass transaction data in the redirect URL)
2. Show the item name and amount the customer paid (hardcoded, since this page is specific to one button)
3. Provide a "Print this page" button
4. Optionally prompt the customer to create an account or subscribe to the newsletter
5. Avoid checking for any query parameters (Simple Checkout sends none)

Framework: [plain HTML / React / Next.js / WordPress / other]
```

---

## Verify Payment via Reporting API

```
I'm using Simple Checkout and need to programmatically confirm that a specific customer paid — to fulfill their order.

Problem: Simple Checkout doesn't POST any data to my server after payment. I only get an email.

Solution: Poll the Authorize.net Transaction Reporting API to find the transaction.

Build a script that:
1. Calls getTransactionListRequest filtered by the last 24 hours
2. Matches transactions by amount ($[amount]) and approximate time (±30 minutes of when customer was redirected to my thank-you page)
3. Returns the transaction ID and auth code for matching transactions
4. Logs a warning if multiple matches are found (same amount charged twice in the window)

Language: [PHP / Node.js / Python]
Credentials: API Login ID and Transaction Key (from Merchant Interface → Account → API Credentials & Keys)
```
