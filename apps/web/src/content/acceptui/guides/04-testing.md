# AcceptUI – Testing

## Environment correctness
- Sandbox uses `jstest.authorize.net` and sandbox credentials
- Production uses `js.authorize.net` and production credentials
Mixing these causes auth failures (common). fileciteturn2file0

## Tests to run
- Successful tokenization (Ok)
- Tokenization errors (Error) and error-code display fileciteturn2file0
- Nonce usage before expiration (~15 minutes) fileciteturn2file0
- createTransactionRequest success/failure using opaqueData
- AVS ZIP precedence test (ZIP in nonce vs ZIP in API call) fileciteturn2file0
- Bank-account toggle if enabled

## Debug tip
Log **only** the AcceptUI messages codes/text and transaction IDs. Never log raw payment fields (you shouldn’t have them anyway).
