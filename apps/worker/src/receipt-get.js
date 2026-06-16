export async function handleRequest(request) {
  if (request.method === "GET") {
    const url = new URL(request.url);
    const transactionId = url.searchParams.get('x_trans_id');
    const responseCode = url.searchParams.get('x_response_reason_code');
    const description = url.searchParams.get('x_description');
    const amount = url.searchParams.get('x_amount');
    const invoicenum = url.searchParams.get('x_invoice_num');
    const custid = url.searchParams.get('x_cust_id');
    const currency = url.searchParams.get('x_currency_code');

    // App-matching card UI
    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Transaction Receipt</title>
  <link href="https://cdn.jsdelivr.net/npm/tailwindcss@3.4.1/dist/tailwind.min.css" rel="stylesheet">
</head>
<body class="bg-gradient-to-br from-[hsl(210,20%,98%)] to-[hsl(210,60%,96%)] min-h-screen flex items-center justify-center">
  <div class="max-w-lg w-full mx-auto p-4">
    <div class="rounded-2xl border border-[hsl(210,16%,90%)] bg-white shadow-xl p-8">
      <div class="flex items-center gap-2 mb-4">
        <svg width="28" height="28" fill="none" viewBox="0 0 24 24" class="text-[hsl(210,100%,50%)]"><circle cx="12" cy="12" r="10" fill="currentColor" opacity=".1"/><path d="M8 12.5l2.5 2.5L16 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <h1 class="text-2xl font-bold text-[hsl(210,100%,50%)]">Transaction Receipt</h1>
      </div>
      <p class="text-[hsl(215,16%,40%)] mb-6">Thank you for your payment. Below are your transaction details.</p>
      <div class="space-y-3">
        <div class="flex justify-between border-b border-[hsl(210,16%,90%)] pb-2">
          <span class="text-[hsl(215,16%,40%)]">Transaction ID</span>
          <span class="font-medium text-lg">${transactionId || '-'}</span>
        </div>
        <div class="flex justify-between border-b border-[hsl(210,16%,90%)] pb-2">
          <span class="text-[hsl(215,16%,40%)]">Customer ID</span>
          <span class="font-medium text-lg">${custid || '-'}</span>
        </div>
        <div class="flex justify-between border-b border-[hsl(210,16%,90%)] pb-2">
          <span class="text-[hsl(215,16%,40%)]">Invoice Number</span>
          <span class="font-medium text-lg">${invoicenum || '-'}</span>
        </div>
        <div class="flex justify-between border-b border-[hsl(210,16%,90%)] pb-2">
          <span class="text-[hsl(215,16%,40%)]">Product</span>
          <span class="font-medium text-lg">${description || '-'}</span>
        </div>
        <div class="flex justify-between border-b border-[hsl(210,16%,90%)] pb-2">
          <span class="text-[hsl(215,16%,40%)]">Amount</span>
          <span class="font-medium text-lg">${amount ? `$${amount}` : '-'}</span>
        </div>
        <div class="flex justify-between border-b border-[hsl(210,16%,90%)] pb-2">
          <span class="text-[hsl(215,16%,40%)]">Currency</span>
          <span class="font-medium text-lg">${currency || 'USD'}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-[hsl(215,16%,40%)]">Response Code</span>
          <span class="font-medium text-lg">${responseCode || '-'}</span>
        </div>
      </div>
      <div class="mt-8 flex justify-end">
        <a href="/" class="inline-flex items-center px-5 py-2 bg-[hsl(210,100%,50%)] text-white rounded-lg shadow hover:bg-[hsl(210,100%,45%)] transition font-semibold">Back to Home</a>
      </div>
    </div>
  </div>
</body>
</html>
    `;
    return new Response(htmlContent, {
      headers: { 'Content-Type': 'text/html' }
    });
  } else {
    return new Response("Method Not Allowed", { status: 405 });
  }
}