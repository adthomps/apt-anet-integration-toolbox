export function createApiError(code: string, message: string) {
  return { success: false as const, error: { code, message } };
}
