# DPM Relay Response Handler

This example shows how to handle the relay response from Authorize.net DPM using Node.js/Express. The relay response allows you to display a custom receipt or confirmation page after payment.

## How It Works
- Authorize.net posts the transaction result to your relay response URL.
- Parse the transaction details and display a custom receipt.

## Example (Node.js/Express)
```js
const express = require('express');
const app = express();

app.post('/relay-response', (req, res) => {
  // Parse transaction result from Authorize.net
  const transactionId = req.body.x_trans_id;
  const responseCode = req.body.x_response_code;
  // Custom receipt logic
  res.send(`<html><body>Transaction ID: ${transactionId}<br>Status: ${responseCode}</body></html>`);
});

app.listen(3000, () => console.log('Relay response handler running on port 3000'));
```
