import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Posts a token to a target (page or iframe) by creating a hidden form.
 * Useful for Authorize.net hosted flows that require HTTP POST with token.
 */
export function postTokenToTarget(options: {
  actionUrl: string;
  targetName?: string; // iframe target name; omit for full page
  token: string;
}) {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = options.actionUrl;
  if (options.targetName) form.target = options.targetName;
  form.style.display = "none";

  const input = document.createElement("input");
  input.type = "hidden";
  input.name = "token";
  input.value = options.token;
  form.appendChild(input);

  document.body.appendChild(form);
  // small delay to allow DOM attach
  setTimeout(() => form.submit(), 100);
}

/**
 * Convenience wrapper to post a token directly to a named iframe.
 */
export function postTokenToIframe(targetName: string, actionUrl: string, token: string) {
  return postTokenToTarget({ actionUrl, targetName, token });
}

/**
 * Returns the proper iFrameCommunicator URL.
 * When running locally over HTTP, point to the canonical HTTPS pages domain.
 */
export function getIframeCommunicatorUrl(): string {
  if (typeof window !== "undefined") {
    const origin = window.location.origin || "";
    const isLocal = origin.startsWith("http://localhost") || origin.startsWith("http://127.0.0.1");
    const pagesCanonical = "https://apt-anet-integration-toolbox.pages.dev";
    const base = isLocal ? pagesCanonical : origin;
    return `${base}/iFrameCommunicator.html`;
  }
  return "https://apt-anet-integration-toolbox.pages.dev/iFrameCommunicator.html";
}

/**
 * Normalize debug payloads for DebugPanel usage.
 * Accepts either direct request/response or nested authorizeNetRequest/authorizeNetResponse.
 */
export function mapDebug(input: {
  requestPayload?: any;
  responseData?: any;
  authorizeNetRequest?: any;
  authorizeNetResponse?: any;
} | null | undefined): { request: any; response: any } {
  const request = input?.requestPayload ?? (input as any)?.request ?? input?.authorizeNetRequest ?? null;
  const response = input?.responseData ?? (input as any)?.response ?? input?.authorizeNetResponse ?? null;
  return { request, response };
}

/**
 * Common demo defaults for customer information.
 * Components can map these to their specific field names.
 */
export const DEFAULT_CUSTOMER = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  phone: '555-123-4567',
  address: '123 Main Street',
  city: 'Bellevue',
  state: 'WA',
  zip: '98001',
  amount: '29.99',
};
