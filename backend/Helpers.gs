/**
 * ============================================================
 * TK Pro Enterprise OS
 * Version: 0.4.0
 * File: Helpers.gs
 * ============================================================
 */

const Helpers = {

  /** Returns current UTC timestamp as ISO 8601 string. */
  now() {
    return new Date().toISOString();
  },

  /** Generates a UUID v4 string. */
  generateId() {
    return Utilities.getUuid();
  },

  /** Safely parses JSON; returns null on failure. */
  parseJson(text) {
    try {
      return JSON.parse(text);
    } catch (_) {
      return null;
    }
  },

  /** Pretty-prints a value as indented JSON. */
  stringify(data) {
    return JSON.stringify(data, null, 2);
  },

  /** Returns true if the value is empty (null, undefined, "", [], {}). */
  isEmpty(value) {
    if (value === null || value === undefined || value === "") return true;
    if (Array.isArray(value))                                   return value.length === 0;
    if (typeof value === "object")                              return Object.keys(value).length === 0;
    return false;
  },

  /** Clamps a number between min and max. */
  clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  },

  /**
   * Truncates a string to maxLength, appending "…" if truncated.
   */
  truncate(str, maxLength = 100) {
    if (!str || str.length <= maxLength) return str;
    return str.slice(0, maxLength - 1) + "…";
  },

  /**
   * Converts a flat object into a URL query string.
   * e.g. { a: 1, b: "x" } → "a=1&b=x"
   */
  toQueryString(params = {}) {
    return Object.entries(params)
      .filter(([, v]) => v !== null && v !== undefined)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join("&");
  }

};
