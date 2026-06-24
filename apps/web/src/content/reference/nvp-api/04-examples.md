# Name Value Pair API Examples

These examples are starter shapes for guide writing, not production-ready payment forms.

## AIM-Style Payment Fields

```text
x_login=API_LOGIN_ID
x_type=AUTH_CAPTURE
x_amount=10.00
x_invoice_num=INV-1001
x_description=Sandbox test payment
```

## SIM-Style Hosted Form Fields

```text
x_login=API_LOGIN_ID
x_amount=10.00
x_fp_sequence=123456
x_fp_timestamp=1710000000
x_fp_hash=SERVER_GENERATED_HASH
```

## Solution Attribution Callout

When supported by the merchant or partner configuration, include solution name or solution ID guidance beside the payment field examples. This tags the transaction for solution attribution and reporting; it does not authenticate the request.

