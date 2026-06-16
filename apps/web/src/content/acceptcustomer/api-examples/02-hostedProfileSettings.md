
# API Example – Accept Customer: Hosted Profile Settings Reference

Reference for the `hostedProfileSettings` array used in the `getHostedProfilePageRequest` API. Explains each setting, when to use it, and common configuration patterns for full page, iframe, and lightbox flows.

## When to use
- When building a customer profile management UI using Accept Customer (full page, iframe, or lightbox)
- When you need to customize the hosted profile page’s behavior, appearance, or return flow
- When integrating add/edit/manage payment methods for customer profiles

## Common mistakes
- Using `liveMode` in development or without collecting billing address fields (causes errors)
- Omitting `hostedProfileIFrameCommunicatorUrl` for iframe/lightbox flows (breaks messaging)
- Not setting `hostedProfileReturnUrl` (user cannot return to your app)
- Setting `hostedProfilePageBorderVisible` incorrectly for the UI type
- Not matching `hostedProfilePaymentOptions` to your allowed payment types
- Forgetting HTTPS for iframe/lightbox flows

## See also
- [getHostedProfilePageRequest API example](./getHostedProfilePageRequest.json.md)
- [Troubleshooting prompt](../ai-prompts/accept-customer-troubleshooter.md)
- Accept Customer [integration guide](../guides/overview.md)

## What this does
The `hostedProfileSettings` array customizes the hosted profile page’s UI, allowed payment types, validation mode, and return/communication URLs. It controls the user experience for managing customer payment profiles via Accept Customer.

## Tips
- Always use HTTPS for iframe/lightbox flows.
- Set `hostedProfilePageBorderVisible` to `false` for iframe/lightbox, `true` for full page/redirect.
- Use `testMode` for development; switch to `liveMode` only in production with billing address fields enabled.
- Set required fields in the Merchant Interface: Account > Payment Form > Form Fields.
- Match `hostedProfilePaymentOptions` to your business needs (credit card, bank account, or both).

## Endpoint
POST https://api.authorize.net/xml/v1/request.api

## Minimal Request
```json
{
	"getHostedProfilePageRequest": {
		"merchantAuthentication": {
			"name": "YOUR_API_LOGIN_ID",
			"transactionKey": "YOUR_TRANSACTION_KEY"
		},
		"customerProfileId": "123456789",
		"hostedProfileSettings": [
			{
				"settingName": "hostedProfileReturnUrl",
				"settingValue": "https://yourapp.com/return"
			},
			{
				"settingName": "hostedProfileValidationMode",
				"settingValue": "testMode"
			}
		]
	}
}
```

## Optional/Advanced Request Additions
- `hostedProfileIFrameCommunicatorUrl`: Required for iframe/lightbox flows (e.g., `https://yourapp.com/iFrameCommunicator.html`)
- `hostedProfilePageBorderVisible`: `true` (default, for full page) or `false` (for iframe/lightbox)
- `hostedProfileReturnUrlText`: Custom text for the return button
- `hostedProfilePaymentOptions`: `showCreditCard`, `showBankAccount`, or `showAll`
- `hostedProfileBillingAddressRequired`: `true` or `false`
- `hostedProfileValidationMode`: `liveMode` (production) or `testMode` (development)

## Response (example)
```json
{
	"getHostedProfilePageResponse": {
		"refId": "123456",
		"messages": {
			"resultCode": "Ok",
			"message": [
				{
					"code": "I00001",
					"text": "Successful."
				}
			]
		},
		"token": "eyJrIjoi..."
	}
}
```
