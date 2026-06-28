# Authentication Implementation Guide

How to store and boundary-enforce credentials in a Cloudflare Worker integration: server-side secrets vs build variables, what is safe to expose in the browser, and how to redact sensitive values in debug output.


## Server-Side Storage

Store secrets in Cloudflare Worker secrets, not Pages build variables. Keep environment-specific names explicit for sandbox, production, and VAP credential sets.

## Browser Boundary

Browser code may use public configuration such as Accept.js URLs and public client keys. Browser code must not receive Transaction Keys, OAuth tokens, Signature Keys, or raw merchant authentication payloads.

## Debug Boundary

Debug panels should show redacted summaries only. Replace secret values and opaque token values with placeholders before returning diagnostics.

