# API Example – Sample Silent Post Payload

## When to use

- Understanding exactly what Authorize.net sends on a real SIM/DPM Silent Post delivery
- Writing a parser or test fixture against the real field set

## What this does

Shows a representative (not exhaustive) set of fields Authorize.net includes in a Silent Post delivery for an approved transaction.

## Raw form body (URL-decoded for readability)

```
x_response_code=1
x_response_reason_code=1
x_response_reason_text=This transaction has been approved.
x_auth_code=ABC123
x_avs_code=Y
x_trans_id=60123456789
x_invoice_num=inv-1001
x_description=
x_amount=49.99
x_method=CC
x_type=auth_capture
x_login=your_api_login_id
x_account_number=XXXX1111
x_account_type=Visa
x_test_request=false
```

## Field notes

- `x_test_request` reflects Authorize.net's own test-mode flag, not the Sandbox/CAS vs Production distinction — don't confuse the two. This toolbox's receiver uses `x_login`, not `x_test_request`, to infer environment (see [Payload Field Reference](../guides/03-payload-reference.md)).
- `x_amount` and `x_description` are present but not persisted by this toolbox's receiver — only the fields listed in the payload reference guide are read.
- Declined/error transactions carry the same field shape with a different `x_response_code` and a reason text describing the failure.
