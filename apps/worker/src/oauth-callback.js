function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function handleRequest(request) {
  if (request.method !== 'GET') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: { 'Content-Type': 'text/plain' },
    });
  }

  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const error = url.searchParams.get('error');
  const errorDescription = url.searchParams.get('error_description');

  const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>OAuth Callback</title>
  <link href="https://cdn.jsdelivr.net/npm/tailwindcss@3.4.1/dist/tailwind.min.css" rel="stylesheet">
</head>
<body class="bg-gradient-to-br from-[hsl(210,20%,98%)] to-[hsl(210,60%,96%)] min-h-screen flex items-center justify-center">
  <div class="max-w-2xl w-full mx-auto p-4">
    <div class="rounded-2xl border border-[hsl(210,16%,90%)] bg-white shadow-xl p-8 space-y-6">
      <div>
        <h1 class="text-2xl font-bold text-[hsl(210,100%,50%)]">OAuth Callback Result</h1>
        <p class="text-[hsl(215,16%,40%)] mt-2">This endpoint displays OAuth redirect values for sandbox diagnostics.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
        <div class="rounded-md border p-3 bg-[hsl(210,20%,98%)]">
          <p class="uppercase tracking-wide text-xs text-[hsl(215,16%,40%)]">Code</p>
          <p class="font-medium break-all">${escapeHtml(code) || '-'}</p>
        </div>
        <div class="rounded-md border p-3 bg-[hsl(210,20%,98%)]">
          <p class="uppercase tracking-wide text-xs text-[hsl(215,16%,40%)]">State</p>
          <p class="font-medium break-all">${escapeHtml(state) || '-'}</p>
        </div>
      </div>

      ${error ? `
      <div class="rounded-md border border-red-200 bg-red-50 p-3 text-sm">
        <p class="font-semibold text-red-700">OAuth Error</p>
        <p class="text-red-700 mt-1 break-all">${escapeHtml(error)}</p>
        ${errorDescription ? `<p class="text-red-700 mt-1 break-all">${escapeHtml(errorDescription)}</p>` : ''}
      </div>` : ''}

      <div class="rounded-md border bg-[hsl(210,20%,98%)] p-3 text-xs text-[hsl(215,16%,40%)]">
        Never log or expose OAuth access tokens in browser output. Exchange and store tokens server-side only.
      </div>
    </div>
  </div>
</body>
</html>
  `;

  return new Response(htmlContent, {
    headers: { 'Content-Type': 'text/html' },
  });
}
