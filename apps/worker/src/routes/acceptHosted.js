// Accept Hosted endpoints

import { safeParseResponse } from '../utils/safeParseResponse.js';
import { z } from 'zod';
import { logWarn } from '../utils/safeLogger.js';
import { fail, ok, validationError } from '../utils/httpResponse.js';
import {
  getAuthorizeNetApiEndpoint,
  getAuthorizeNetHostedPaymentUrl,
  getLegacyCredentialErrorDetails,
  resolveAuthorizeNetCredentials,
} from '../utils/authorizeNetCredentials.js';

const hostedCustomerInfoSchema = z.object({
  email: z.string().email().optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  company: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zipCode: z.string().optional(),
  country: z.string().optional(),
  amount: z.union([z.string().min(1), z.number().positive()]),
});

const acceptHostedRequestSchema = z
  .object({
    gatewayFlavor: z.string().optional(),
    environmentName: z.string().optional(),
    existingCustomerEmail: z.string().email().optional(),
    customerInfo: hostedCustomerInfoSchema.optional(),
    amount: z.union([z.string().min(1), z.number().positive()]).optional(),
    debug: z.boolean().optional(),
    displayMode: z.enum(['redirect', 'iframe', 'lightbox']).optional(),
    returnUrl: z.string().optional(),
    cancelUrl: z.string().optional(),
    iframeCommunicatorUrl: z.string().optional(),
    hostedConfig: z.record(z.any()).optional(),
    createProfile: z.boolean().optional(),
  })
  .superRefine((value, ctx) => {
    const isReturning = Boolean(value.existingCustomerEmail) && !value.customerInfo;
    if (!isReturning && !value.customerInfo) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'customerInfo is required for new customer flow' });
    }
    if (isReturning && typeof value.amount === 'undefined') {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'amount is required for returning customer flow' });
    }
  });

export function registerAcceptHostedRoutes(app) {
  // POST /accept-hosted-token - generate hosted payment token

  app.post('/accept-hosted-token', async (c) => {
    const legacyDetails = getLegacyCredentialErrorDetails(c.env || {});
    if (legacyDetails.legacyKeysDetected.length > 0) {
      return fail(
        c,
        'LEGACY_CREDENTIAL_KEYS_DETECTED',
        'Legacy Authorize.net secret names are configured. Rename them to canonical ANET_*_CAS/PROD names before retrying.',
        500,
        legacyDetails
      );
    }

    try {
      const parsedBody = acceptHostedRequestSchema.safeParse(await c.req.json());
      if (!parsedBody.success) {
        return validationError(c, parsedBody.error.flatten());
      }
      const requestBody = parsedBody.data;
      const flavor = (requestBody?.gatewayFlavor || 'general').toLowerCase();
      const isReturning = requestBody && requestBody.existingCustomerEmail && !requestBody.customerInfo;
      const debug = Boolean(requestBody.debug);
      const displayMode = requestBody.displayMode || 'redirect';
      const iframeCommunicatorUrl = requestBody.iframeCommunicatorUrl;
      const hostedConfig = requestBody.hostedConfig || {};
      const returnOptions = hostedConfig.returnOptions || {};
      const urlTextParam = (typeof returnOptions.urlText === 'string' && returnOptions.urlText.trim().length > 0) ? returnOptions.urlText.trim() : undefined;
      const cancelUrlTextParam = (typeof returnOptions.cancelUrlText === 'string' && returnOptions.cancelUrlText.trim().length > 0) ? returnOptions.cancelUrlText.trim() : undefined;

      const creds = resolveAuthorizeNetCredentials(c.env, {
        environmentName: requestBody?.environmentName || c.env.AUTHORIZE_NET_ENVIRONMENT,
        gatewayFlavor: flavor,
      });
      const apiLoginId = creds.apiLoginId;
      const transactionKey = creds.transactionKey;
      const endpoint = getAuthorizeNetApiEndpoint(creds.credentialSet);
      const hostedPaymentUrl = getAuthorizeNetHostedPaymentUrl(creds.credentialSet);
      if (!apiLoginId || !transactionKey) {
        return fail(c, 'MISSING_CREDENTIALS', 'Authorize.net credentials not configured', 500);
      }

      const referenceId = `${Date.now().toString().slice(-10)}${Math.random().toString(36).substring(2,8)}`;

      // Lookup or store pending payment using D1 (if available)
      let customerProfileId = null;
      let customerProfileData = null;
      try {
        if (isReturning && c.env.APT_ANET_INTEGRATION_D1) {
          const email = requestBody.existingCustomerEmail;
          const q = 'SELECT * FROM customer_profiles WHERE email = ? LIMIT 1';
          const res = await c.env.APT_ANET_INTEGRATION_D1.prepare(q).bind(email).all();
          const rows = res && res.results ? res.results : res;
          if (rows && rows.length > 0 && rows[0].authorize_net_customer_profile_id) {
            customerProfileId = rows[0].authorize_net_customer_profile_id;
            customerProfileData = rows[0];
          } else {
            return fail(c, 'CUSTOMER_PROFILE_NOT_FOUND', 'No customer profile found for this email. Please register as a new customer.', 400);
          }
        }

        // Store pending_payments if DB present
          if (c.env.APT_ANET_INTEGRATION_D1) {
            const insert = 'INSERT INTO pending_payments (reference_id, customer_info, amount, create_profile, status) VALUES (?, ?, ?, ?, ? )';
            const custInfo = isReturning ? JSON.stringify({ existingCustomerEmail: requestBody.existingCustomerEmail }) : JSON.stringify(requestBody.customerInfo || {});
            const amount = isReturning ? requestBody.amount : (requestBody.customerInfo?.amount || 0);
            await c.env.APT_ANET_INTEGRATION_D1.prepare(insert).bind(referenceId, custInfo, amount, isReturning ? 1 : (requestBody.createProfile ? 1 : 0), 'pending').run();
          } else if (c.env.APT_ANET_INTEGRATION_KV) {
            // Fallback to KV for temporary storage
            const key = `pending:${referenceId}`;
            await c.env.APT_ANET_INTEGRATION_KV.put(key, JSON.stringify({ requestBody }), { expirationTtl: 300 });
        }
      } catch (dbErr) {
        logWarn('accept-hosted', 'DB error while persisting pending payment', { error: String(dbErr) });
      }

      // Build transactionRequest similar to original function.
      //
      // IMPORTANT: AnetApiSchema.xsd's transactionRequestType is a strict xsd:sequence —
      // element order in the JSON maps directly to XML element order, and out-of-order
      // elements are rejected with E00003 ("invalid child element ... List of possible
      // elements expected: ..."). The relevant sequence here is roughly:
      //   transactionType, amount, payment, profile, ..., order, lineItems, tax, duty,
      //   shipping, taxExempt, poNumber, customer, billTo, shipTo, ...
      // So `profile` must be set BEFORE `order`, while `customer`/`billTo` must be set
      // AFTER `order`. Do not reorder these assignments without re-checking the schema.
      const amount = isReturning ? requestBody.amount : (requestBody.customerInfo?.amount || 0);
      const transactionRequest = {
        transactionType: 'authCaptureTransaction',
        amount: String(amount),
      };

      if (customerProfileId) {
        transactionRequest.profile = { customerProfileId };
      }

      transactionRequest.order = {
        invoiceNumber: referenceId,
      };

      if (!customerProfileId && requestBody.customerInfo) {
        const ci = requestBody.customerInfo;
        transactionRequest.customer = { email: ci.email };
        transactionRequest.billTo = {
          firstName: ci.firstName,
          lastName: ci.lastName,
          company: ci.company || '',
          address: ci.address,
          city: ci.city,
          state: ci.state,
          zip: ci.zipCode,
          country: ci.country === 'US' ? 'USA' : ci.country,
        };
      }

      // Build hostedPaymentSettings safely — only include URLs that start with http:// or https://
      const settings = [];

      // sanitize input URLs: strip BOM, trim, and validate http(s)
      const stripBOM = (s) => (typeof s === 'string' ? s.replace(/^\uFEFF/, '').trim() : s);
      const safeUrl = (u) => {
        const s = stripBOM(u);
        return (typeof s === 'string' && /^https?:\/\//i.test(s)) ? s : undefined;
      };
      const safeReturnUrlRaw = safeUrl(requestBody.returnUrl);
      const safeCancelUrlRaw = safeUrl(requestBody.cancelUrl);

      // If the URL is localhost, rewrite origin to https://www.authorize.net to rule out localhost validation issues
      const PAGES_ORIGIN = 'https://apt-anet-integration-toolbox.pages.dev';
      const rewriteLocalToAuthorize = (s) => {
        try {
          const parsed = new URL(s);
          if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
            const targetOrigin = PAGES_ORIGIN;
            return `${targetOrigin.replace(/\/$/, '')}${parsed.pathname}${parsed.search}${parsed.hash}`;
          }
          return s;
        } catch (e) {
          return s;
        }
      };

      const safeReturnUrl = safeReturnUrlRaw ? rewriteLocalToAuthorize(safeReturnUrlRaw) : undefined;
      const safeCancelUrl = safeCancelUrlRaw ? rewriteLocalToAuthorize(safeCancelUrlRaw) : undefined;

      // Configure hostedPaymentReturnOptions per docs
      if (displayMode !== 'redirect') {
        // iframe/lightbox: showReceipt=false; urls optional
        const returnOpts = { showReceipt: false };
        if (safeReturnUrl) returnOpts.url = safeReturnUrl;
        if (safeCancelUrl) { returnOpts.cancelUrl = safeCancelUrl; returnOpts.cancelUrlText = cancelUrlTextParam || 'Cancel'; }
        if (urlTextParam) returnOpts.urlText = urlTextParam;
        settings.push({ settingName: 'hostedPaymentReturnOptions', settingValue: JSON.stringify(returnOpts) });
      } else {
        // redirect: showReceipt=true; include url/urlText/cancelUrl/cancelUrlText when provided
        const makeWithRef = (u) => {
          try {
            if (!u) return u;
            const parsed = new URL(u);
            if (!parsed.searchParams.has('referenceId')) parsed.searchParams.set('referenceId', referenceId);
            return parsed.toString();
          } catch (e) { return u; }
        };
        const returnWithRef = safeReturnUrl ? makeWithRef(safeReturnUrl) : undefined;
        const cancelWithRef = safeCancelUrl || undefined;
        const returnOpts = { showReceipt: true };
        if (returnWithRef) { returnOpts.url = returnWithRef; returnOpts.urlText = urlTextParam || 'Continue'; }
        if (cancelWithRef) { returnOpts.cancelUrl = cancelWithRef; returnOpts.cancelUrlText = cancelUrlTextParam || 'Cancel'; }
        settings.push({ settingName: 'hostedPaymentReturnOptions', settingValue: JSON.stringify(returnOpts) });
      }

      // Apply hosted payment UI and behavior options from hostedConfig when provided
      const buttonText = (hostedConfig && typeof hostedConfig.buttonText === 'string' && hostedConfig.buttonText.trim().length > 0) ? hostedConfig.buttonText.trim() : 'Complete Payment';
      settings.push({ settingName: 'hostedPaymentButtonOptions', settingValue: JSON.stringify({ text: buttonText }) });

      // NOTE: hostedPaymentPaymentOptions only supports cardCodeRequired, showCreditCard,
      // and showBankAccount per Authorize.net's schema. A `customerProfileId` property is
      // NOT valid here (it caused E00013 "Property 'customerProfileId' has not been defined
      // and the schema does not allow additional properties") — customer-profile association
      // is handled separately via transactionRequest.profile.customerProfileId above, not a
      // hostedPaymentSettings toggle.
      const payOpts = hostedConfig && hostedConfig.paymentOptions ? hostedConfig.paymentOptions : {};
      settings.push({ settingName: 'hostedPaymentPaymentOptions', settingValue: JSON.stringify({
        cardCodeRequired: !!payOpts.cardCodeRequired,
        showCreditCard: payOpts.showCreditCard !== false,
        showBankAccount: payOpts.showBankAccount !== false,
      }) });

      const billOpts = hostedConfig && hostedConfig.billingAddressOptions ? hostedConfig.billingAddressOptions : {};
      settings.push({ settingName: 'hostedPaymentBillingAddressOptions', settingValue: JSON.stringify({
        show: billOpts.show !== false,
        required: !!billOpts.required,
      }) });

      // Customer options — showEmail/requiredEmail default false, addPaymentProfile defaults true per
      // Authorize.net docs. hostedConfig.customerOptions can override any of the three explicitly.
      const custOpts = hostedConfig && hostedConfig.customerOptions ? hostedConfig.customerOptions : {};
      settings.push({ settingName: 'hostedPaymentCustomerOptions', settingValue: JSON.stringify({
        showEmail: !!custOpts.showEmail,
        requiredEmail: !!custOpts.requiredEmail,
        addPaymentProfile: custOpts.addPaymentProfile !== false,
      }) });

      // Style options: accent color
      if (hostedConfig.headingBgColor && typeof hostedConfig.headingBgColor === 'string' && hostedConfig.headingBgColor.trim().length > 0) {
        settings.push({ settingName: 'hostedPaymentStyleOptions', settingValue: JSON.stringify({ bgColor: hostedConfig.headingBgColor.trim() }) });
      }
      // Security options
      if (hostedConfig.securityOptions && typeof hostedConfig.securityOptions.captcha !== 'undefined') {
        settings.push({ settingName: 'hostedPaymentSecurityOptions', settingValue: JSON.stringify({ captcha: !!hostedConfig.securityOptions.captcha }) });
      }
      // Shipping address options
      if (hostedConfig.shippingAddressOptions) {
        const ship = hostedConfig.shippingAddressOptions;
        settings.push({ settingName: 'hostedPaymentShippingAddressOptions', settingValue: JSON.stringify({ show: !!ship.show, required: !!ship.required }) });
      }
      // Order options (only for redirect receipt)
      if (displayMode === 'redirect' && hostedConfig.orderOptions) {
        const ord = hostedConfig.orderOptions;
        settings.push({ settingName: 'hostedPaymentOrderOptions', settingValue: JSON.stringify({ show: ord.show !== false, merchantName: typeof ord.merchantName === 'string' ? ord.merchantName : undefined }) });
      }
      const safeIframeCommunicatorUrl = safeUrl(iframeCommunicatorUrl);
      if (displayMode !== 'redirect' && safeIframeCommunicatorUrl) settings.push({ settingName: 'hostedPaymentIFrameCommunicatorUrl', settingValue: JSON.stringify({ url: safeIframeCommunicatorUrl }) });

      const tokenRequest = {
        getHostedPaymentPageRequest: {
          merchantAuthentication: { name: apiLoginId, transactionKey },
          refId: referenceId,
          transactionRequest,
          hostedPaymentSettings: { setting: settings }
        }
      };

      // Send request to Authorize.net
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tokenRequest),
      });

      const result = await safeParseResponse(resp);
      const root = result?.getHostedPaymentPageResponse ?? result;

      // Debug output must never carry merchant credentials, on success or failure.
      const redactedTokenRequest = {
        ...tokenRequest,
        getHostedPaymentPageRequest: {
          ...tokenRequest.getHostedPaymentPageRequest,
          merchantAuthentication: { name: '[REDACTED]', transactionKey: '[REDACTED]' },
        },
      };

      if (root?.messages?.resultCode === 'Ok' && typeof root?.token === 'string' && root.token.length > 0) {
        const token = root.token;
        return ok(c, {
          token,
          displayMode,
          gatewayUrl: hostedPaymentUrl,
          // Lets iframe/lightbox flows look up the payment via /payment-status?referenceId=.
          referenceId,
          ...(debug
            ? {
                debug: {
                  request: redactedTokenRequest,
                  response: root,
                  flavor,
                  credentialSet: creds.credentialSet,
                },
              }
            : { flavor }),
        });
      }

      // Build error
      let errorCode = 'UNKNOWN';
      let errorText = 'Failed to generate hosted payment token';
      const messages = root?.messages;
      if (messages?.message && Array.isArray(messages.message)) {
        const nonInfo = messages.message.find(m => typeof m?.code === 'string' && !m.code.startsWith('I'));
        const first = nonInfo || messages.message[0];
        if (first) { errorCode = first.code ?? errorCode; errorText = first.text ?? errorText; }
      }

      return fail(c, 'HOSTED_TOKEN_ERROR', `${errorText}${errorCode ? ` (Code: ${errorCode})` : ''}`, 400, {
        resultCode: messages?.resultCode,
        errorCode,
        errorText,
        ...(debug ? { debug: { request: redactedTokenRequest, response: root } } : {}),
      });

    } catch (error) {
      return fail(c, 'INTERNAL_ERROR', (error && error.message) ? error.message : String(error), 500);
    }
  });
}
