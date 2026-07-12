// Reference-only receipt POST Worker example with rename/merchant-field diagnostics.
// This file is intentionally not imported by the active Hono worker routes.
// Deploy with: wrangler deploy (see wrangler.toml)
//
// Use this variant when debugging x_rename fields or merchant-defined fields
// in your Authorize.net SIM/DPM integration.

export default {
  async fetch(request) {
    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    const formData = await request.formData();

    // Basic transaction fields
    const transactionId = formData.get('x_trans_id') || '';
    const responseCode = formData.get('x_response_code') || '';
    const description = formData.get('x_description') || '';
    const amount = formData.get('x_amount') || '';
    const invoicenum = formData.get('x_invoice_num') || '';
    const custid = formData.get('x_cust_id') || '';
    const currency = formData.get('x_currency_code') || '';

    // Collect any merchant-defined fields we expect or that begin with a prefix
    const merchantFields = {};
    // known merchant fields to highlight (you can extend this list)
    const knownMerchantFields = ['order_source', 'shipping_instructions', 'customer_note', 'mdf_1', 'mdf_2'];

    for (const name of formData.keys()) {
      const lname = name.toLowerCase();
      // capture known merchant-defined fields
      if (knownMerchantFields.includes(lname)) {
        merchantFields[lname] = formData.get(name);
      }
      // capture any field that looks like a merchant-defined field prefix
      if (lname.indexOf('order_') === 0 || lname.indexOf('shipping_') === 0 || lname.indexOf('mdf_') === 0) {
        if (!merchantFields[lname]) merchantFields[lname] = formData.get(name);
      }
    }

    // Collect rename entries - there may be multiple x_rename fields
    const renameEntries = [];
    for (const name of formData.keys()) {
      if (name === 'x_rename') {
        const v = formData.get(name);
        if (v) {
          // value expected as 'fieldId,Label[,Description]'
          const parts = v.split(',');
          renameEntries.push({ raw: v, parts });
        }
      }
    }

    const htmlContent = `<!doctype html>
<html lang="en" data-bs-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Receipt — Merchant Fields Diagnostics</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH" crossorigin="anonymous">
</head>
<body>
  <main class="container py-5">
    <h4 class="mb-4">Received Transaction</h4>
    <dl class="row mb-4">
      <dt class="col-sm-3">Transaction ID</dt><dd class="col-sm-9">${escapeHtml(transactionId)}</dd>
      <dt class="col-sm-3">Response Code</dt><dd class="col-sm-9">${escapeHtml(responseCode)}</dd>
      <dt class="col-sm-3">Invoice</dt><dd class="col-sm-9">${escapeHtml(invoicenum)}</dd>
      <dt class="col-sm-3">Customer</dt><dd class="col-sm-9">${escapeHtml(custid)}</dd>
      <dt class="col-sm-3">Description</dt><dd class="col-sm-9">${escapeHtml(description)}</dd>
      <dt class="col-sm-3">Amount</dt><dd class="col-sm-9">${escapeHtml(amount)} ${escapeHtml(currency)}</dd>
    </dl>

    <h5 class="mb-2">Rename Entries (x_rename)</h5>
    ${renameEntries.length === 0 ? '<p class="text-body-secondary mb-4">No x_rename entries found</p>' : ''}
    <ul class="list-group mb-4">
      ${renameEntries.map(e => `<li class="list-group-item"><strong>raw:</strong> ${escapeHtml(e.raw)}<br><strong>parsed:</strong> ${escapeHtml(JSON.stringify(e.parts))}</li>`).join('')}
    </ul>

    <h5 class="mb-2">Merchant-defined Fields</h5>
    ${Object.keys(merchantFields).length === 0 ? '<p class="text-body-secondary mb-4">No merchant-defined fields found</p>' : ''}
    <ul class="list-group mb-4">
      ${Object.keys(merchantFields).map(k => `<li class="list-group-item"><strong>${escapeHtml(k)}:</strong> ${escapeHtml(merchantFields[k])}</li>`).join('')}
    </ul>

    <p class="text-body-secondary"><small>This page is for testing only. It echoes the received form data and highlights typical rename and merchant-defined fields.</small></p>
  </main>
</body>
</html>`;

    return new Response(htmlContent, {
      headers: { 'content-type': 'text/html; charset=utf-8' }
    });
  }
};

function escapeHtml(s) {
  if (!s) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
