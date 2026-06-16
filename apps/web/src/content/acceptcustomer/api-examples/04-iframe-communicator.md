

# API Example – Accept Customer: Iframe/Lightbox Communicator

This example demonstrates how to implement the iFrameCommunicator required for Accept Customer iframe or lightbox integrations. It enables secure cross-domain messaging between the hosted Accept Customer UI and your parent application.

## When to use
- When embedding Accept Customer in an iframe or lightbox (not needed for full-page/redirect flows)
- When you need to receive events (resize, saved, cancel) from the hosted profile page

## Common mistakes
- Not passing the communicator URL in the token request (`hostedProfileIFrameCommunicatorUrl`)
- Hosting the communicator on a different domain or without HTTPS (must match parent page domain and use HTTPS)
- Not handling all expected `postMessage` events (resize, saved, cancel)
- Not updating the parent page UI after a "saved" message (e.g., not refreshing customer profiles)

## See also
- [getHostedProfilePageRequest API example](./getHostedProfilePageRequest.json.md)
- [Troubleshooting prompt](../ai-prompts/accept-customer-troubleshooter.md)
- Accept Customer [integration guide](../guides/overview.md)

## What this does
Browsers block direct cross-domain iframe communication. The iFrameCommunicator is a simple HTML page hosted on your domain that relays messages from the Accept Customer iframe to your parent application using `window.postMessage`.

## Tips
- Always use HTTPS for the communicator URL.
- Host the communicator on the same domain as your parent app to avoid browser security issues.
- Listen for and handle all expected messages: resize, saved, cancel.
- After receiving a "saved" message, refresh your customer profile data.
- Pass the communicator URL in the `hostedProfileIFrameCommunicatorUrl` field of your token request.

## Endpoint
N/A (This is a supporting HTML asset, not an API endpoint)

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
        "settingName": "hostedProfileIFrameCommunicatorUrl",
        "settingValue": "https://yourapp.com/iFrameCommunicator.html"
      }
    ]
  }
}
```

## Optional/Advanced Request Additions
- Add additional settings to `hostedProfileSettings` as needed (see [hostedProfileSettings reference](./hostedProfileSettings-reference.md))
- Customize the communicator page to add logging or security checks if required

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

---

### Example: iFrameCommunicator.html
```html
<!DOCTYPE html>
<html>
<head>
  <title>iFrameCommunicator</title>
  <script>
    function receiveMessage(event) {
      if (event && event.data) {
        // Relay the message to the parent page.
        window.parent.postMessage(event.data, "*");
      }
    }
    window.addEventListener("message", receiveMessage, false);
  </script>
</head>
<body></body>
</html>
```

### Messages to handle
- Resize recommendations (avoid scrollbars)
- Changes Saved (use this as a signal to fetch updated CIM profiles)
- Request Cancelled
