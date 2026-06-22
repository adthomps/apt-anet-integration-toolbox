// Import shared safeParseResponse utility if needed for future endpoint implementations
// import { safeParseResponse } from '../utils/safeParseResponse.js';
import { ok } from '../utils/httpResponse.js';
// AcceptJS endpoints
export function registerAcceptJSRoutes(app) {
  // AcceptJS endpoint (stub)
  app.post('/acceptjs', async (c) => {
    // TODO: Implement AcceptJS logic
    return ok(c, { message: 'AcceptJS endpoint (not yet implemented)' });
  });
}
