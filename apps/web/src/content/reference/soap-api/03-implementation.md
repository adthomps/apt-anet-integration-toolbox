# SOAP API Implementation Guide

Use SOAP/CIM/ARB/Reporting guidance to understand profile and subscription workflows, even when the current implementation uses JSON-shaped Authorize.net requests.

## CIM Flow

1. Create or retrieve a customer profile.
2. Create or update payment and shipping profiles.
3. Use profile IDs for profile-backed charges.
4. Refresh profile details after hosted profile edits.

## ARB Flow

1. Collect or reference a stored payment profile.
2. Create the subscription on the server.
3. Store subscription IDs for lifecycle operations.
4. Handle cancellation, update, and reporting workflows server-side.

## Reporting Flow

Use reporting operations for reconciliation, receipt lookup, settlement review, and support workflows.

