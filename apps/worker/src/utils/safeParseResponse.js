// Helper to safely parse JSON responses that may include a leading BOM
export async function safeParseResponse(resp) {
  const text = await resp.text();
  if (!text) return {};
  // Remove byte order mark if present
  const clean = text.replace(/^\uFEFF/, '');
  try {
    return JSON.parse(clean);
  } catch (err) {
    return { parseError: true, raw: clean };
  }
}
