# AcceptUI – Common Mistakes and Error Handling

## 1) Using the wrong script URL
- Sandbox: `https://jstest.authorize.net/v3/AcceptUI.js`
- Prod: `https://js.authorize.net/v3/AcceptUI.js` fileciteturn2file0

## 2) Loading AcceptUI.js before the button exists
AcceptUI must load after the AcceptUI button is defined in the DOM. fileciteturn2file0

## 3) Not serving your page over HTTPS
Accept.js requires HTTPS. fileciteturn2file0

## 4) Missing required fields / bad auth data
Common Accept.js/AcceptUI error codes include: fileciteturn2file0
- E_WC_01 (library not loaded from CDN)
- E_WC_02 (HTTPS required)
- E_WC_04 (missing mandatory fields)
- E_WC_18 (clientKey required)
- E_WC_21 (invalid authentication values)

## 5) Forgetting server-side transaction creation
AcceptUI only returns a nonce. You still must call createTransactionRequest (or ARB/CIM flows) using opaqueData. fileciteturn2file0
