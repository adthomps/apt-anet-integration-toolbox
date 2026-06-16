# API Example – Hosted Form Actions and POST Fields

Standard POST form actions for launching the Accept Customer hosted UI via token (from `getHostedProfilePageRequest`). Required for full hosted flows (not AcceptUI/Accept.js).

## When to use
- Launching the Accept Customer hosted UI for profile management, add/edit payment, or shipping info.
- Any flow that requires secure, PCI-compliant customer profile management via hosted forms.

## Common mistakes
- Using the wrong action URL for the intended flow (e.g., posting to `/manage` when you want to edit a payment profile)
- Omitting required hidden fields (`paymentProfileId`, `shippingAddressId`) for edit flows
- Using sandbox URLs in production or vice versa
- Not updating the token after each profile change (tokens are single-use)

## See also
- [getHostedProfilePageRequest API example](./getHostedProfilePageRequest.json.md)
- [Troubleshooting prompt](../ai-prompts/accept-customer-troubleshooter.md)
- [Accept Customer integration guide](../guides/overview.md)

## What this does
Describes the required POST actions and fields for launching the Accept Customer hosted UI in various modes (manage, add, edit payment/shipping).

## Tips
- Always use the correct action URL for the intended flow (see below).
- Tokens are single-use: always request a new token after each profile change.
- Log only non-sensitive data; never log tokens or profile IDs.
- Test all flows in the Authorize.net sandbox before deploying to production.

## Endpoint
Production URLs:
- Manage Profiles: https://accept.authorize.net/customer/manage
- Add Payment Profile: https://accept.authorize.net/customer/addPayment
- Add Shipping Profile: https://accept.authorize.net/customer/addShipping
- Edit Payment Profile: https://accept.authorize.net/customer/editPayment
- Edit Shipping Profile: https://accept.authorize.net/customer/editShipping

Sandbox URLs:
- https://test.authorize.net/customer/manage (and the corresponding /addPayment, /editPayment, etc.)

## Minimal Request (Manage)
```html
<form method="post" action="https://test.authorize.net/customer/manage">
  <input type="hidden" name="token" value="HOSTED_PROFILE_TOKEN"/>
  <button type="submit">Manage my payment and shipping information</button>
</form>
```

## Optional/Advanced Request Additions

### Edit Payment (requires paymentProfileId)
```html
<form method="post" action="https://test.authorize.net/customer/editPayment">
  <input type="hidden" name="token" value="HOSTED_PROFILE_TOKEN"/>
  <input type="hidden" name="paymentProfileId" value="PROFILE_ID_TO_EDIT"/>
  <button type="submit">Edit payment method</button>
</form>
```

### Edit Shipping (requires shippingAddressId)
```html
<form method="post" action="https://test.authorize.net/customer/editShipping">
  <input type="hidden" name="token" value="HOSTED_PROFILE_TOKEN"/>
  <input type="hidden" name="shippingAddressId" value="ADDRESS_ID_TO_EDIT"/>
  <button type="submit">Edit shipping address</button>
</form>
```
