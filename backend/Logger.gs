/**
 * ============================================================
 * TK Pro Enterprise OS
 * Version: 0.4.0
 * File: Logger.gs
 * ============================================================
 *
 * Structured JSON logger for Google Apps Script.
 * Writes to the Apps Script Stackdriver log (Logger.log).
 * All output is a single JSON line per entry for easy parsing.
 */

const LoggerService = {

  /**
   * Log an informational message.
   *
   * @param {string} message
   * @param {*}      [data]
   */
  info(message, data = null) {
    if (!CONFIG.LOGGING) return;
    _write("INFO", message, data);
  },

  /**
   * Log a warning message.
   *
   * @param {string} message
   * @param {*}      [data]
   */
  warning(message, data = null) {
    if (!CONFIG.LOGGING) return;
    _write("WARNING", message, data);
  },

  /**
   * Log an error message.
   *
   * @param {string}       message
   * @param {Error|string} [error]
   */
  error(message, error = null) {
    // Always log errors regardless of CONFIG.LOGGING
    _write("ERROR", message, {
      error: error ? String(error) : null
    });
  },

  /**
   * Log a debug message — only emitted when CONFIG.DEBUG is true.
   *
   * @param {string} message
   * @param {*}      [data]
   */
  debug(message, data = null) {
    if (!CONFIG.DEBUG) return;
    _write("DEBUG", message, data);
  }

};

// ─── Private ─────────────────────────────────────────────────

function _write(level, message, data) {
  const entry = {
    level,
    timestamp: new Date().toISOString(),
    message,
    data:      data !== undefined ? data : null
  };
  Logger.log(JSON.stringify(entry));
}
