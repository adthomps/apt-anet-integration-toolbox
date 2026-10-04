// Messages from Authorize.net hosted forms (Accept Hosted, Accept Customer), relayed by
// /iFrameCommunicator.html. The hosted form sends query-string text, for example:
//   action=resizeWindow&width=698&height=697
//   action=cancel
//   action=successfulSave
//   action=transactResponse&response={"transId":"...","responseCode":"1",...}
// Browser messages are claims, not payment evidence: callers must confirm outcomes server-side.

export type HostedMessage =
  | { action: 'resizeWindow'; width?: number; height?: number }
  | { action: 'cancel' }
  | { action: 'successfulSave' }
  | { action: 'transactResponse'; transId?: string; responseCode?: string; refId?: string };

const RESPONSE_MARKER = 'response=';

function positiveNumber(value: string | null): number | undefined {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function parseTransactResponse(text: string): HostedMessage {
  // The response JSON is the last parameter and may contain '&', so take everything after it
  // rather than splitting the string.
  const start = text.indexOf(RESPONSE_MARKER);
  const raw = start >= 0 ? text.slice(start + RESPONSE_MARKER.length) : '';
  let payload: Record<string, unknown> = {};
  for (const candidate of [raw, safeDecode(raw)]) {
    try {
      const parsed = JSON.parse(candidate);
      if (parsed && typeof parsed === 'object') {
        payload = parsed as Record<string, unknown>;
        break;
      }
    } catch {
      // try the next form
    }
  }

  // Allowlist identifiers only; never keep card, customer, or message text from the browser.
  const transId = typeof payload.transId === 'string' && /^\d{1,30}$/.test(payload.transId) && payload.transId !== '0'
    ? payload.transId
    : undefined;
  const responseCode = typeof payload.responseCode === 'string' && /^[1-4]$/.test(payload.responseCode)
    ? payload.responseCode
    : undefined;
  const refId = typeof payload.refId === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(payload.refId)
    ? payload.refId
    : undefined;
  return { action: 'transactResponse', transId, responseCode, refId };
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** Parses a hosted-form message. Returns null for anything that is not a recognised action. */
export function parseHostedMessage(data: unknown): HostedMessage | null {
  if (typeof data !== 'string' || data.length === 0 || data.length > 20000) return null;
  const text = data.startsWith('#') ? data.slice(1) : data;
  const actionMatch = /^action=([A-Za-z]+)/.exec(text);
  if (!actionMatch) return null;

  switch (actionMatch[1]) {
    case 'resizeWindow': {
      const params = new URLSearchParams(text);
      return {
        action: 'resizeWindow',
        width: positiveNumber(params.get('width')),
        height: positiveNumber(params.get('height')),
      };
    }
    case 'cancel':
      return { action: 'cancel' };
    case 'successfulSave':
      return { action: 'successfulSave' };
    case 'transactResponse':
      return parseTransactResponse(text);
    default:
      return null;
  }
}

/**
 * True when a message was relayed by our own iFrameCommunicator from inside one of our hosted
 * payment iframes: same origin as this page, and sent by a window nested in one of the frames.
 */
export function isFromHostedFrame(
  event: Pick<MessageEvent, 'origin' | 'source'>,
  frames: Array<HTMLIFrameElement | null | undefined>,
  expectedOrigin: string = window.location.origin,
): boolean {
  if (event.origin !== expectedOrigin || !event.source) return false;
  const source = event.source as Window;
  return frames.some((frame) => {
    const frameWindow = frame?.contentWindow;
    if (!frameWindow) return false;
    try {
      return source === frameWindow || source.parent === frameWindow;
    } catch {
      return false;
    }
  });
}
