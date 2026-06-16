
# API Example – AcceptUI: Common Accept.js Error Codes

This reference lists common error codes returned in the `messages` block of the AcceptUI `responseHandler`. Use this to quickly diagnose and resolve issues during AcceptUI or Accept.js integration.

## When to use
- When handling errors in the AcceptUI or Accept.js response handler
- When troubleshooting failed tokenization or payment attempts
- When building robust error handling and user feedback in your payment UI

## Common mistakes
- Not checking the `messages` block for error codes and details
- Displaying raw error codes to end users instead of user-friendly messages
- Failing to handle HTTPS or CDN requirements in local/test environments
- Using incorrect or mismatched API credentials (apiLoginID, clientKey)

## See also
- [AcceptUI integration guide](../guides/overview.md)
- [Authorize.net Accept.js documentation](https://developer.authorize.net/api/reference/features/acceptjs.html)
- [Button + Form example](./02-button-and-form.html.md)

## What this does
Explains the meaning and recommended fix for each common Accept.js error code. Helps developers quickly resolve integration issues and improve user experience.

## Tips
- Always log the full error response for debugging (but avoid exposing sensitive info to users)
- Map error codes to user-friendly messages in your UI
- Test in both sandbox and production environments to catch environment-specific issues

## Endpoint
N/A – These codes are returned in the AcceptUI/Accept.js client-side response handler, not from a direct API endpoint.

## Minimal Example
```json
{
	"messages": [
		{
			"code": "E_WC_02",
			"text": "HTTPS required"
		}
	]
}
```

## Optional/Advanced Request Additions
- N/A (error codes are returned by AcceptUI/Accept.js, not by request)

## Response (example)

| Code      | Meaning                           | Fix                                              |
|-----------|-----------------------------------|---------------------------------------------------|
| I_WC_01   | Successful                        | Proceed to submit opaqueData to server            |
| E_WC_01   | Library must be loaded from CDN   | Use `jstest/js.authorize.net` script tag          |
| E_WC_02   | HTTPS required                    | Serve your page over HTTPS                        |
| E_WC_03   | Script not loaded correctly       | Ensure correct CDN + no stale proxy cache         |
| E_WC_04   | Missing mandatory fields          | Ensure required attributes/fields are provided    |
| E_WC_10   | Invalid apiLoginID                | Use correct API Login ID for the environment      |
| E_WC_18   | Client Key required               | Provide Public Client Key                         |
| E_WC_19   | General processing error          | Often env mismatch; verify sandbox vs prod        |
| E_WC_21   | Invalid authentication values     | Verify apiLoginID + clientKey pairing             |
