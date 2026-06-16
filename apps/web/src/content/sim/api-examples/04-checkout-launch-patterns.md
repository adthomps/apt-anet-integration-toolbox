# API Example – SIM: Checkout Launch Patterns (Full Page, SPA-friendly, Auto-submit)

SIM is a form POST integration. These patterns show the safe ways to launch checkout.

## When to use
- You need to launch SIM checkout from a modern web app
- You want to support “Pay Now” from an SPA without server-rendered HTML pages

## Common mistakes
- Building the fingerprint client-side
- Posting to `transact.dll` via XHR/fetch (won’t work; requires browser navigation)
- Not correlating the checkout attempt to an order/session
- Reusing the same fingerprint for multiple attempts

## What this does
Shows three safe launch patterns: server-rendered form, auto-submit, and JS-created form.

## Tips
- Always generate `x_fp_hash` server-side.
- Always include `x_invoice_num` and/or your own correlation ID.
- Redirect/return flows are **UX-only**. Fulfill on webhooks.

---

## Pattern A: Server-rendered HTML form + manual submit
Best for traditional server-rendered apps.

```html
<form method="post" action="{{SIM_TRANSACT_URL}}">
  <!-- hidden fields -->
  <button type="submit">Pay Now</button>
</form>
```

---

## Pattern B: Server-rendered HTML form + auto-submit
Best for smoother UX.

```html
<form id="simForm" method="post" action="{{SIM_TRANSACT_URL}}">
  <!-- hidden fields -->
</form>

<script>
  document.getElementById("simForm").submit();
</script>
```

---

## Pattern C: JS-created form (SPA-friendly)
Best for SPAs when you already fetched server-generated fields.

> Your server should return the **already-signed** fields:
> `x_login`, `x_amount`, `x_invoice_num`, `x_fp_sequence`, `x_fp_timestamp`, `x_fp_hash`, etc.

```js
function postToSim(simUrl, fields) {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = simUrl;

  Object.entries(fields).forEach(([name, value]) => {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();
}
```

---

## Response
N/A (browser navigates to hosted checkout).
