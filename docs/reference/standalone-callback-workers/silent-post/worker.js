// Reference-only silent post receiver example.
// This file is intentionally not imported by the active Hono worker routes.
// Deploy with: wrangler deploy (see wrangler.toml)
//
// Authorize.net POSTs transaction data here server-to-server after processing.
// This endpoint must return HTTP 200 to acknowledge receipt; any other status
// causes Authorize.net to retry. No browser sees this response.

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    const formData = await request.formData();

    // Extract known Authorize.net silent post fields
    const transId      = formData.get('x_trans_id') ?? '';
    const responseCode = formData.get('x_response_code') ?? '';      // '1'=Approved '2'=Declined '3'=Error
    const reasonCode   = formData.get('x_response_reason_code') ?? '';
    const reasonText   = formData.get('x_response_reason_text') ?? '';
    const authCode     = formData.get('x_auth_code') ?? '';
    const avsCode      = formData.get('x_avs_code') ?? '';
    const amount       = formData.get('x_amount') ?? '';
    const invoiceNum   = formData.get('x_invoice_num') ?? '';
    const custId       = formData.get('x_cust_id') ?? '';
    const md5Hash      = formData.get('x_MD5_Hash') ?? '';           // legacy field; prefer x_SHA2_Hash in production

    // VERIFY: confirm the post originated from Authorize.net before trusting the data.
    // The MD5 hash is computed as: MD5(md5HashSecret + apiLoginId + transId + amount)
    // MD5 is not available in the Web Crypto API; use a worker-compatible MD5 library,
    // or migrate to x_SHA2_Hash (HMAC-SHA512 via crypto.subtle) for new integrations.
    //
    // Example check (pseudocode — fill in your sandbox credentials from .dev.vars):
    //   const expected = md5(env.MD5_HASH_SECRET + env.API_LOGIN_ID + transId + amount);
    //   if (expected.toLowerCase() !== md5Hash.toLowerCase()) {
    //     return new Response('Forbidden', { status: 403 });
    //   }

    console.log('Silent post received:', { transId, responseCode, reasonCode, amount, invoiceNum, custId });

    if (responseCode === '1') {
      // Approved — record or process the transaction here
      console.log('Transaction approved:', { transId, authCode, avsCode });
    } else {
      // Declined or error — log and handle accordingly
      console.log('Transaction not approved:', { transId, responseCode, reasonCode, reasonText });
    }

    // Always return 200 to acknowledge receipt, regardless of business outcome.
    return new Response('OK', { status: 200 });
  }
};
