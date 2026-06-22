# Create Simple Checkout Button

This example shows how to create a Simple Checkout payment button using the Authorize.net Merchant Interface.

## Steps
1. Log in to the Authorize.net Merchant Interface.
2. Navigate to Simple Checkout > Create New Item.
3. Enter item details (name, price, quantity, etc.).
4. Configure optional recurring billing or donation settings.
5. Save and copy the generated HTML code.
6. Paste the code into your website where you want the button to appear.

## Example HTML
```html
<!-- Simple Checkout Button Example -->
<form action="https://simplecheckout.authorize.net/payment/CatalogPayment.aspx" method="post">
  <input type="hidden" name="CatalogPaymentID" value="YOUR_BUTTON_ID" />
  <input type="submit" value="Buy Now" />
</form>
```

---
