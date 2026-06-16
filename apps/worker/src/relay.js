export async function handleRequest(request) {
    if (request.method === "POST") {
        const formData = await request.formData();
        const transactionId = formData.get('x_trans_id');
        const responseCode = formData.get('x_response_code');
        const reasonText = formData.get('x_response_reason_text');
        const description = formData.get('x_description');
        const amount = formData.get('x_amount');
        const invoicenum = formData.get('x_invoice_num');
        const custid = formData.get('x_cust_id');
        const currency = formData.get('x_currency_code');

        if (responseCode === '1') {
            // Success UI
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
            <p class="text-[hsl(215,16%,40%)] mb-6">Your payment was successful. Below are your transaction details.</p>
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
            // Failure UI
            const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Payment Failed</title>
    <link href="https://cdn.jsdelivr.net/npm/tailwindcss@3.4.1/dist/tailwind.min.css" rel="stylesheet">
</head>
<body class="bg-gradient-to-br from-[hsl(210,20%,98%)] to-[hsl(210,60%,96%)] min-h-screen flex items-center justify-center">
    <div class="max-w-lg w-full mx-auto p-4">
        <div class="rounded-2xl border border-[hsl(210,16%,90%)] bg-white shadow-xl p-8">
            <div class="flex items-center gap-2 mb-4">
                <svg width="28" height="28" fill="none" viewBox="0 0 24 24" class="text-red-600"><circle cx="12" cy="12" r="10" fill="currentColor" opacity=".1"/><path d="M6 12l4 4 8-8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                <h1 class="text-2xl font-bold text-red-600">Payment Failed</h1>
            </div>
            <p class="text-[hsl(215,16%,40%)] mb-6">Unfortunately, your payment could not be processed.</p>
            <div class="space-y-3">
                <div class="flex justify-between border-b border-[hsl(210,16%,90%)] pb-2">
                    <span class="text-[hsl(215,16%,40%)]">Transaction ID</span>
                    <span class="font-medium text-lg">${transactionId || '-'}</span>
                </div>
                <div class="flex justify-between border-b border-[hsl(210,16%,90%)] pb-2">
                    <span class="text-[hsl(215,16%,40%)]">Response Code</span>
                    <span class="font-medium text-lg">${responseCode || '-'}</span>
                </div>
                <div class="flex justify-between border-b border-[hsl(210,16%,90%)] pb-2">
                    <span class="text-[hsl(215,16%,40%)]">Error Message</span>
                    <span class="font-medium text-lg">${reasonText || '-'}</span>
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
        }
    } else {
        // Method Not Allowed UI
        const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Method Not Allowed</title>
    <link href="https://cdn.jsdelivr.net/npm/tailwindcss@3.4.1/dist/tailwind.min.css" rel="stylesheet">
</head>
<body class="bg-[hsl(210,20%,98%)] text-[hsl(215,25%,15%)] min-h-screen flex items-center justify-center">
    <div class="max-w-md w-full mx-auto p-6">
        <div class="rounded-lg border bg-white shadow-lg p-8 text-center">
            <h1 class="text-2xl font-bold mb-2 text-yellow-600">Method Not Allowed</h1>
            <p class="mb-6">Please use the correct method to submit your payment.</p>
            <div class="mt-8 flex justify-end">
                <a href="/" class="inline-flex items-center px-4 py-2 bg-[hsl(210,100%,50%)] text-white rounded-md shadow hover:bg-[hsl(210,100%,45%)] transition">Back to Home</a>
            </div>
        </div>
    </div>
</body>
</html>
        `;
        return new Response(htmlContent, {
            status: 405,
            headers: { 'Content-Type': 'text/html' }
        });
    }
}
