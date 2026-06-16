# Accept Hosted – Overview

Accept Hosted is a mobile-optimized payment form hosted by Authorize.net that allows merchants to accept payments while maintaining **SAQ-A PCI compliance** :contentReference[oaicite:1]{index=1}.

## When to Use Accept Hosted
Use Accept Hosted if you want:
- Fastest path to production
- Minimal PCI scope
- A hosted, secure checkout experience
- Support for cards, eCheck, and stored profiles

## When NOT to Use It
- If you require full control over every UI element
- If you need a fully headless checkout experience

## High-Level Flow
1. Merchant server requests a **form token**
2. Customer is redirected or embedded into the hosted payment form
3. Customer completes payment
4. Transaction is processed by Authorize.net
5. Customer is returned to merchant site or handled via iframe messaging

## PCI Posture
- Card and bank data never touch the merchant server
- Merchant remains SAQ-A eligible when implemented correctly
