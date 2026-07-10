/**
 * Escapes HTML special characters to prevent XSS attacks.
 * Used by receipt handlers and relay responses to safely render user-provided data.
 * 
 * @param {*} value - The value to escape (coerced to string)
 * @returns {string} HTML-safe escaped string
 */
export function escapeHtml(value) {
    return String(value ?? '-')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}
