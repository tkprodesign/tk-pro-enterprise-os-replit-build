/**
 * ============================================================
 * TK Pro Enterprise OS
 * Version: 0.4.0
 * File: Response.gs
 * ============================================================
 *
 * Standardised JSON response factory.
 * All service handlers must use these methods — never build
 * raw JSON strings or ContentService objects directly.
 *
 * Standard envelope:
 * {
 *   "status":    "success" | "error" | "warning",
 *   "code":      <HTTP status integer>,
 *   "message":   <human-readable string>,
 *   "data":      <payload | null>,
 *   "timestamp": <ISO 8601>
 * }
 */

const Response = {

  /**
   * Successful response (HTTP 200).
   *
   * @param {*}      data     - Payload to return.
   * @param {string} message  - Human-readable success message.
   */
  success(data = null, message = "OK") {
    return _build(STATUS.SUCCESS, HTTP.OK, message, data);
  },

  /**
   * Error response.
   *
   * @param {string} message - Error description.
   * @param {number} code    - HTTP status code.
   * @param {*}      [data]  - Optional diagnostic payload.
   */
  error(message = "An error occurred.", code = HTTP.INTERNAL_SERVER_ERROR, data = null) {
    return _build(STATUS.ERROR, code, message, data);
  },

  /**
   * Warning response (HTTP 200 with a warning flag).
   *
   * @param {*}      data     - Payload to return.
   * @param {string} message  - Warning description.
   */
  warning(data = null, message = "Warning.") {
    return _build(STATUS.WARNING, HTTP.OK, message, data);
  },

  /**
   * @deprecated  Use success() — kept for backward compatibility.
   */
  object(status, data, message) {
    const code = status === STATUS.SUCCESS ? HTTP.OK : HTTP.INTERNAL_SERVER_ERROR;
    return _build(status, code, message, data);
  }

};

// ─── Private ─────────────────────────────────────────────────

function _build(status, code, message, data) {
  const envelope = {
    status,
    code,
    message,
    data:      data !== undefined ? data : null,
    timestamp: new Date().toISOString()
  };

  return ContentService
    .createTextOutput(JSON.stringify(envelope))
    .setMimeType(ContentService.MimeType.JSON);
}
