# AcceptUI – Implementation Details

## Required components
### A) AcceptUI script (hosted by Authorize.net)
Sandbox: `https://jstest.authorize.net/v3/AcceptUI.js`  
Production: `https://js.authorize.net/v3/AcceptUI.js` fileciteturn2file0

### B) Button with required data attributes
Minimum required attributes: fileciteturn2file0
- `class="AcceptUI"`
- `data-apiLoginID`
- `data-clientKey`
- `data-responseHandler`

Common optional attributes:
- `data-billingAddressOptions` (show/required for name + postal code) fileciteturn2file0
- `data-paymentOptions` (showCreditCard/showBankAccount) fileciteturn2file0
- `data-acceptUIFormBtnTxt`
- `data-acceptUIFormHeaderTxt` fileciteturn2file0

## Response handling
Your handler receives:
- `opaqueData.dataDescriptor`
- `opaqueData.dataValue` (nonce valid ~15 minutes) fileciteturn2file0

Hosted-form-only extras may also be present:
- `encryptedCardData` (masked number, exp, bin)
- `customerInformation` (name/postal if collected) fileciteturn2file0

## AVS ZIP precedence gotcha
If you collect ZIP in AcceptUI, the nonce includes it; if you also pass billing address ZIP in `createTransactionRequest`, the ZIP in the API call **takes precedence** for AVS. fileciteturn2file0

## Bank account (eCheck) option
AcceptUI can be configured to show bank account fields using `data-paymentOptions` (showBankAccount). fileciteturn2file0
