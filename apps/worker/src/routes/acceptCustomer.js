import { safeParseResponse } from '../utils/safeParseResponse.js';
import { z } from 'zod';
import { logWarn } from '../utils/safeLogger.js';

const createCustomerProfileSchema = z.object({
  customerInfo: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    phone: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zipCode: z.string().optional(),
    country: z.string().optional(),
  }),
  debug: z.boolean().optional(),
});

const getCustomerProfileSchema = z.object({
  customerProfileId: z.string().min(1),
  debug: z.boolean().optional(),
});

const hostedProfileTokenSchema = z.object({
  customerProfileId: z.string().min(1),
  pageType: z.enum(['manage', 'addPayment', 'editPayment', 'addShipping', 'editShipping']).optional(),
  paymentProfileId: z.string().optional(),
  shippingAddressId: z.string().optional(),
  returnUrl: z.string().optional(),
  cancelUrl: z.string().optional(),
  displayMode: z.enum(['redirect', 'iframe', 'lightbox']).optional(),
  iframeCommunicatorUrl: z.string().optional(),
  debug: z.boolean().optional(),
});
// AcceptCustomer endpoints
export function registerAcceptCustomerRoutes(app) {
  // POST /create-customer-profile
  app.post('/create-customer-profile', async (c) => {
    try {
      const parsed = createCustomerProfileSchema.safeParse(await c.req.json());
      if (!parsed.success) {
        return c.json({ success: false, error: 'Invalid request payload', details: parsed.error.flatten() }, 400);
      }
      const { customerInfo, debug } = parsed.data;
      const apiLoginId = c.env.AUTHORIZE_NET_API_LOGIN_ID;
      const transactionKey = c.env.AUTHORIZE_NET_TRANSACTION_KEY;
      if (!apiLoginId || !transactionKey) {
        return c.json({ success: false, error: 'Authorize.net credentials not configured' }, 500);
      }
      const cimRequest = {
        createCustomerProfileRequest: {
          merchantAuthentication: { name: apiLoginId, transactionKey },
          profile: {
            merchantCustomerId: `cust_${Date.now()}`,
            description: `${customerInfo.firstName} ${customerInfo.lastName}`,
            email: customerInfo.email,
            paymentProfiles: [],
          },
        },
      };
      const resp = await fetch('https://apitest.authorize.net/xml/v1/request.api', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cimRequest),
      });
      const responseData = await safeParseResponse(resp);
      if (responseData.messages?.resultCode !== 'Ok') {
        const errMsg = responseData.messages?.message?.[0]?.text || 'Unknown error';
        return c.json({ success: false, error: `Authorize.net error: ${errMsg}` }, 500);
      }
      const customerProfileId = responseData.customerProfileId;
      // store to D1 if present
      try {
        if (c.env.APT_ANET_INTEGRATION_D1) {
          const insert = `INSERT INTO customer_profiles (email, first_name, last_name, phone, address, city, state, zip_code, country, authorize_net_customer_profile_id, last_used_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
          await c.env.APT_ANET_INTEGRATION_D1.prepare(insert).bind(
            customerInfo.email,
            customerInfo.firstName,
            customerInfo.lastName,
            customerInfo.phone || null,
            customerInfo.address || null,
            customerInfo.city || null,
            customerInfo.state || null,
            customerInfo.zipCode || null,
            customerInfo.country || 'US',
            customerProfileId,
            new Date().toISOString()
          ).run();
        }
      } catch (dbErr) {
        logWarn('accept-customer', 'DB store profile error', { error: String(dbErr) });
      }
      return c.json({ success: true, customerProfileId, debug: debug ? { request: cimRequest, response: responseData } : undefined });
    } catch (err) {
      return c.json({ success: false, error: String(err) }, 500);
    }
  });

  // POST /get-customer-profile
  app.post('/get-customer-profile', async (c) => {
    try {
      const parsed = getCustomerProfileSchema.safeParse(await c.req.json());
      if (!parsed.success) {
        return c.json({ success: false, error: 'Invalid request payload', details: parsed.error.flatten() }, 400);
      }
      const { customerProfileId, debug = false } = parsed.data;
      const apiLoginId = c.env.AUTHORIZE_NET_API_LOGIN_ID;
      const transactionKey = c.env.AUTHORIZE_NET_TRANSACTION_KEY;
      if (!apiLoginId || !transactionKey) return c.json({ success: false, error: 'Authorize.net credentials not configured' }, 500);
      const apiRequest = {
        getCustomerProfileRequest: {
          merchantAuthentication: { name: apiLoginId, transactionKey },
          customerProfileId,
          unmaskExpirationDate: false,
          includeIssuerInfo: true,
        },
      };
      const resp = await fetch('https://apitest.authorize.net/xml/v1/request.api', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(apiRequest)
      });
      const responseData = await safeParseResponse(resp);
      if (responseData.messages?.resultCode === 'Ok' && responseData.profile) {
        const profile = responseData.profile;
        const paymentProfiles = (profile.paymentProfiles || []).map(pp => ({
          customerPaymentProfileId: pp.customerPaymentProfileId,
          cardNumber: pp.payment?.creditCard?.cardNumber || 'N/A',
          cardType: pp.payment?.creditCard?.cardType || 'Unknown',
          expirationDate: pp.payment?.creditCard?.expirationDate || 'XXXX',
          billTo: pp.billTo || null,
        }));
        const shippingAddresses = (profile.shipToList || []).map(addr => ({
          customerAddressId: addr.customerAddressId,
          firstName: addr.firstName,
          lastName: addr.lastName,
          address: addr.address,
          city: addr.city,
          state: addr.state,
          zip: addr.zip,
          country: addr.country,
          phoneNumber: addr.phoneNumber,
        }));
        return c.json({ success: true, profile: { customerProfileId: profile.customerProfileId, merchantCustomerId: profile.merchantCustomerId, description: profile.description, email: profile.email, paymentProfiles, shippingAddresses }, debug: debug ? { request: apiRequest, response: responseData } : undefined });
      }
      const errMsg = responseData.messages?.message?.[0]?.text || 'Failed to fetch customer profile';
      return c.json({ success: false, error: errMsg, debug: debug ? { request: apiRequest, response: responseData } : undefined }, 400);
    } catch (err) {
      return c.json({ success: false, error: String(err) }, 500);
    }
  });

  // POST /get-hosted-profile-token
  app.post('/get-hosted-profile-token', async (c) => {
    try {
      const parsed = hostedProfileTokenSchema.safeParse(await c.req.json());
      if (!parsed.success) {
        return c.json({ success: false, error: 'Invalid request payload', details: parsed.error.flatten() }, 400);
      }
      const { customerProfileId, pageType = 'manage', paymentProfileId, shippingAddressId, returnUrl, cancelUrl, displayMode = 'redirect', iframeCommunicatorUrl, debug = false } = parsed.data;
      const apiLoginId = c.env.AUTHORIZE_NET_API_LOGIN_ID;
      const transactionKey = c.env.AUTHORIZE_NET_TRANSACTION_KEY;
      if (!apiLoginId || !transactionKey) return c.json({ success: false, error: 'Authorize.net credentials not configured' }, 500);
      const referenceId = `ref_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      const finalReturnUrl = returnUrl ? `${returnUrl}${returnUrl.includes('?') ? '&' : '?'}referenceId=${referenceId}` : undefined;
      const finalCancelUrl = cancelUrl ? `${cancelUrl}${cancelUrl.includes('?') ? '&' : '?'}cancelled=true&referenceId=${referenceId}` : undefined;
      const settings = [];
      if (displayMode === 'redirect' && finalReturnUrl) {
        settings.push({ settingName: 'hostedProfileReturnUrl', settingValue: finalReturnUrl });
        settings.push({ settingName: 'hostedProfileReturnUrlText', settingValue: 'Continue' });
      }
      if ((displayMode === 'iframe' || displayMode === 'lightbox') && iframeCommunicatorUrl) {
        settings.push({ settingName: 'hostedProfileIFrameCommunicatorUrl', settingValue: iframeCommunicatorUrl });
      }
      settings.push({ settingName: 'hostedProfilePageBorderVisible', settingValue: displayMode === 'redirect' ? 'true' : 'false' });
      settings.push({ settingName: 'hostedProfileValidationMode', settingValue: 'testMode' });
      const tokenRequest = {
        getHostedProfilePageRequest: {
          merchantAuthentication: { name: apiLoginId, transactionKey },
          customerProfileId,
          hostedProfileSettings: { setting: settings },
        }
      };
      const resp = await fetch('https://apitest.authorize.net/xml/v1/request.api', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(tokenRequest) });
      const responseData = await safeParseResponse(resp);
      if (responseData.messages?.resultCode === 'Ok' && responseData.token) {
        const gatewayUrlMap = { manage: 'https://test.authorize.net/customer/manage', addPayment: 'https://test.authorize.net/customer/addPayment', editPayment: 'https://test.authorize.net/customer/manage', addShipping: 'https://test.authorize.net/customer/addShipping', editShipping: 'https://test.authorize.net/customer/manage' };
        const gatewayUrl = gatewayUrlMap[pageType] || gatewayUrlMap.manage;
        return c.json({ success: true, token: responseData.token, gatewayUrl, referenceId, pageType, displayMode, debug: debug ? { request: tokenRequest, response: responseData, settings } : undefined });
      }
      const errMsg = responseData.messages?.message?.[0]?.text || 'Failed to generate token';
      return c.json({ success: false, error: errMsg, debug: debug ? { request: tokenRequest, response: responseData } : undefined }, 400);
    } catch (err) {
      return c.json({ success: false, error: String(err) }, 500);
    }
  });

  // POST /charge-customer-profile
  app.post('/charge-customer-profile', async (c) => {
    try {
      const { customerProfileId, customerPaymentProfileId, amount, debug } = await c.req.json();
      const apiLoginId = c.env.AUTHORIZE_NET_API_LOGIN_ID;
      const transactionKey = c.env.AUTHORIZE_NET_TRANSACTION_KEY;
      if (!apiLoginId || !transactionKey) return c.json({ success: false, error: 'Authorize.net credentials not configured' }, 500);
      const profileData = { customerProfileId };
      if (customerPaymentProfileId) profileData.paymentProfile = { paymentProfileId: customerPaymentProfileId };
      const transactionRequest = {
        createTransactionRequest: {
          merchantAuthentication: { name: apiLoginId, transactionKey },
          refId: `ref_${Date.now()}`,
          transactionRequest: { transactionType: 'authCaptureTransaction', amount: String(amount), profile: profileData }
        }
      };
      const resp = await fetch('https://apitest.authorize.net/xml/v1/request.api', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(transactionRequest) });
      const responseData = await safeParseResponse(resp);
      if (responseData.messages?.resultCode !== 'Ok') {
        const errMsg = responseData.messages?.message?.[0]?.text || 'Unknown error';
        return c.json({ success: false, error: `Authorize.net error: ${errMsg}` }, 500);
      }
      const tx = responseData.transactionResponse;
      if (tx?.responseCode !== '1') {
        const errMsg = tx?.errors?.[0]?.errorText || 'Transaction declined';
        return c.json({ success: false, error: errMsg }, 400);
      }
      return c.json({ success: true, transactionId: tx.transId, authCode: tx.authCode, accountNumber: tx.accountNumber, accountType: tx.accountType, debug: debug ? { request: transactionRequest, response: responseData } : undefined });
    } catch (err) {
      return c.json({ success: false, error: String(err) }, 500);
    }
  });

  // GET /customer-profiles
  app.get('/customer-profiles', async (c) => {
    try {
      if (c.env.APT_ANET_INTEGRATION_D1) {
        const q = 'SELECT * FROM customer_profiles ORDER BY created_at DESC';
        const res = await c.env.APT_ANET_INTEGRATION_D1.prepare(q).all();
        const rows = res && res.results ? res.results : res;
        return c.json(rows || []);
      }
      return c.json([]);
    } catch (err) {
      console.warn('customer-profiles error', String(err));
      return c.json([], 500);
    }
  });
}
