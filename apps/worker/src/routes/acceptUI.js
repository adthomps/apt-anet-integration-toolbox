// Import shared safeParseResponse utility if needed for future endpoint implementations
// import { safeParseResponse } from '../utils/safeParseResponse.js';
// AcceptUI endpoints
export function registerAcceptUIRoutes(app) {
  // AcceptUI endpoint (stub)
  app.post('/acceptui', async (c) => {
    // TODO: Implement AcceptUI logic
    return c.json({ success: true, message: 'AcceptUI endpoint (not yet implemented)' });
  });
}
