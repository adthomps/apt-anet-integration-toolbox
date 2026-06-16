# AcceptUI – Quickstart

## 1) Get your Public Client Key
You need **API Login ID + Public Client Key** for AcceptUI. fileciteturn2file0

Ways to obtain Public Client Key:
- Merchant Interface: Account > Settings > Security Settings > General Security Settings > Manage Public Client Key fileciteturn2file0
- API: `getMerchantDetailsRequest` returns `publicClientKey` fileciteturn2file0

## 2) Load the correct AcceptUI library
Sandbox:
```html
<script src="https://jstest.authorize.net/v3/AcceptUI.js" charset="utf-8"></script>
```
Production:
```html
<script src="https://js.authorize.net/v3/AcceptUI.js" charset="utf-8"></script>
``` fileciteturn2file0

IMPORTANT: Load the library **after** your button exists in the DOM. fileciteturn2file0

## 3) Add the AcceptUI button
Create a form that has hidden fields for `dataDescriptor` and `dataValue`, and a button with `class="AcceptUI"` and required data attributes. fileciteturn2file0

## 4) Implement responseHandler
If successful, copy `opaqueData` into hidden fields and submit the form to your server. fileciteturn2file0

## 5) Server processes createTransactionRequest
Your server calls `createTransactionRequest` using `opaqueData` as the payment object (never raw card data). fileciteturn2file0
