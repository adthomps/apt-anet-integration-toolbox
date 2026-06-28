# AcceptUI – FAQ

Answers to common AcceptUI questions covering version differences (v1/v2/UIv2/UIv3), popup blocking, mobile support, eCheck availability, and nonce reuse.


## Is AcceptUI different from Accept.js?
AcceptUI is the **hosted payment information form** workflow of Accept.js. 

## How long is the nonce valid?
The nonce (`opaqueData.dataValue`) is valid for about **15 minutes**. 

## Can I accept eCheck with AcceptUI?
Yes, configure `data-paymentOptions` to show bank account fields. 
