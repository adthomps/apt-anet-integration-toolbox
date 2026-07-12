// Reference-only receipt GET Worker example.
// This file is intentionally not imported by the active Hono worker routes.
// Deploy with: wrangler deploy (see wrangler.toml)

export default {
  async fetch(request) {
    if (request.method === 'GET') {
      const url = new URL(request.url);
      const transactionId = url.searchParams.get('x_trans_id');
      const responseCode = url.searchParams.get('x_response_reason_code');
      const description = url.searchParams.get('x_description');
      const amount = url.searchParams.get('x_amount');
      const invoicenum = url.searchParams.get('x_invoice_num');
      const custid = url.searchParams.get('x_cust_id');
      const currency = url.searchParams.get('x_currency_code');

      const htmlContent = `<!doctype html>
<html lang="en" data-bs-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Transaction Receipt</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH" crossorigin="anonymous">
</head>
<body>
  <main class="container py-5" style="max-width:560px">
    <h4 class="mb-4">Transaction Receipt</h4>
    <ul class="list-group mb-3">
      <li class="list-group-item d-flex justify-content-between">
        <span class="text-body-secondary">Transaction ID</span>
        <strong>${escapeHtml(transactionId)}</strong>
      </li>
      <li class="list-group-item d-flex justify-content-between">
        <span class="text-body-secondary">Customer</span>
        <span>${escapeHtml(custid)}</span>
      </li>
      <li class="list-group-item d-flex justify-content-between">
        <span class="text-body-secondary">Invoice</span>
        <span>${escapeHtml(invoicenum)}</span>
      </li>
      <li class="list-group-item d-flex justify-content-between">
        <span class="text-body-secondary">Description</span>
        <span>${escapeHtml(description)}</span>
      </li>
      <li class="list-group-item d-flex justify-content-between">
        <span class="text-body-secondary">Amount</span>
        <strong>${escapeHtml(amount)} ${escapeHtml(currency)}</strong>
      </li>
    </ul>
    <p class="text-success mb-0">Payment approved.</p>
  </main>
</body>
</html>`;

      return new Response(htmlContent, {
        headers: { 'content-type': 'text/html; charset=utf-8' }
      });
    } else {
      return new Response('Method Not Allowed', { status: 405 });
    }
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
