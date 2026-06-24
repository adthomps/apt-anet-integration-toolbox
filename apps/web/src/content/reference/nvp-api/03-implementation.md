# Name Value Pair API Implementation Guide

Use NVP guidance when maintaining or explaining AIM, SIM, or DPM integrations. Prefer modern ANET API flows for new builds unless legacy compatibility is required.

## AIM Pattern

Server builds and submits payment fields directly to the gateway.

## SIM Pattern

Server generates required form values, customer completes hosted payment, and the merchant site handles receipt or relay return flows.

## DPM Pattern

Browser posts payment form data directly to the gateway with server-generated secure values.

## Solution Attribution

If a payment action supports a solution name or solution ID, document it with the payment fields. It should be presented as transaction attribution metadata, not a credential.

