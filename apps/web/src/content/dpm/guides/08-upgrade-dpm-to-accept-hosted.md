# Upgrade DPM to Accept Hosted

A high-level guide for migrating from Authorize.net DPM to Accept Hosted.

## Why Upgrade?
- Enhanced security and PCI compliance
- Modern hosted payment experience
- Webhook-based fulfillment

## Migration Steps
1. Review current DPM implementation and customizations
2. Map DPM features to Accept Hosted equivalents
3. Implement getHostedPaymentPageRequest for token-based redirect
4. Configure webhooks for fulfillment
5. Remove fingerprint and relay response logic
6. Test end-to-end payment flow

## Key Differences
- Payment token replaces fingerprint
- Webhooks replace relay response
- Hosted payment page managed by Authorize.net

---
