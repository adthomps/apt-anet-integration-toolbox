const PRODUCTION_ENV_NAMES = new Set(['production', 'prod']);

export const CANONICAL_ANET_SECRET_NAMES = [
  'ANET_API_LOGIN_ID_CAS',
  'ANET_TRANSACTION_KEY_CAS',
  'ANET_PUBLIC_CLIENT_KEY_CAS',
  'ANET_SIGNATURE_KEY_CAS',
  'ANET_API_LOGIN_ID_PROD',
  'ANET_TRANSACTION_KEY_PROD',
  'ANET_PUBLIC_CLIENT_KEY_PROD',
  'ANET_SIGNATURE_KEY_PROD',
];

const LEGACY_ANET_SECRET_NAME_MAP = {
  ANET__API_LOGIN_ID_CAS: 'ANET_API_LOGIN_ID_CAS',
  ANET__API_LOGIN_ID_PROD: 'ANET_API_LOGIN_ID_PROD',
  ANET_API_LOGIN_ID: 'ANET_API_LOGIN_ID_CAS or ANET_API_LOGIN_ID_PROD',
  ANET__API_LOGIN_ID: 'ANET_API_LOGIN_ID_CAS or ANET_API_LOGIN_ID_PROD',
  AUTHORIZE_NET_API_LOGIN_ID_CAS: 'ANET_API_LOGIN_ID_CAS',
  AUTHORIZE_NET_API_LOGIN_ID_PROD: 'ANET_API_LOGIN_ID_PROD',
  AUTHORIZE_NET_API_LOGIN_ID: 'ANET_API_LOGIN_ID_CAS or ANET_API_LOGIN_ID_PROD',
  ANET__TRANSACTION_KEY_CAS: 'ANET_TRANSACTION_KEY_CAS',
  ANET__TRANSACTION_KEY_PROD: 'ANET_TRANSACTION_KEY_PROD',
  ANET_TRANSACTION_KEY: 'ANET_TRANSACTION_KEY_CAS or ANET_TRANSACTION_KEY_PROD',
  ANET__TRANSACTION_KEY: 'ANET_TRANSACTION_KEY_CAS or ANET_TRANSACTION_KEY_PROD',
  AUTHORIZE_NET_TRANSACTION_KEY_CAS: 'ANET_TRANSACTION_KEY_CAS',
  AUTHORIZE_NET_TRANSACTION_KEY_PROD: 'ANET_TRANSACTION_KEY_PROD',
  AUTHORIZE_NET_TRANSACTION_KEY: 'ANET_TRANSACTION_KEY_CAS or ANET_TRANSACTION_KEY_PROD',
  ANET__PUBLIC_CLIENT_KEY_CAS: 'ANET_PUBLIC_CLIENT_KEY_CAS',
  ANET__PUBLIC_CLIENT_KEY_PROD: 'ANET_PUBLIC_CLIENT_KEY_PROD',
  ANET_PUBLIC_CLIENT_KEY: 'ANET_PUBLIC_CLIENT_KEY_CAS or ANET_PUBLIC_CLIENT_KEY_PROD',
  ANET__PUBLIC_CLIENT_KEY: 'ANET_PUBLIC_CLIENT_KEY_CAS or ANET_PUBLIC_CLIENT_KEY_PROD',
  ANET_CLIENT_KEY_CAS: 'ANET_PUBLIC_CLIENT_KEY_CAS',
  ANET_CLIENT_KEY_PROD: 'ANET_PUBLIC_CLIENT_KEY_PROD',
  ANET__CLIENT_KEY_CAS: 'ANET_PUBLIC_CLIENT_KEY_CAS',
  ANET__CLIENT_KEY_PROD: 'ANET_PUBLIC_CLIENT_KEY_PROD',
  ANET_CLIENT_KEY: 'ANET_PUBLIC_CLIENT_KEY_CAS or ANET_PUBLIC_CLIENT_KEY_PROD',
  ANET__CLIENT_KEY: 'ANET_PUBLIC_CLIENT_KEY_CAS or ANET_PUBLIC_CLIENT_KEY_PROD',
  AUTHORIZE_NET_CLIENT_KEY_CAS: 'ANET_PUBLIC_CLIENT_KEY_CAS',
  AUTHORIZE_NET_CLIENT_KEY_PROD: 'ANET_PUBLIC_CLIENT_KEY_PROD',
  AUTHORIZE_NET_CLIENT_KEY: 'ANET_PUBLIC_CLIENT_KEY_CAS or ANET_PUBLIC_CLIENT_KEY_PROD',
  AUTHORIZE_NET_PUBLIC_KEY_CAS: 'ANET_PUBLIC_CLIENT_KEY_CAS',
  AUTHORIZE_NET_PUBLIC_KEY_PROD: 'ANET_PUBLIC_CLIENT_KEY_PROD',
  AUTHORIZE_NET_PUBLIC_KEY: 'ANET_PUBLIC_CLIENT_KEY_CAS or ANET_PUBLIC_CLIENT_KEY_PROD',
  ANET__SIGNATURE_KEY_CAS: 'ANET_SIGNATURE_KEY_CAS',
  ANET__SIGNATURE_KEY_PROD: 'ANET_SIGNATURE_KEY_PROD',
  ANET_SIGNATURE_KEY: 'ANET_SIGNATURE_KEY_CAS or ANET_SIGNATURE_KEY_PROD',
  ANET__SIGNATURE_KEY: 'ANET_SIGNATURE_KEY_CAS or ANET_SIGNATURE_KEY_PROD',
  AUTHORIZE_NET_SIGNATURE_KEY_CAS: 'ANET_SIGNATURE_KEY_CAS',
  AUTHORIZE_NET_SIGNATURE_KEY_PROD: 'ANET_SIGNATURE_KEY_PROD',
  AUTHORIZE_NET_SIGNATURE_KEY: 'ANET_SIGNATURE_KEY_CAS or ANET_SIGNATURE_KEY_PROD',
  WEBHOOK_SIGNATURE_KEY: 'ANET_SIGNATURE_KEY_CAS or ANET_SIGNATURE_KEY_PROD',
};

function normalizeValue(value) {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeEnvironment(environmentName) {
  return normalizeValue(environmentName)?.toLowerCase() || 'sandbox';
}

export function detectLegacyCredentialKeys(env) {
  return Object.entries(LEGACY_ANET_SECRET_NAME_MAP)
    .filter(([key]) => normalizeValue(env?.[key]))
    .map(([key, replacement]) => ({ key, replacement }));
}

export function getLegacyCredentialErrorDetails(env) {
  return {
    legacyKeysDetected: detectLegacyCredentialKeys(env),
    canonicalSecretNames: CANONICAL_ANET_SECRET_NAMES,
    migrationGuide: 'Use only ANET_*_CAS and ANET_*_PROD secret names. Legacy aliases are rejected in this release.',
  };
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
        'ANET_API_LOGIN_ID',
        'ANET__API_LOGIN_ID',
        'AUTHORIZE_NET_API_LOGIN_ID_CAS',
      ];
    }
    return [
      'ANET_API_LOGIN_ID_PROD',
      'ANET__API_LOGIN_ID_PROD',
      'ANET_API_LOGIN_ID',
      'ANET__API_LOGIN_ID',
      'AUTHORIZE_NET_API_LOGIN_ID_PROD',
    ];
  }

  if (baseName === 'AUTHORIZE_NET_SIGNATURE_KEY') {
    return [
      `ANET_SIGNATURE_KEY_${setName}`,
      `ANET__SIGNATURE_KEY_${setName}`,
      'ANET_SIGNATURE_KEY',
      'ANET__SIGNATURE_KEY',
      `${baseName}_${setName}`,
    ];
  }

  if (baseName === 'AUTHORIZE_NET_TRANSACTION_KEY') {
    return [
      `ANET_TRANSACTION_KEY_${setName}`,
      `ANET__TRANSACTION_KEY_${setName}`,
      'ANET_TRANSACTION_KEY',
      'ANET__TRANSACTION_KEY',
      `${baseName}_${setName}`,
    ];
  }

  if (baseName === 'AUTHORIZE_NET_CLIENT_KEY' || baseName === 'AUTHORIZE_NET_PUBLIC_KEY') {
    return [
      `ANET_PUBLIC_CLIENT_KEY_${setName}`,
      `ANET__PUBLIC_CLIENT_KEY_${setName}`,
      'ANET_PUBLIC_CLIENT_KEY',
      'ANET__PUBLIC_CLIENT_KEY',
      `ANET__CLIENT_KEY_${setName}`,
      `ANET_CLIENT_KEY_${setName}`,
      'ANET__CLIENT_KEY',
      'ANET_CLIENT_KEY',
      `AUTHORIZE_NET_CLIENT_KEY_${setName}`,
      `AUTHORIZE_NET_PUBLIC_KEY_${setName}`,
    ];
  }

  if (baseName === 'AUTHORIZE_NET_DEFAULT_CUSTOMER_PROFILE_ID') {
    return [
      `ANET_DEFAULT_CUSTOMER_PROFILE_ID_${setName}`,
      `ANET__DEFAULT_CUSTOMER_PROFILE_ID_${setName}`,
      'ANET_DEFAULT_CUSTOMER_PROFILE_ID',
      'ANET__DEFAULT_CUSTOMER_PROFILE_ID',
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
  const distinctPublicKeySource = publicKey.key && publicKey.key !== resolvedClientKeySource ? publicKey.key : null;
  const distinctPublicKeyValue = distinctPublicKeySource ? publicKey.value : undefined;

  return {
    credentialSet: setName,
    environmentName: normalizeEnvironment(environmentName),
    gatewayFlavor: 'general',
    apiLoginId: apiLogin.value,
    signatureKey: signature.value,
    transactionKey: transaction.value,
    clientKey: resolvedClientKey,
    publicKey: distinctPublicKeyValue,
    defaultCustomerProfileId: defaultCustomerProfile.value,
    selectedKeys: {
      apiLoginId: apiLogin.key,
      signatureKey: signature.key,
      transactionKey: transaction.key,
      clientKey: resolvedClientKeySource,
      publicKey: distinctPublicKeySource,
      defaultCustomerProfileId: defaultCustomerProfile.key,
    },
  };
}

// Gathers every configured Authorize.net webhook signature key (CAS and PROD),
// regardless of which credential set this deployment's AUTHORIZE_NET_ENVIRONMENT
// is pinned to. Used when one Worker URL is shared by both Authorize.net sandbox
// and production dashboards, so an incoming delivery can be verified against
// whichever key actually signed it.
export function resolveWebhookSignatureKeys(env) {
  const casKey = pickFirst(env, buildCandidates('AUTHORIZE_NET_SIGNATURE_KEY', 'CAS'));
  const prodKey = pickFirst(env, buildCandidates('AUTHORIZE_NET_SIGNATURE_KEY', 'PROD'));
  const legacy = normalizeValue(env?.WEBHOOK_SIGNATURE_KEY);

  const candidates = [];
  if (prodKey.value) candidates.push({ label: 'PROD', key: prodKey.value });
  if (casKey.value) candidates.push({ label: 'CAS', key: casKey.value });
  if (legacy && !candidates.some((c) => c.key === legacy)) {
    candidates.push({ label: 'LEGACY', key: legacy });
  }

  return candidates;
}

// Gathers both configured API login IDs (CAS and PROD) so an incoming
// delivery that carries an x_login field (e.g. Silent Post, which has no
// signature header to verify) can be matched back to whichever credential
// set actually submitted it.
export function resolveApiLoginIds(env) {
  const cas = pickFirst(env, buildCandidates('AUTHORIZE_NET_API_LOGIN_ID', 'CAS'));
  const prod = pickFirst(env, buildCandidates('AUTHORIZE_NET_API_LOGIN_ID', 'PROD'));
  return { CAS: cas.value || null, PROD: prod.value || null };
}

// Matches a Silent Post payload's x_login field against the configured CAS
// and PROD API login IDs. Returns 'CAS', 'PROD', or null if it doesn't match
// either (e.g. neither is configured, or the field is missing).
export function matchCredentialSetByApiLoginId(env, apiLoginId) {
  const value = normalizeValue(apiLoginId);
  if (!value) return null;
  const { CAS, PROD } = resolveApiLoginIds(env);
  if (PROD && value === PROD) return 'PROD';
  if (CAS && value === CAS) return 'CAS';
  return null;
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
