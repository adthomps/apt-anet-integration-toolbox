# SIM Integration Troubleshooting & Best Practices

This guide summarizes key lessons, troubleshooting steps, and best practices for working with Authorize.net SIM integrations, based on extensive hands-on testing and debugging.

## 1. Use the Legacy Scripts for Hashing
- Always use the original Authorize.net legacy scripts (`md5.modern.js`, `sha.modern.js`, `slinklib.js`) for fingerprint/hash generation.
- Load these scripts as `<script>` tags in your HTML (or `public/index.html` for React/Vite apps).
- Use the global `HMAC` function from these scripts for hash generation. Do not attempt to reimplement or polyfill the hash logic.

## 2. Field Order and Values Must Match Exactly
- The order and names of fields in the POST payload must match the legacy implementation.
- Even invisible differences (extra spaces, encoding, field order) can cause fingerprint errors (Error 13, Error 99).
- Use the legacy demo as a reference for field order and default values.

## 3. Use Real HTML Form POST
- For maximum compatibility, submit the payment form using a real HTML `<form method="post">` (not AJAX/fetch).
- If using React, create the form in the DOM and submit natively, or use an iframe or new tab to host the legacy HTML.

## 4. Debugging Tips
- Add console logging or file download of the full POST payload, hash input, and hash value for both legacy and new implementations.
- Compare payloads byte-for-byte to identify mismatches.
- Use Postman to test the endpoint, but note that only the legacy HTML or iframe version may work reliably.

## 5. Credentials and Environment
- Double-check API Login ID and Transaction Key for invisible characters or copy-paste errors.
- Use sandbox credentials for testing. Production credentials will not work in the sandbox.

## 6. Recommended Approach
- For new integrations, use the legacy HTML or iframe approach for SIM, as this is the only method proven to work reliably.
- Avoid rewriting the hash logic or using modern crypto libraries for SIM.
- For React apps, provide a button or link to open the legacy demo in a new tab or iframe.

## 7. Error Reference
- **Error 13**: Hash or credential mismatch. Check Transaction Key, Login ID, and hash input.
- **Error 99**: Field order, encoding, or hash logic mismatch. Compare payloads and use legacy scripts.
