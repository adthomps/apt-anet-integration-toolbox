
// -----------------------------------------------------------------------------
// sha.modern.js - Modern SHA-256/SHA-512 and HMAC using Web Crypto API
// -----------------------------------------------------------------------------
// Exports async functions: sha256, sha512, hmacSHA256, hmacSHA512
// Usage: await sha256('message'), await hmacSHA256('key', 'message')

/**
 * Hashes a string with SHA-256 and returns a hex string.
 * @param {string} str - Input string to hash
 * @returns {Promise<string>} Hex string of SHA-256 hash
 */
async function sha256(str) {
  const buf = new TextEncoder().encode(str);
  const hash = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Hashes a string with SHA-512 and returns a hex string.
 * @param {string} str - Input string to hash
 * @returns {Promise<string>} Hex string of SHA-512 hash
 */
async function sha512(str) {
  const buf = new TextEncoder().encode(str);
  const hash = await crypto.subtle.digest('SHA-512', buf);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Computes HMAC-SHA256 for a given key and message, returns hex string.
 * @param {string} key - Secret key
 * @param {string} message - Message to sign
 * @returns {Promise<string>} Hex string of HMAC-SHA256
 */
async function hmacSHA256(key, message) {
  const enc = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    'raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(message));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Computes HMAC-SHA512 for a given key and message, returns hex string.
 * @param {string} key - Secret key
 * @param {string} message - Message to sign
 * @returns {Promise<string>} Hex string of HMAC-SHA512
 */
async function hmacSHA512(key, message) {
  const enc = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    'raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-512' }, false, ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(message));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('');
}

// Export to window for legacy compatibility
if (typeof window !== 'undefined') {
  window.sha256 = sha256;
  window.sha512 = sha512;
  window.hmacSHA256 = hmacSHA256;
  window.hmacSHA512 = hmacSHA512;
}
