# Simple Checkout FAQs

## General

**Can I change the amount dynamically per customer?**
No. The amount is fixed when you create the button in the Merchant Interface. If you need dynamic amounts (per-cart, per-user), use Accept Hosted instead.

**Can I add a quantity field?**
Yes — enable "Customer quantity selection" in button configuration. The amount is multiplied by the quantity the customer enters.

**Can I have multiple items in one transaction?**
No. One button = one item/amount. For multi-item carts, use Accept Hosted or the XML/JSON API.

**Can I pass custom order data (order ID, customer ID) to the transaction?**
No. You cannot inject custom fields at runtime. If you need to correlate transactions to your orders, use the Reporting API to query by amount and approximate time, or migrate to Accept Hosted which lets you pass custom fields in the token request.

**What happens if the customer closes the payment form?**
Nothing is recorded on Authorize.net's side. No charge is made. The customer can click the button again to start a new session.

## Recurring Billing

**How do I cancel a Simple Checkout subscription?**
Log in to the Merchant Interface and go to **Recurring Billing** to find and cancel the subscription. You can also use the ARB XML/JSON API to cancel programmatically.

**Can I change the billing amount after a subscription is created?**
Not through Simple Checkout — you'd need to cancel the old subscription and create a new one. The ARB API supports updating subscriptions directly.

## Technical

**Is the API Login ID in the snippet a security risk?**
No. The API Login ID alone cannot initiate a transaction. It's similar to a username — it identifies the account but cannot authorize charges without the Transaction Key. Do not add your Transaction Key or Signature Key to the form.

**Can I use Simple Checkout on a WordPress / Wix / Squarespace site?**
Yes. Copy the HTML snippet and paste it into an HTML block or custom code widget. The form works anywhere you can embed raw HTML.

**Do I need to register my redirect URL somewhere?**
Some account configurations require the `x_receipt_link_url` to be pre-approved. If redirects aren't working, check the button settings in the Merchant Interface or contact support.

**Why doesn't the sandbox show a payment form preview in the dashboard?**
The Merchant Interface doesn't preview the payment form. To test, paste the snippet on a real page and click through.
