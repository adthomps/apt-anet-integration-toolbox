# DPM Security Guide

Best practices for securing your Authorize.Net DPM integration.

## PCI Scope
- DPM minimizes PCI scope by posting payment data directly to Authorize.Net
- Never store cardholder data on your server

## Fingerprint Security
- Use strong cryptographic algorithms (SHA-512 recommended)
- Protect your Transaction Key and API Login ID

## HTTPS Everywhere
- Ensure all payment and relay response pages use HTTPS

## Additional Tips
- Validate all incoming data
- Monitor for suspicious activity

---
