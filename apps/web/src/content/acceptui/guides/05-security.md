# AcceptUI – Security

## What AcceptUI protects you from
- Your site does not receive card number/exp/cvv fields (hosted form collects them) fileciteturn2file0

## What you must still do
- Keep API Login ID + Transaction Key on the server only
- Public Client Key can be safely embedded client-side (it cannot initiate transactions) fileciteturn2file0
- Use HTTPS everywhere fileciteturn2file0
- Ensure your server validates amounts/order IDs and uses the nonce only once

## Logging/telemetry guardrails
- Log: messages.resultCode, message.code/text, transactionId (from createTransactionResponse)
- Never log: opaqueData.dataValue, even though it’s tokenized (treat it as sensitive for replay window)
