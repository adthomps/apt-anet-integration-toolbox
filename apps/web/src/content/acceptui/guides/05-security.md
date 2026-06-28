# AcceptUI – Security

Security and PCI compliance for AcceptUI: SAQ A scope, Public Client Key handling, Content Security Policy headers required for the hosted iframe, and what not to log.


## What AcceptUI protects you from
- Your site does not receive card number/exp/cvv fields (hosted form collects them) 

## What you must still do
- Keep API Login ID + Transaction Key on the server only
- Public Client Key can be safely embedded client-side (it cannot initiate transactions) 
- Use HTTPS everywhere 
- Ensure your server validates amounts/order IDs and uses the nonce only once

## Logging/telemetry guardrails
- Log: messages.resultCode, message.code/text, transactionId (from createTransactionResponse)
- Never log: opaqueData.dataValue, even though it’s tokenized (treat it as sensitive for replay window)
