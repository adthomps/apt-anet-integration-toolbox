# AcceptUI – Testing

How to test AcceptUI integrations in sandbox — triggering the hosted popup, test card and eCheck values, AVS/CVV scenarios, and common sandbox-specific issues.


## Environment correctness
- Sandbox uses `jstest.authorize.net` and sandbox credentials
- Production uses `js.authorize.net` and production credentials
Mixing these causes auth failures (common). 

## Tests to run
- Successful tokenization (Ok)
- Tokenization errors (Error) and error-code display 
- Nonce usage before expiration (~15 minutes) 
- createTransactionRequest success/failure using opaqueData
- AVS ZIP precedence test (ZIP in nonce vs ZIP in API call) 
- Bank-account toggle if enabled

## Debug tip
Log **only** the AcceptUI messages codes/text and transaction IDs. Never log raw payment fields (you shouldn’t have them anyway).
