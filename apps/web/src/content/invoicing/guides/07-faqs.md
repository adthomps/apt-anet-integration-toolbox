# Invoicing FAQs

## General

**Is there an API to create invoices programmatically?**
No. Invoices are created through the Merchant Interface only. If you need to trigger invoices from your application, consider sending a `createTransactionRequest` (charges the customer directly) or creating a custom email with a link to a hosted payment form.

**Can customers pay with a bank account (ACH/eCheck)?**
Yes. The hosted payment page supports both card and bank account payments, subject to your account's ACH processing being enabled.

**Can I customize the invoice email or payment page?**
The payment page and email templates have limited customization in **Merchant Interface → Settings → Email Receipt** and **Invoice Settings**. Full white-label customization isn't available — use Accept Hosted with your own checkout for that.

**Can I send an invoice without using email?**
Invoicing is email-based. You can copy the payment link from the invoice detail page and share it another way (SMS, chat, etc.), but there's no built-in non-email delivery option.

**Can I void a paid invoice?**
Once an invoice is paid, you can void it — but this doesn't automatically refund the customer. Refund the transaction separately through the Merchant Interface under **Search & Reports** or via the `createTransactionRequest` refund API, then void the invoice.

## Recurring Invoices

**What's the difference between recurring invoices and ARB subscriptions?**
Recurring invoices send an email each cycle — the customer must click **Pay Now** each time. ARB subscriptions charge a saved payment profile automatically each cycle without customer action. Use ARB when you need hands-off recurring charging.

**Can I change the amount on an active recurring invoice?**
No — you'd need to cancel the recurring invoice and create a new one with the updated amount.

## Technical

**How do I know when an invoice is paid without checking the dashboard manually?**
Subscribe to the `net.authorize.payment.authcapture.created` webhook. When an invoice is paid, your server receives a POST with the `transId`. Then call `getTransactionDetailsRequest` to get the full payment details.

**Can I attach the invoice to an order in my system?**
The Merchant Interface doesn't support custom metadata on invoices. Workaround: use the invoice number field to store your internal order ID, then match by invoice number when querying the Reporting API.

**Do invoice payments appear in the settled batch reports?**
Yes. Invoice payments are standard Authorize.net transactions and appear in `getSettledBatchListRequest` results alongside all other transactions.
