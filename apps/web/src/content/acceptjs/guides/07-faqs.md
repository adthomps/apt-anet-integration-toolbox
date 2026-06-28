# Accept.js – FAQ

Answers to common Accept.js questions covering nonce TTL, eCheck support, browser compatibility, duplicate-nonce prevention, and sandbox vs production differences.


## Does Accept.js support both cards and eCheck?
Yes. Accept.js can tokenize cardData or bankData and return opaqueData.

## How long is the opaqueData nonce valid?
It’s intended to be used quickly and is commonly treated as valid for ~15 minutes.

## Is AcceptUI the same as Accept.js?
AcceptUI is a hosted payment info form workflow built on Accept.js. Accept.js custom-field integrations use dispatchData.
