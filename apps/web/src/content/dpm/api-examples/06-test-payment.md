# Test DPM Payment Example

This example shows how to test a DPM payment using Node.js and Axios. Use sandbox credentials for testing.

## How It Works
- Send a POST request to Authorize.Net DPM endpoint with payment data.
- Log the response or handle errors as needed.

## Example (Node.js)
```js
const axios = require('axios');

async function testPayment(formData) {
  try {
    const response = await axios.post('https://secure.authorize.net/gateway/transact.dll', formData);
    console.log('Payment response:', response.data);
  } catch (error) {
    console.error('Payment error:', error);
  }
}

// Usage
const formData = {
  x_login: 'YOUR_API_LOGIN_ID',
  x_fp_hash: 'GENERATED_FINGERPRINT',
  x_amount: '10.00',
  // ...other required fields
};
testPayment(formData);
```
