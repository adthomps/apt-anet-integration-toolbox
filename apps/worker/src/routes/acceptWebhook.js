// Import shared safeParseResponse utility if needed for future endpoint implementations
// import { safeParseResponse } from '../utils/safeParseResponse.js';
import { ok } from '../utils/httpResponse.js';
// Accept (Authorize.net) webhook endpoints
export function registerAcceptWebhookRoutes(app) {
  // Stub for Authorize.net Accept webhook endpoint
  app.post('/accept-webhook', async (c) => {
    // TODO: Implement webhook signature verification and event handling
    return ok(c, { message: 'Accept webhook endpoint (stub)' });
  });
}
