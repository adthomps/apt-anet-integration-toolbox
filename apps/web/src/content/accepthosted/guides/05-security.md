# Accept Hosted – Security Considerations

## Non-Negotiables
- Never attempt to intercept card or bank data
- Always use HTTPS
- Keep API credentials server-side only

## Iframe-Specific Requirements
- iframe communicator must be hosted on the same domain
- communicator URL must use HTTPS :contentReference[oaicite:7]{index=7}

## Recommended Enhancements
- Enable Webhooks for transaction status
- Log transactionId and responseCode
- Do not rely solely on browser redirects
