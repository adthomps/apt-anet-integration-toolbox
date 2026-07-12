// Reference-only OAuth callback Worker example.
// This file is intentionally not imported by the active Hono worker routes.
// Deploy with: wrangler deploy (see wrangler.toml)

export default {
  async fetch(request) {
    if (request.method !== 'GET') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    const url = new URL(request.url);
    const code = url.searchParams.get('code') || '';
    const state = url.searchParams.get('state') || '';
    const error = url.searchParams.get('error') || '';
    const errorDescription = url.searchParams.get('error_description') || '';

    const hasError = Boolean(error);
    const statusText = hasError ? 'Failed' : 'Received';
    const statusClass = hasError ? 'text-danger' : 'text-success';

    const html = `<!doctype html>
<html lang="en" data-bs-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>OAuth Callback</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH" crossorigin="anonymous">
</head>
<body>
  <main class="container py-5" style="max-width:560px">
    <h4 class="mb-4">OAuth Callback</h4>

    <ul class="list-group mb-3">
      <li class="list-group-item d-flex justify-content-between">
        <span class="text-body-secondary">Status</span>
        <strong class="${statusClass}">${statusText}</strong>
      </li>
      <li class="list-group-item d-flex justify-content-between">
        <span class="text-body-secondary">Code</span>
        <span class="text-break text-end">${escapeHtml(code) || '-'}</span>
      </li>
      <li class="list-group-item d-flex justify-content-between">
        <span class="text-body-secondary">State</span>
        <span class="text-break text-end">${escapeHtml(state) || '-'}</span>
      </li>
      <li class="list-group-item d-flex justify-content-between">
        <span class="text-body-secondary">Error</span>
        <span class="text-break text-end">${escapeHtml(error) || '-'}</span>
      </li>
      <li class="list-group-item d-flex justify-content-between">
        <span class="text-body-secondary">Reason</span>
        <span class="text-break text-end">${escapeHtml(errorDescription) || '-'}</span>
      </li>
    </ul>

    <p class="text-body-secondary mb-0">Validate state and exchange code on your server.</p>
  </main>
</body>
</html>`;

    return new Response(html, {
      headers: { 'content-type': 'text/html; charset=utf-8' },
    });
  },
};

function escapeHtml(value) {
  if (!value) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
