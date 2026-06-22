# DPM Implementation Guide

Detailed instructions for implementing Authorize.net DPM in your application.

## 1. Generate Fingerprint
Use HMAC-MD5 or SHA-512 to generate a fingerprint for each transaction on your server.

## 2. Build Payment Form
Create a merchant-hosted HTML form that posts to Authorize.net DPM endpoint.

## 3. Handle Relay Response
Configure relay response URL to receive transaction results and display a custom receipt.

## 4. Fulfillment Logic
Process payment notifications and update order status as needed.

## 5. Error Handling
Implement robust error handling for failed transactions and validation issues.

---
