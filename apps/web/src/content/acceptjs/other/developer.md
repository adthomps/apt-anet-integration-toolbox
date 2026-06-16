---
title: "Developer Guide — AcceptJS"
type: "developer"
audience: ["developer","integrator"]
method: "acceptjs"
framework: "react"
tags: ["acceptjs","integration","examples"]
draft: false
date: 2025-12-14
---

# AcceptJS — Developer Guide

This document contains technical integration guidance, code samples, and error handling recommendations for developers implementing Accept.js.

## Overview

This concise overview points to the detailed developer and merchant guidance, API examples, and AI starter prompts for `AcceptJS`.

For implementation details (forms, tokenization calls, QA harness, CSP, production checklist, and error mapping) see the sections below.

- Merchant Guide
- API Examples
- AI Starters (ChatGPT / Codex / Copilot)

Scope: Accept.js only (build-your-own form / SAQ A-EP). Out of scope: AcceptUI, Accept Hosted, CIM, ARB.

Core rule: only `opaqueData` (the Accept.js nonce) is sent to your backend — PAN, expiration, and CVV never leave the browser.

Security baseline (summary): TLS everywhere, strict CSP for Accept.js script, no PAN/CVV logging, backend-side amount verification, and idempotency for transaction requests.

## Implementation Walkthrough

<a id="implementation-walkthrough"></a>

### 1) Payment Form (HTML example)

```html
<form id="paymentForm" novalidate>
  <input id="cardNumber" autocomplete="cc-number" />
  <input id="expMonth" autocomplete="cc-exp-month" />
  <input id="expYear" autocomplete="cc-exp-year" />
  <input id="cvv" autocomplete="cc-csc" />
  <button type="submit">Pay</button>
  <div id="formError" role="alert"></div>
</form>
```

### 2) Tokenization Call (Accept.js)

```js
function tokenizeWithAcceptJs({ apiLoginID, clientKey, cardNumber, month, year, cardCode }) {
  return new Promise((resolve, reject) => {
    const secureData = {
      authData: { apiLoginID, clientKey },
      cardData: { cardNumber, month, year, cardCode }
    };

    Accept.dispatchData(secureData, (response) => {
      if (response?.messages?.resultCode === 'Ok') {
        resolve(response.opaqueData);
      } else {
        reject(response);
      }
    });
  });
}
```

Returned object:

```json
{
  "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
  "dataValue": "opaque-token-value"
}
```

### 3) Send Token to Backend

```js
await fetch('/api/payments/authorize', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Idempotency-Key': crypto.randomUUID()
  },
  body: JSON.stringify({
    opaqueData,
    order: { amount: '49.99', invoiceNumber: 'INV-100234' }
  })
});
```

#### Backend Requirements (framework-agnostic)

- Validate request shape
- Recalculate/verify amount server-side
- Enforce idempotency
- Call `createTransactionRequest` on Authorize.net
- Normalize Authorize.net responses

### Minimal Transaction Payload

```json
{
  "createTransactionRequest": {
    "merchantAuthentication": {
      "name": "API_LOGIN_ID",
      "transactionKey": "TRANSACTION_KEY"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "49.99",
      "payment": {
        "opaqueData": {
          "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
          "dataValue": "..."
        }
      }
    }
  }
}
```

## Error Handling Strategy

<a id="error-handling-strategy"></a>

Errors occur in two places:
- Tokenization (Accept.js)
- Transaction processing (backend / gateway)

Treat them differently.

### Tokenization Error Mapping (Accept.js)

Normalized UI error shape

```ts
type UiError = {
  category: 'FIELD' | 'CONFIG' | 'NETWORK' | 'SECURITY' | 'UNKNOWN';
  field?: 'cardNumber' | 'exp' | 'cvv';
  userMessage: string;
  retryable: boolean;
};
```

Mapping scaffold (examples)

```js
const TOKENIZATION_CODE_MAP = {
  'E_WC_03': { category: 'FIELD', field: 'cardNumber', userMessage: 'Invalid card number.', retryable: true },
  'E_WC_04': { category: 'FIELD', field: 'exp', userMessage: 'Invalid expiration date.', retryable: true },
  'E_WC_05': { category: 'FIELD', field: 'cvv', userMessage: 'Invalid CVV.', retryable: true },
  'E_WC_11': { category: 'CONFIG', userMessage: 'Payment configuration error.', retryable: false }
};
```

### Transaction Error Mapping (Backend)

Normalized response contract

```ts
type PaymentResult =
  | { status: 'approved'; transactionId: string }
  | { status: 'declined'; code: string; message: string }
  | { status: 'error'; code: string; message: string; retryable: boolean };
```

Mapping principles

- Declines ≠ errors
- Config/auth errors are not retryable
- Timeouts/network errors often are

## Tiny QA / Support Test Harness

<a id="tiny-qa-support-test-harness"></a>

Purpose

A standalone HTML page to:

- Verify Accept.js loads
- Validate keys & environment pairing
- Confirm tokenization works
- Optionally test backend endpoint

Capabilities

- Environment toggle (Sandbox / Production)
- Accept.js script loader
- Tokenization button
- Optional backend call
- Correlation IDs
- Sanitized output only

### Code

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Authorize.net Accept.js Harness</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 24px; max-width: 980px; }
    .row { display: flex; gap: 12px; flex-wrap: wrap; }
    .card { border: 1px solid #3333; border-radius: 12px; padding: 16px; margin: 12px 0; }
    label { display:block; font-size: 12px; opacity: .85; margin-bottom: 6px; }
    input, select { padding: 10px; border-radius: 10px; border: 1px solid #3336; min-width: 220px; }
    button { padding: 10px 14px; border-radius: 10px; border: 1px solid #3336; cursor: pointer; }
    button[disabled] { opacity: .5; cursor: not-allowed; }
    pre { background: #111; color: #ddd; padding: 12px; border-radius: 12px; overflow: auto; }
    .chips { display:flex; gap:10px; flex-wrap: wrap; }
    .chip { padding: 6px 10px; border-radius: 999px; border: 1px solid #3336; font-size: 12px; }
    .ok { border-color: #2a2; }
    .bad { border-color: #a22; }
    .warn { border-color: #aa2; }
    .small { font-size: 12px; opacity: .8; }
  </style>
</head>
<body>
  <h1>Accept.js Tokenization Harness</h1>
  <p class="small">Purpose: verify environment, keys, tokenization, and optional backend transaction flow without the full app.</p>

  <div class="chips" id="chips">
    <div class="chip warn" id="chipScript">Accept.js: not loaded</div>
    <div class="chip warn" id="chipToken">Tokenize: n/a</div>
    <div class="chip warn" id="chipBackend">Backend: n/a</div>
  </div>

  <div class="card">
    <h2>Environment</h2>
    <div class="row">
      <div>
        <label for="env">Environment</label>
        <select id="env">
          <option value="sandbox">Sandbox</option>
          <option value="prod">Production</option>
        </select>
      </div>
      <div style="align-self:end;">
        <button id="loadBtn" type="button">Load Accept.js</button>
      </div>
    </div>
    <p class="small">
      Sandbox script: https://jstest.authorize.net/v1/Accept.js<br/>
      Production script: https://js.authorize.net/v1/Accept.js
    </p>
  </div>

  <div class="card">
    <h2>Config</h2>
    <div class="row">
      <div>
        <label for="apiLoginID">API Login ID</label>
        <input id="apiLoginID" placeholder="e.g. 7mxxxxxx" />
      </div>
      <div>
        <label for="clientKey">Public Client Key</label>
        <input id="clientKey" placeholder="e.g. 5bxxxxxx" />
      </div>
      <div>
        <label for="backendUrl">Backend URL (optional)</label>
        <input id="backendUrl" placeholder="e.g. https://localhost:3000/api/payments/authorize" />
      </div>
    </div>
    <div style="margin-top:10px;">
      <label><input id="callBackend" type="checkbox" /> Call backend after tokenization</label>
    </div>
  </div>

  <div class="card">
    <h2>Card Data (never logged)</h2>
    <div class="row">
      <div>
        <label for="cardNumber">Card Number</label>
        <input id="cardNumber" autocomplete="cc-number" inputmode="numeric" />
      </div>
      <div>
        <label for="expMonth">Exp Month (MM)</label>
        <input id="expMonth" inputmode="numeric" autocomplete="cc-exp-month" />
      </div>
      <div>
        <label for="expYear">Exp Year (YYYY)</label>
        <input id="expYear" inputmode="numeric" autocomplete="cc-exp-year" />
      </div>
      <div>
        <label for="cvv">CVV</label>
        <input id="cvv" autocomplete="cc-csc" inputmode="numeric" />
      </div>
    </div>

    <div style="margin-top:12px;" class="row">
      <button id="tokenizeBtn" type="button" disabled>Tokenize</button>
      <button id="tokenizeAndChargeBtn" type="button" disabled>Tokenize + Call Backend</button>
      <button id="clearBtn" type="button">Clear Output</button>
    </div>
  </div>

  <div class="card">
    <h2>Output</h2>
    <div class="row" style="margin-bottom:10px;">
      <button id="copyTokenBtn" type="button" disabled>Copy opaqueData JSON</button>
      <span class="small" id="corr"></span>
    </div>
    <pre id="out">{}</pre>
  </div>

<script>
  const chipScript = document.getElementById("chipScript");
  const chipToken = document.getElementById("chipToken");
  const chipBackend = document.getElementById("chipBackend");
  const out = document.getElementById("out");
  const corr = document.getElementById("corr");

  const loadBtn = document.getElementById("loadBtn");
  const envSel = document.getElementById("env");

  const tokenizeBtn = document.getElementById("tokenizeBtn");
  const tokenizeAndChargeBtn = document.getElementById("tokenizeAndChargeBtn");
  const copyTokenBtn = document.getElementById("copyTokenBtn");

  const clearBtn = document.getElementById("clearBtn");

  function setChip(el, state, text) {
    el.classList.remove("ok","bad","warn");
    el.classList.add(state);
    el.textContent = text;
  }

  function setOutput(obj) {
    out.textContent = JSON.stringify(obj, null, 2);
  }

  function newCorrelationId() {
    return (crypto?.randomUUID?.() || (Date.now() + "-" + Math.random().toString(16).slice(2)));
  }

  function mapTokenizationError(resp) {
    const msg0 = resp?.messages?.message?.[0] || {};
    const code = msg0.code ? String(msg0.code) : "";
    const text = msg0.text ? String(msg0.text) : "";

    const lower = text.toLowerCase();
    if (code) {
      // Minimal built-in mapping (expand as you observe real codes)
      if (code.includes("E_WC_")) return { category: "FIELD_OR_CONFIG", code, userMessage: "Tokenization failed. Check details and config." };
      return { category: "UNKNOWN", code, userMessage: "Tokenization failed. Try again." };
    }
    if (lower.includes("client") || lower.includes("login") || lower.includes("key")) {
      return { category: "CONFIG", code: "", userMessage: "Configuration error. Check environment and keys." };
    }
    return { category: "UNKNOWN", code: "", userMessage: "Tokenization failed. Try again." };
  }

  function scriptUrlForEnv(env) {
    return env === "prod"
      ? "https://js.authorize.net/v1/Accept.js"
      : "https://jstest.authorize.net/v1/Accept.js";
  }

  async function loadAcceptJs() {
    const env = envSel.value;
    const url = scriptUrlForEnv(env);

    // remove any existing Accept.js script
    document.querySelectorAll("script[data-acceptjs]").forEach(s => s.remove());

    setChip(chipScript, "warn", "Accept.js: loading…");
    tokenizeBtn.disabled = true;
    tokenizeAndChargeBtn.disabled = true;

    await new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = url;
      s.charset = "utf-8";
      s.async = true;
      s.setAttribute("data-acceptjs", "true");
      s.onload = resolve;
      s.onerror = () => reject(new Error("Failed to load Accept.js script"));
      document.body.appendChild(s);
    });

    if (window.Accept && typeof window.Accept.dispatchData === "function") {
      setChip(chipScript, "ok", `Accept.js: loaded (${env})`);
      tokenizeBtn.disabled = false;
      tokenizeAndChargeBtn.disabled = false;
    } else {
      setChip(chipScript, "bad", "Accept.js: load failed");
      tokenizeBtn.disabled = true;
      tokenizeAndChargeBtn.disabled = true;
    }
  }

  function tokenize() {
    return new Promise((resolve, reject) => {
      const apiLoginID = document.getElementById("apiLoginID").value.trim();
      const clientKey = document.getElementById("clientKey").value.trim();

      if (!apiLoginID || !clientKey) {
        reject({ type: "local", message: "Missing API Login ID or Client Key" });
        return;
      }

      const cardNumber = document.getElementById("cardNumber").value.replace(/\s+/g, "");
      const month = document.getElementById("expMonth").value.trim();
      const year = document.getElementById("expYear").value.trim();
      const cardCode = document.getElementById("cvv").value.trim();

      const secureData = {
        authData: { apiLoginID, clientKey },
        cardData: { cardNumber, month, year, cardCode }
      };

      // DO NOT log secureData.
      window.Accept.dispatchData(secureData, (response) => {
        const rc = response?.messages?.resultCode;
        if (rc === "Ok" && response?.opaqueData?.dataValue) resolve(response.opaqueData);
        else reject(response);
      });
    });
  }

  async function callBackendWithToken(opaqueData) {
    const backendUrl = document.getElementById("backendUrl").value.trim();
    if (!backendUrl) throw new Error("Backend URL not provided");

    const idempotencyKey = newCorrelationId();
    const payload = {
      opaqueData,
      order: { amount: "1.00", invoiceNumber: "HARNESS-" + Date.now() }
    };

    const res = await fetch(backendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw { httpStatus: res.status, ...data };
    return data;
  }

  async function run(mode) {
    const correlationId = newCorrelationId();
    corr.textContent = "Correlation ID: " + correlationId;
    copyTokenBtn.disabled = true;

    setChip(chipToken, "warn", "Tokenize: running…");
    setChip(chipBackend, "warn", "Backend: n/a");

    try {
      const opaqueData = await tokenize();
      setChip(chipToken, "ok", "Tokenize: ok");

      setOutput({
        correlationId,
        opaqueData: {
          dataDescriptor: opaqueData.dataDescriptor,
          dataValue: opaqueData.dataValue
        },
        next: "You can copy opaqueData JSON or call backend."
      });

      copyTokenBtn.disabled = false;
      copyTokenBtn.onclick = async () => {
        await navigator.clipboard.writeText(JSON.stringify({ opaqueData }, null, 2));
      };

      const shouldCallBackend = document.getElementById("callBackend").checked;
      if (mode === "charge" || shouldCallBackend) {
        setChip(chipBackend, "warn", "Backend: calling…");
        const backendRes = await callBackendWithToken(opaqueData);
        setChip(chipBackend, "ok", "Backend: ok");

        setOutput({
          correlationId,
          opaqueData: { dataDescriptor: opaqueData.dataDescriptor, dataValue: opaqueData.dataValue },
          backend: backendRes
        });
      }
    } catch (err) {
      setChip(chipToken, "bad", "Tokenize: failed");

      // Local errors
      if (err?.type === "local") {
        setOutput({ correlationId, error: { category: "LOCAL", message: err.message } });
        return;
      }

      // Accept.js errors
      const mapped = mapTokenizationError(err);
      setOutput({
        correlationId,
        error: {
          category: mapped.category,
          code: mapped.code || (err?.messages?.message?.[0]?.code ?? ""),
          userMessage: mapped.userMessage,
          raw: {
            // Safe-ish: code/text only. DO NOT add card data here.
            code: err?.messages?.message?.[0]?.code,
            text: err?.messages?.message?.[0]?.text
          }
        }
      });
    }
  }

  loadBtn.addEventListener("click", loadAcceptJs);
  tokenizeBtn.addEventListener("click", () => run("tokenize"));
  tokenizeAndChargeBtn.addEventListener("click", () => run("charge"));
  clearBtn.addEventListener("click", () => setOutput({}));

  // Optional: auto-load sandbox on open
  // loadAcceptJs();
</script>
</body>

### File

Save as: `acceptjs-harness.html`
This file is safe to share internally with QA and Support. It does not contain secrets.

### Use the harness:

How QA/Support uses it (simple playbook)
-Pick Sandbox and click Load Accept.js
-Paste API Login ID + Public Client Key
-Enter a card (test card per your internal QA guidance)
-Click Tokenize
--If tokenization succeeds: you’ll see opaqueData
--If it fails: you’ll see a correlation id + sanitized error code/text
(Optional) Enter backend URL and enable “Call backend” to validate the end-to-end flow

### What this harness gives you internally
Quick isolation:
-Script load issues (CSP/network)
-Key/env mismatch issues
-Accept.js tokenization success/failure
-Optional backend flow verification without the full checkout UI

A repeatable artifact Support can attach to escalations (“here's the correlation id + tokenization code”)

## CSP Considerations

<a id="csp-considerations"></a>

Minimum CSP allowance:

```text
script-src 'self' https://jstest.authorize.net https://js.authorize.net;
```

If Accept.js fails silently, CSP is often the cause.

## Production Checklist

<a id="production-checklist"></a>

- Correct Accept.js script per environment
- Client uses only `apiLoginID` + `clientKey`
- Backend uses `transactionKey` only
- No card data logged or stored
- Idempotency enforced server-side
- Amount verified server-side
- Errors normalized (approved / declined / error)
- CSP tested
- QA harness validated

## Final Notes

Accept.js gives you maximum UI control but also maximum responsibility.

If you:

- Need lower PCI scope
- Want faster delivery
- Don’t need custom card UI

→ Use AcceptUI instead (documented separately).

For teams using Accept.js:

- Ship the harness
- Capture real error codes
- Tighten mappings over time

This is how you keep Accept.js stable in production.
