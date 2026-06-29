# Simple Checkout Project Assistant

Use these prompts to get AI help adding Simple Checkout to your site.

---

## Initial Setup

```
I want to add an Authorize.net Simple Checkout payment button to my website.

My setup:
- Website platform: [WordPress / plain HTML / Wix / Squarespace / React / other]
- I'm selling: [describe your item, price, and any quantity options]
- After payment, send customers to: [your thank-you page URL]
- Environment: [sandbox for testing / production]

Help me:
1. Where to find Simple Checkout in the Authorize.net Merchant Interface (Account → Settings → Payment Form → Simple Checkout)
2. What settings to configure for my use case
3. How to paste the generated HTML snippet into my page
4. How to test it with a sandbox account before going live
```

---

## Multiple Buttons

```
I need to add Simple Checkout buttons for multiple products on my page.

My products:
- [Product 1]: $[price]
- [Product 2]: $[price]
- [Product 3]: $[price]

Show me:
1. How to create a separate button configuration for each in the Merchant Interface
2. How to embed multiple payment buttons on one page without conflicts
3. How to style the buttons to match my site design (replacing the Authorize.net default image)
4. Whether I can use a single button for multiple items (spoiler: I can't — explain the limitation and the Accept Hosted alternative)
```

---

## Recurring Billing Setup

```
I want to use Simple Checkout for a recurring monthly subscription.

My plan:
- Item: [subscription name]
- Price: $[amount] per month
- Duration: [X months / until cancelled]
- Trial period: [none / X days free / X days at $Y]

Help me:
1. Configure the recurring billing settings in the Merchant Interface
2. Understand what happens after the customer pays (subscription created automatically)
3. How to view and manage subscriptions in the Merchant Interface
4. How to cancel a subscription for a customer who requests it
5. What the limitations are vs. the ARB XML/JSON API for subscription management
```

---

## Migration to Accept Hosted

```
I'm currently using Simple Checkout and need to migrate to Accept Hosted for more control.

My current setup:
- [N] Simple Checkout buttons on my site
- Current button fields: [list what you're using — amount, description, receipt URL, recurring?]
- My website stack: [HTML / WordPress / Node.js / PHP / other]

Generate a migration plan:
1. What I'm gaining (dynamic amounts, webhooks, custom fields)
2. What I'm losing (no-code setup — now requires server-side code)
3. The Accept Hosted implementation I need to build:
   - Server endpoint to call getHostedPaymentPageRequest
   - iFrame or redirect to the hosted form
   - Post-payment handling (webhook or relay response)
4. Side-by-side comparison of the Simple Checkout snippet vs. the Accept Hosted flow
5. How to run both integrations in parallel during migration
```

---

## Adding to WordPress

```
I'm on WordPress and want to add an Authorize.net Simple Checkout button.

Options I'm considering:
1. Paste the HTML snippet directly into a page using a Custom HTML block (Gutenberg)
2. Use a shortcode plugin to embed the form
3. Use the Authorize.net plugin from the WordPress plugin directory

Help me with option [1/2/3]:
- Step-by-step instructions for my chosen approach
- How to test in sandbox mode without affecting my live site
- Common pitfalls on WordPress (content security policy, caching plugins stripping the form, etc.)
- Whether my theme's button styles will apply to the payment button
```
