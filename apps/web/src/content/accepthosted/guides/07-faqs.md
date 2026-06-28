# Accept Hosted – FAQ

Answers to common Accept Hosted questions covering iFrame vs redirect tradeoffs, token expiry, required field alignment, cancelUrl limitations, and production go-live steps.


## Why did my transaction fail when fields weren’t shown?
Because the field was marked as required in the Merchant Interface.

## Why do iframe integrations feel complex?
Cross-domain browser security requires an iframe communicator.

## Should I use Webhooks?
Yes. Webhooks provide authoritative transaction results even if the customer closes the browser.
