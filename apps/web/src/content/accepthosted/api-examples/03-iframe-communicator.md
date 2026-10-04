
# API Example – Accept Hosted: Iframe/Lightbox Communicator

This example demonstrates how to implement the iframe communicator required for Accept Hosted iframe or lightbox integrations. It enables secure cross-domain messaging between the hosted Accept Hosted UI and your parent application.

## When to use
- When embedding Accept Hosted in an iframe or lightbox (not needed for full-page/redirect flows)
- When you need to receive events (transaction response, communication) from the hosted payment page

## Common mistakes
- Not passing the communicator URL in the token request (`hostedPaymentIFrameCommunicatorUrl`)
- Hosting the communicator on a different domain or without HTTPS (must match parent page domain and use HTTPS)
- Not handling all expected postMessage events (transaction response, communication)
- Not setting `showReceipt` to false when you want to receive a transaction response in the parent

## See also
- [getHostedPaymentPageRequest API example](./getHostedPaymentPageRequest.json.md)
- [form POST redirect example](./form-post-redirect.html.md)
- Accept Hosted [integration guide](../guides/overview.md)

## What this does
Browsers block cross-domain JavaScript communication between an iframe and its parent page. The iframe communicator is a simple HTML page you host on your domain to relay messages from the Accept Hosted iframe to your parent application using JavaScript postMessage.

## Message format and the receiving function
- The hosted form sends plain query-string text, not JSON: `action=resizeWindow&width=698&height=697`, `action=cancel`, `action=successfulSave` (Accept Customer), and `action=transactResponse&response={...JSON...}`.
- The global object the communicator calls (`AuthorizeNetPopup` in the example below, `AuthorizeNetIFrame` in the quickstart) is defined by your own page. Use either name, as long as your page and your communicator agree.
- This toolbox uses a different relay: its `/iFrameCommunicator.html` forwards each message to the top window with `postMessage` (same origin only). The page checks the origin and that the sender is nested in its own payment iframe, parses the text, and then confirms any `transactResponse` server-side before showing a result.
- A `transactResponse` in the browser is a claim, not proof of payment. Verify the transaction on your server (or via webhooks) before fulfilling the order.

## Tips
- Always use HTTPS for the communicator URL.
- Host the communicator on the same domain as your parent app to avoid browser security issues.
- Pass the communicator URL in the `hostedPaymentIFrameCommunicatorUrl` field of your token request.
- Set `showReceipt` to false in `hostedPaymentReturnOptions` if you want to receive a transaction response in the parent.
- Test the integration in both sandbox and production environments.

## Endpoint
N/A (This is a supporting HTML asset, not an API endpoint)

## Minimal Request
```json
{
  "getHostedPaymentPageRequest": {
    "merchantAuthentication": {
      "name": "{{API_LOGIN_ID}}",
      "transactionKey": "{{TRANSACTION_KEY}}"
    },
    "hostedPaymentSettings": {
      "setting": [
        {
          "settingName": "hostedPaymentIFrameCommunicatorUrl",
          "settingValue": "{\"url\": \"https://mysite.com/IFrameCommunicator.html\"}"
        }
      ]
    }
  }
}
```

## Optional/Advanced Request Additions
- Add additional settings to `hostedPaymentSettings` as needed (see [getHostedPaymentPageRequest API example](./getHostedPaymentPageRequest.json.md))
- Customize the communicator page to add logging or security checks if required
- Set `showReceipt` to false in `hostedPaymentReturnOptions` to receive a transaction response in the parent

## Response (example)
N/A (The communicator is an HTML asset; the API response is the form token, see [getHostedPaymentPageRequest API example](./getHostedPaymentPageRequest.json.md))

---

### Example: IFrameCommunicator.html
```html
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Strict//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-strict.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
  <head>
    <title>Iframe Communicator</title>
    <script type="text/javascript">
      //<![CDATA[
      function callParentFunction(str) {
        if (
          str && str.length > 0 &&
          window.parent &&
          window.parent.parent &&
          window.parent.parent.AuthorizeNetPopup &&
          window.parent.parent.AuthorizeNetPopup.onReceiveCommunication
        ) {
          // Errors indicate a mismatch in domain between the page containing the iframe and this page.
          window.parent.parent.AuthorizeNetPopup.onReceiveCommunication(str);
        }
      }

      function receiveMessage(event) {
        if (event && event.data) {
          callParentFunction(event.data);
        }
      }

      if (window.addEventListener) {
        window.addEventListener("message", receiveMessage, false);
      } else if (window.attachEvent) {
        window.attachEvent("onmessage", receiveMessage);
      }

      if (window.location.hash && window.location.hash.length > 1) {
        callParentFunction(window.location.hash.substring(1));
      }
      //]]>
    </script>
  </head>
  <body></body>
</html>
```

---

### Example: Token POST (Popup / Lightbox)
Your hidden form should target the iframe:
```html
<form method="post"
      action="https://test.authorize.net/payment/payment"
      id="formAuthorizeNetPopup"
      name="formAuthorizeNetPopup"
      target="iframeAuthorizeNet"
      style="display:none;">
  <input type="hidden" id="popupToken" name="token" value="REPLACE_WITH_FORM_TOKEN" />
</form>
```

---

### Critical config for receiving transaction response
If you host the form in an iframe, include the iframe communicator URL and set `showReceipt` to false to ensure you receive a response code via `transactResponse`.
