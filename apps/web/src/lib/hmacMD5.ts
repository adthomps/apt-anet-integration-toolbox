// This file provides a wrapper for the legacy HMAC-MD5 fingerprint function from the global script.
// It is used to allow TypeScript/React code to call the legacy function loaded via <script> in public/index.html.

// If the global function is not available, this will throw an error.
export function hmacMD5(key: string, data: string): string {
  if (typeof window !== 'undefined' && typeof (window as any).hmac_md5 === 'function') {
    return (window as any).hmac_md5(key, data);
  }
  throw new Error('Legacy hmac_md5 function is not loaded. Ensure slinklib.js is loaded in public/index.html.');
}
