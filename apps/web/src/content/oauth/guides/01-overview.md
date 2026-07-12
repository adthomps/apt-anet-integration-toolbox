# OAuth 2.0 Overview

This section introduces the Authorize.net OAuth 2.0 flow for partner and ISV scenarios.

Use this method when your platform needs merchants to authorize your app to act on their behalf.

## Core Flow

1. Build authorization URL with your client and redirect parameters.
2. Merchant signs in and grants consent on Authorize.net.
3. Callback endpoint receives authorization code.
4. Server exchanges code for access token.
5. Store tokens securely and use them for authorized API actions.

## Demo

Use the Try Demo card for OAuth to walk through endpoint selection, callback URL setup, and request payload composition.
