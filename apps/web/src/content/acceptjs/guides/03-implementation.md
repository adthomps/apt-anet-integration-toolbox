# Accept.js – Implementation Details

Covers the full Accept.js integration contract: `dispatchData` call shape, `cardData` vs `bankData` objects, response handling, environment switching, and CSP requirements.


## Client credentials
- `apiLoginID` and `clientKey` are used in the browser to request tokenization.
- `transactionKey` stays server-side.

## dispatchData payload
Accept.js uses:
- `authData`: `{ apiLoginID, clientKey }`
- `cardData`: `{ cardNumber, month, year, cardCode, zip? }` (fields vary by implementation)
- `bankData`: `{ accountType, routingNumber, accountNumber, nameOnAccount, echeckType, bankName? }`

## Response handling
On success:
- `response.opaqueData.dataDescriptor`
- `response.opaqueData.dataValue` (nonce; treat as sensitive; short validity window)

On error:
- `response.messages.message[]` (code + text) for safe user messaging and logs.

## AVS ZIP precedence
If you include ZIP in Accept.js tokenization data and also send billing ZIP in createTransactionRequest, the ZIP in the server API call can take precedence in AVS outcomes. Keep one source of truth for ZIP handling.

## Bank account tokenization
If supporting eCheck, implement bankData dispatch and ensure your server transaction request uses the opaqueData returned from that flow.
