// Import shared safeParseResponse utility if needed for future endpoint implementations
// import { safeParseResponse } from '../utils/safeParseResponse.js';
import { ok } from '../utils/httpResponse.js';
// AcceptUI endpoints
export function registerAcceptUIRoutes(app) {
  // AcceptUI endpoint (stub)
  app.post('/acceptui', async (c) => {
    // TODO: Implement AcceptUI logic
    return ok(c, { message: 'AcceptUI endpoint (not yet implemented)' });
  });
}
