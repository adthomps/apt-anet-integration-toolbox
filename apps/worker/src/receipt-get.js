import { escapeHtml } from './utils/escapeHtml.js';

const PAGES_HOME = 'https://apt-anet-integration-toolbox.pages.dev';

function renderReceipt({ transactionId, customerId, invoiceNum, description, amount, currency = 'USD' }) {
    const rowHtml = [
        { label: 'Transaction ID', value: transactionId },
        { label: 'Customer ID', value: customerId },
        { label: 'Invoice Number', value: invoiceNum },
        { label: 'Product', value: description },
        { label: 'Amount', value: amount ? `$${amount}` : '-' },
        { label: 'Currency', value: currency },
    ]
        .map((row) => `<div class="detail-row"><span>${escapeHtml(row.label)}</span><strong>${escapeHtml(row.value)}</strong></div>`)
        .join('');

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml('Transaction Receipt')}</title>
    <style>
        :root {
            color-scheme: light;
            --apt-shell-header-bg: rgba(10, 16, 31, 0.93);
            --apt-shell-header-border: rgba(39, 52, 82, 0.35);
            --apt-shell-brand-text: #e8eefc;
            --apt-shell-brand-subtext: #aeb9d6;
            --apt-shell-brand-badge-bg: rgba(42, 78, 157, 0.35);
            --apt-shell-brand-badge-border: rgba(104, 152, 255, 0.55);
            --apt-shell-brand-badge-text: #d8e6ff;
            --apt-shell-surface-bg: #ffffff;
            --apt-shell-surface-border: #d7e3f6;
            --apt-shell-row-border: #e2e8f0;
            --apt-shell-lead-text: #475569;
            --apt-shell-strong-text: #0f172a;
            --apt-shell-primary: #1d4ed8;
            --apt-shell-footer-bg: #090f1f;
            --apt-shell-footer-border: #1e293b;
            --apt-shell-footer-text: #b8c5de;
            --apt-shell-content-max: 1120px;
            --apt-shell-content-narrow: 840px;
            --apt-shell-space-1: 0.35rem;
            --apt-shell-space-2: 0.6rem;
            --apt-shell-space-3: 0.8rem;
            --apt-shell-space-4: 1rem;
        }
        * { box-sizing: border-box; }
        body {
            margin: 0;
            font-family: Arial, sans-serif;
            background: linear-gradient(180deg, #f4f8ff 0%, #f7fafc 38%, #ffffff 100%);
            color: #1f2937;
        }
        .site-header {
            border-bottom: 1px solid var(--apt-shell-header-border);
            background: var(--apt-shell-header-bg);
            color: var(--apt-shell-brand-text);
        }
        .site-header-inner {
            max-width: var(--apt-shell-content-max);
            margin: 0 auto;
            min-height: 64px;
            padding: 0 var(--apt-shell-space-4);
            display: flex;
            align-items: center;
            gap: var(--apt-shell-space-3);
        }
        .brand {
            display: flex;
            align-items: center;
            gap: var(--apt-shell-space-2);
            text-decoration: none;
            color: inherit;
        }
        .brand-badge {
            width: 34px;
            height: 34px;
            border-radius: 8px;
            display: grid;
            place-items: center;
            font-size: 0.72rem;
            font-weight: 800;
            color: var(--apt-shell-brand-badge-text);
            border: 1px solid var(--apt-shell-brand-badge-border);
            background: var(--apt-shell-brand-badge-bg);
        }
        .brand-title { margin: 0; font-size: 0.92rem; font-weight: 700; }
        .brand-subtitle { margin: 0.1rem 0 0; font-size: 0.72rem; color: var(--apt-shell-brand-subtext); }
        .container {
            max-width: var(--apt-shell-content-narrow);
            margin: calc(var(--apt-shell-space-4) + var(--apt-shell-space-1)) auto;
            padding: 0 var(--apt-shell-space-4);
        }
        .card {
            background: var(--apt-shell-surface-bg);
            border: 1px solid var(--apt-shell-surface-border);
            border-radius: 12px;
            box-shadow: 0 8px 24px rgba(17, 24, 39, 0.06);
            padding: var(--apt-shell-space-4);
        }
        .status-row {
            display: flex;
            gap: var(--apt-shell-space-2);
            align-items: center;
            margin-bottom: var(--apt-shell-space-2);
        }
        .status-badge {
            width: 1.5rem;
            height: 1.5rem;
            border-radius: 999px;
            display: grid;
            place-items: center;
            font-weight: 700;
            color: #ffffff;
            background: var(--apt-shell-primary);
            flex-shrink: 0;
        }
        h1 { margin: 0; font-size: 1.35rem; }
        .lead { margin: 0 0 var(--apt-shell-space-4); color: var(--apt-shell-lead-text); font-size: 0.95rem; }
        .details { display: grid; gap: var(--apt-shell-space-1); }
        .detail-row {
            display: flex;
            justify-content: space-between;
            gap: 1rem;
            align-items: center;
            border-bottom: 1px solid var(--apt-shell-row-border);
            padding: var(--apt-shell-space-1) 0;
            font-size: 0.92rem;
        }
        .detail-row span { color: var(--apt-shell-lead-text); }
        .detail-row strong { color: var(--apt-shell-strong-text); text-align: right; overflow-wrap: anywhere; }
        .actions { margin-top: var(--apt-shell-space-4); display: flex; justify-content: flex-end; }
        .btn {
            border: 1px solid var(--apt-shell-primary);
            background: var(--apt-shell-primary);
            color: #ffffff;
            text-decoration: none;
            border-radius: 8px;
            font-size: 0.9rem;
            font-weight: 600;
            padding: 0.5rem var(--apt-shell-space-3);
        }
        .site-footer {
            margin-top: calc(var(--apt-shell-space-4) + var(--apt-shell-space-1));
            border-top: 1px solid var(--apt-shell-footer-border);
            background: var(--apt-shell-footer-bg);
            color: var(--apt-shell-footer-text);
        }
        .site-footer-inner {
            max-width: var(--apt-shell-content-max);
            margin: 0 auto;
            padding: var(--apt-shell-space-3) var(--apt-shell-space-4);
            font-size: 0.78rem;
            display: flex;
            justify-content: space-between;
            gap: var(--apt-shell-space-2);
            flex-wrap: wrap;
        }
        @media (max-width: 640px) {
            .container { margin-top: var(--apt-shell-space-4); padding: 0 var(--apt-shell-space-3); }
            .detail-row { display: grid; gap: 0.2rem; }
            .detail-row strong { text-align: left; }
        }
    </style>
</head>
<body>
    <header class="site-header">
        <div class="site-header-inner">
            <a href="${PAGES_HOME}" class="brand" aria-label="APT Authorize.net Integration Toolbox home">
                <span class="brand-badge" aria-hidden="true">APT</span>
                <span>
                    <span class="brand-title">Authorize.net Toolbox</span>
                    <span class="brand-subtitle">Applied Practical Thinking</span>
                </span>
            </a>
        </div>
    </header>
    <main class="container">
        <section class="card" aria-live="polite">
            <div class="status-row">
                <span class="status-badge" aria-hidden="true">✓</span>
                <h1>Transaction Receipt</h1>
            </div>
            <p class="lead">Your payment was successful. Below are your transaction details.</p>
            <div class="details">${rowHtml}</div>
            <div class="actions">
                <a href="${PAGES_HOME}" class="btn">Back to Home</a>
            </div>
        </section>
    </main>
    <footer class="site-footer">
        <div class="site-footer-inner">
            <span>Sandbox implementation reference and support-ready documentation.</span>
            <span>Applied Practical Thinking</span>
        </div>
    </footer>
</body>
</html>`;
}

export async function handleRequest(request) {
    if (request.method !== 'GET') {
        return new Response('Method Not Allowed', { status: 405 });
    }

    const url = new URL(request.url);
    const transactionId = url.searchParams.get('x_trans_id');
    const customerId = url.searchParams.get('x_cust_id');
    const invoiceNum = url.searchParams.get('x_invoice_num');
    const description = url.searchParams.get('x_description');
    const amount = url.searchParams.get('x_amount');
    const currency = url.searchParams.get('x_currency_code') || 'USD';

    const htmlContent = renderReceipt({
        transactionId,
        customerId,
        invoiceNum,
        description,
        amount,
        currency,
    });

    return new Response(htmlContent, {
        headers: { 'Content-Type': 'text/html; charset=UTF-8' },
    });
}