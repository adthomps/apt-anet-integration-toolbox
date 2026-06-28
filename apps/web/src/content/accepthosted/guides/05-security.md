# Accept Hosted – Security Considerations

Security requirements for Accept Hosted: SAQ A scope, iFrameCommunicator HTTPS and same-domain requirements, token handling rules, and webhook verification.


## Non-Negotiables
- Never attempt to intercept card or bank data
- Always use HTTPS
- Keep API credentials server-side only

## Iframe-Specific Requirements
- iframe communicator must be hosted on the same domain
- communicator URL must use HTTPS

## Recommended Enhancements
- Enable Webhooks for transaction status
- Log transactionId and responseCode
- Do not rely solely on browser redirects
