const PRODUCTION_ENV_NAMES = new Set(['production', 'prod']);

function normalizeValue(value) {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeFlavor(gatewayFlavor) {
  return normalizeValue(gatewayFlavor)?.toLowerCase() || 'general';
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

function buildCandidates(baseName, setName, flavor) {
  const candidates = [];

  // Preferred new pattern, e.g. AUTHORIZE_NET_API_LOGIN_ID_PROD_VAP / _CAS
  if (flavor === 'vap') {
    candidates.push(`${baseName}_${setName}_VAP`);
  }
  candidates.push(`${baseName}_${setName}`);

  // Legacy hosted route flavor pattern used in this repo.
  if (flavor === 'vap') {
    candidates.push(`VAP_${baseName}`);
  }

  // Legacy single-value fallback.
  candidates.push(baseName);

  return candidates;
}

export function resolveAuthorizeNetCredentials(env, options = {}) {
  const environmentName = options.environmentName || env?.AUTHORIZE_NET_ENVIRONMENT;
  const flavor = normalizeFlavor(options.gatewayFlavor);
  const setName = resolveCredentialSet(environmentName);

  const apiLogin = pickFirst(env, buildCandidates('AUTHORIZE_NET_API_LOGIN_ID', setName, flavor));
  const transaction = pickFirst(env, buildCandidates('AUTHORIZE_NET_TRANSACTION_KEY', setName, flavor));
  const client = pickFirst(env, buildCandidates('AUTHORIZE_NET_CLIENT_KEY', setName, flavor));

  return {
    credentialSet: setName,
    environmentName: normalizeEnvironment(environmentName),
    gatewayFlavor: flavor,
    apiLoginId: apiLogin.value,
    transactionKey: transaction.value,
    clientKey: client.value,
    selectedKeys: {
      apiLoginId: apiLogin.key,
      transactionKey: transaction.key,
      clientKey: client.key,
    },
  };
}

export function getAuthorizeNetApiEndpoint(credentialSet) {
  return credentialSet === 'PROD'
    ? 'https://api2.authorize.net/xml/v1/request.api'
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
