# DPM Endpoints Reference

This guide lists the key endpoints used in Authorize.Net DPM integrations, with explanations for each.

## Main Endpoints

- **Payment Submission**
  - `https://secure.authorize.net/gateway/transact.dll`
  - Used for submitting payment forms directly to Authorize.Net.

- **Relay Response**
  - Your custom URL (e.g., `https://yourdomain.com/relay-response`)
  - Authorize.Net posts transaction results here for custom receipt/confirmation.

## Example Usage

```html
<form method="POST" action="https://secure.authorize.net/gateway/transact.dll">
  <!-- Payment fields here -->
</form>
```

```js
// Express relay response handler
app.post('/relay-response', (req, res) => {
  // Handle transaction result
});
```

---
