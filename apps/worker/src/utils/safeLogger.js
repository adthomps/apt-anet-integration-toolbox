const SENSITIVE_KEY_PATTERN = /(password|secret|token|key|authorization|card|pan|cvv|opaque|datavalue)/i;

function redactPrimitive(value) {
  if (typeof value === 'string') return value;
  return value;
}

export function redactForLog(input) {
  if (Array.isArray(input)) {
    return input.map((item) => redactForLog(item));
  }

  if (input && typeof input === 'object') {
    const out = {};
    for (const [key, value] of Object.entries(input)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        out[key] = '[REDACTED]';
      } else {
        out[key] = redactForLog(value);
      }
    }
    return out;
  }

  return redactPrimitive(input);
}

export function isProductionEnv(envName) {
  const env = (envName || '').toLowerCase();
  return env === 'production' || env === 'prod';
}

export function logInfo(scope, message, data) {
  if (typeof data === 'undefined') {
    console.log(`[${scope}] ${message}`);
    return;
  }
  console.log(`[${scope}] ${message}`, redactForLog(data));
}

export function logWarn(scope, message, data) {
  if (typeof data === 'undefined') {
    console.warn(`[${scope}] ${message}`);
    return;
  }
  console.warn(`[${scope}] ${message}`, redactForLog(data));
}

export function logError(scope, message, data) {
  if (typeof data === 'undefined') {
    console.error(`[${scope}] ${message}`);
    return;
  }
  console.error(`[${scope}] ${message}`, redactForLog(data));
}

export function logDebug(scope, message, data, enabled = false) {
  if (!enabled) return;
  if (typeof data === 'undefined') {
    console.log(`[${scope}] ${message}`);
    return;
  }
  console.log(`[${scope}] ${message}`, redactForLog(data));
}
