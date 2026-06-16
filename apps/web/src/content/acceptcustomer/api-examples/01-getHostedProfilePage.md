# API Example – getHostedProfilePageRequest (JSON)

Generate a hosted profile management token for Accept Customer. This API is used to launch the Accept Customer hosted UI for a given `customerProfileId`.

## When to use
- Customer self-service profile management (add/edit payment or shipping info)
- Admin or support flows to allow secure customer profile updates
- Any time you need to launch the Accept Customer hosted UI for a given `customerProfileId`

## Common mistakes
- Omitting `customerProfileId` (required for all hosted profile flows)
- Using the wrong `hostedProfileSettings` for the intended UI (e.g., not setting communicator URL for iframe/lightbox)
- Not distinguishing between sandbox and production endpoints/behavior
- Forgetting to set `hostedProfileReturnUrl` for proper post-completion redirect

## See also
- [Accept Customer integration guide](../guides/overview.md)
- [Troubleshooting prompt](../ai-prompts/accept-customer-troubleshooter.md)
- [iFrameCommunicator.html reference](../../../public/iFrameCommunicator.html)
- [Hosted form actions and POST fields](./hosted-form-actions.md)

## What this does
Retrieves a hosted profile management token. You must include `customerProfileId` in the request.

## Tips
- Tokens are single-use: always request a new token for each hosted session.
- Log both the request and response for easier troubleshooting.
- Handle error responses gracefully and surface clear messages to users.

## Endpoint
POST https://apitest.authorize.net/xml/v1/request.api

## Minimal Request
```json
{
  "getHostedProfilePageRequest": {
    "merchantAuthentication": {
      "name": "{{API_LOGIN_ID}}",
      "transactionKey": "{{TRANSACTION_KEY}}"
    },
    "customerProfileId": "{{CUSTOMER_PROFILE_ID}}",
    "hostedProfileSettings": {
      "setting": [
        {
          "settingName": "hostedProfileReturnUrl",
          "settingValue": "https://example.com/profile/return"
        },
        {
          "settingName": "hostedProfileReturnUrlText",
          "settingValue": "Continue"
        },
        {
          "settingName": "hostedProfilePageBorderVisible",
          "settingValue": "true"
        }
      ]
    }
  }
}
```

## Optional/Advanced Request Additions
For iframe/lightbox, set borderVisible to false and provide a communicator URL:

```json
{
  "settingName": "hostedProfilePageBorderVisible",
  "settingValue": "false"
}
```

```json
{
  "settingName": "hostedProfileIFrameCommunicatorUrl",
  "settingValue": "https://example.com/iFrameCommunicator.html"
}
```

## Response (example)
```json
{
  "token": "<HOSTED_PROFILE_TOKEN>",
  "messages": { "resultCode": "Ok" }
}
```
