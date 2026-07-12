const PRODUCTION_ENV_NAMES = new Set(['production', 'prod']);

function normalizeValue(value) {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeEnvironment(environmentName) {
  return normalizeValue(environmentName)?.toLowerCase() || 'sandbox';
}

function resolveCredentialSet(environmentName) {
  return PRODUCTION_ENV_NAMES.has(normalizeEnvironment(environmentName)) ? 'PROD' : 'CAS';
}

function pickFirst(env, keys) {
  for (const key of keys) {
    const value = normalizeValue(env?.[key]);
    if (value) {
      return { key, value };
    }
  }
  return { key: null, value: undefined };
}

function buildCandidates(baseName, setName) {
  if (baseName === 'AUTHORIZE_NET_API_LOGIN_ID') {
    if (setName === 'CAS') {
      return [
        'ANET_API_LOGIN_ID_CAS',
        'ANET__API_LOGIN_ID_CAS',
        'AUTHORIZE_NET_API_LOGIN_ID_CAS',
      ];
    }
    return [
      'ANET__API_LOGIN_ID_PROD',
      'ANET_API_LOGIN_ID_PROD',
      'AUTHORIZE_NET_API_LOGIN_ID_PROD',
    ];
  }

  if (baseName === 'AUTHORIZE_NET_SIGNATURE_KEY') {
    return [
      `ANET__SIGNATURE_KEY_${setName}`,
      `${baseName}_${setName}`,
    ];
  }

  if (baseName === 'AUTHORIZE_NET_TRANSACTION_KEY') {
    return [
      `ANET__TRANSACTION_KEY_${setName}`,
      `${baseName}_${setName}`,
    ];
  }

  if (baseName === 'AUTHORIZE_NET_CLIENT_KEY' || baseName === 'AUTHORIZE_NET_PUBLIC_KEY') {
    return [
      `ANET__PUBLIC_CLIENT_KEY_${setName}`,
      `AUTHORIZE_NET_CLIENT_KEY_${setName}`,
      `AUTHORIZE_NET_PUBLIC_KEY_${setName}`,
    ];
  }

  if (baseName === 'AUTHORIZE_NET_DEFAULT_CUSTOMER_PROFILE_ID') {
    return [
      `ANET__DEFAULT_CUSTOMER_PROFILE_ID_${setName}`,
      `${baseName}_${setName}`,
    ];
  }

  return [`${baseName}_${setName}`];
}

export function resolveAuthorizeNetCredentials(env, options = {}) {
  const environmentName = options.environmentName || env?.AUTHORIZE_NET_ENVIRONMENT;
  const setName = resolveCredentialSet(environmentName);

  const apiLogin = pickFirst(env, buildCandidates('AUTHORIZE_NET_API_LOGIN_ID', setName));
  const signature = pickFirst(env, buildCandidates('AUTHORIZE_NET_SIGNATURE_KEY', setName));
  const transaction = pickFirst(env, buildCandidates('AUTHORIZE_NET_TRANSACTION_KEY', setName));
  const client = pickFirst(env, buildCandidates('AUTHORIZE_NET_CLIENT_KEY', setName));
  const publicKey = pickFirst(env, buildCandidates('AUTHORIZE_NET_PUBLIC_KEY', setName));
  const defaultCustomerProfile = pickFirst(env, buildCandidates('AUTHORIZE_NET_DEFAULT_CUSTOMER_PROFILE_ID', setName));
  const resolvedClientKey = client.value || publicKey.value;
  const resolvedClientKeySource = client.value ? client.key : publicKey.key;

  return {
    credentialSet: setName,
    environmentName: normalizeEnvironment(environmentName),
    gatewayFlavor: 'general',
    apiLoginId: apiLogin.value,
    signatureKey: signature.value,
    transactionKey: transaction.value,
    clientKey: resolvedClientKey,
    publicKey: publicKey.value,
    defaultCustomerProfileId: defaultCustomerProfile.value,
    selectedKeys: {
      apiLoginId: apiLogin.key,
      signatureKey: signature.key,
      transactionKey: transaction.key,
      clientKey: resolvedClientKeySource,
      publicKey: publicKey.key,
      defaultCustomerProfileId: defaultCustomerProfile.key,
    },
  };
}

export function resolveOAuthDemoConfig(env) {
  const oauthState = normalizeValue(env?.AUTHORIZE_NET_OAUTH_STATE) || 'someValue';
  const oauthScope = normalizeValue(env?.AUTHORIZE_NET_OAUTH_SCOPE) || 'read,write';

  const casRedirect = normalizeValue(env?.AUTHORIZE_NET_OAUTH_REDIRECT_URI_CAS)
    || normalizeValue(env?.AUTHORIZE_NET_OAUTH_REDIRECT_URI)
    || 'https://anetoauth.apt-account.workers.dev/';
  const prodRedirect = normalizeValue(env?.AUTHORIZE_NET_OAUTH_REDIRECT_URI_PROD)
    || normalizeValue(env?.AUTHORIZE_NET_OAUTH_REDIRECT_URI)
    || casRedirect;

  const resellerCas = normalizeValue(env?.AUTHORIZE_NET_OAUTH_RESELLER_ID_CAS)
    || normalizeValue(env?.AUTHORIZE_NET_OAUTH_RESELLER_ID)
    || '14584';
  const resellerProd = normalizeValue(env?.AUTHORIZE_NET_OAUTH_RESELLER_ID_PROD)
    || normalizeValue(env?.AUTHORIZE_NET_OAUTH_RESELLER_ID)
    || resellerCas;

  return {
    state: oauthState,
    scope: oauthScope,
    sandbox: {
      authorizeBase: 'https://sandbox.authorize.net/oauth/authorize',
      signUpBase: 'https://sandbox.authorize.net/signUpNow',
      isvClientId: normalizeValue(env?.AUTHORIZE_NET_OAUTH_CLIENT_ID_CAS)
        || normalizeValue(env?.AUTHORIZE_NET_OAUTH_CLIENT_ID)
        || '-DFnckuNsv',
      techPartnerClientId: normalizeValue(env?.AUTHORIZE_NET_OAUTH_TECH_PARTNER_CLIENT_ID_CAS)
        || normalizeValue(env?.AUTHORIZE_NET_OAUTH_TECH_PARTNER_CLIENT_ID)
        || 'GHB4Lv0W4T',
      redirectUri: casRedirect,
      resellerId: resellerCas,
      profileTypeAllInOne: '2',
      profileTypeGatewayOnly: '1',
    },
    production: {
      authorizeBase: 'https://account.authorize.net/oauth/authorize',
      signUpBase: 'https://account.authorize.net/signUpNow',
      isvClientId: normalizeValue(env?.AUTHORIZE_NET_OAUTH_CLIENT_ID_PROD)
        || normalizeValue(env?.AUTHORIZE_NET_OAUTH_CLIENT_ID)
        || '-DFnckuNsv',
      techPartnerClientId: normalizeValue(env?.AUTHORIZE_NET_OAUTH_TECH_PARTNER_CLIENT_ID_PROD)
        || normalizeValue(env?.AUTHORIZE_NET_OAUTH_TECH_PARTNER_CLIENT_ID)
        || 'GHB4Lv0W4T',
      redirectUri: prodRedirect,
      resellerId: resellerProd,
      profileTypeAllInOne: '2',
      profileTypeGatewayOnly: '1',
    },
  };
}

export function getAuthorizeNetApiEndpoint(credentialSet) {
  return credentialSet === 'PROD'
    ? 'https://api.authorize.net/xml/v1/request.api'
    : 'https://apitest.authorize.net/xml/v1/request.api';
}

export function getAuthorizeNetJsUrl(credentialSet) {
  return credentialSet === 'PROD' ? 'https://js.authorize.net' : 'https://jstest.authorize.net';
}

export function getAuthorizeNetHostedPaymentUrl(credentialSet) {
  return credentialSet === 'PROD'
    ? 'https://accept.authorize.net/payment/payment'
    : 'https://test.authorize.net/payment/payment';
}
