/**
 * Returns the correct iFrameCommunicator URL for the current environment.
 * Supports local, preview, and production environments.
 *
 * Usage:
 *   const communicatorUrl = getIframeCommunicatorUrl();
 *   // Use communicatorUrl as the src for your iframe or lightbox
 */
export function getIframeCommunicatorUrl(): string {
  // You can enhance this logic as needed for your environments
  const { hostname, protocol } = window.location;
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    // Local dev: served from /public
    return `${protocol}//${hostname}:5173/iFrameCommunicator.html`;
  }
  // Example: handle preview or custom domains if needed
  // if (hostname.endsWith('.vercel.app')) { ... }

  // Production: served from root of deployed site
  return `${protocol}//${hostname}/iFrameCommunicator.html`;
}
