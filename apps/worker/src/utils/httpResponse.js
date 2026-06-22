export function ok(c, data = {}, status = 200) {
  return c.json({ success: true, data }, status);
}

export function fail(c, code, message, status = 500, details) {
  const error = { code, message };
  if (typeof details !== 'undefined') {
    error.details = details;
  }
  return c.json({ success: false, error }, status);
}

export function validationError(c, details, message = 'Invalid request payload') {
  return fail(c, 'VALIDATION_ERROR', message, 400, details);
}
