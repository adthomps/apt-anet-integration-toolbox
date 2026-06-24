# ANET API (XML/JSON) Overview

The Authorize.net API is the primary server-side API surface for payment actions, profile-backed payments, hosted form token generation, transaction details, voids, refunds, and related merchant operations.

## When To Use

- You need a direct server-to-Authorize.net integration.
- You are processing an Accept.js, AcceptUI, Accept Hosted, profile, or invoice-related payment flow.
- You want modern request/response examples in JSON while still understanding the equivalent XML shape.

## Core Concepts

- JSON and XML represent the same Authorize.net request families.
- Payment actions usually use `createTransactionRequest`.
- Server code must hold API Login ID plus Transaction Key, or an approved OAuth flow where applicable.
- Client-side Accept products return tokens or hosted responses; they do not replace the server-side transaction call.

## Related Methods

- AcceptJS
- AcceptUI
- Accept Hosted
- Accept Customer
- Invoicing

