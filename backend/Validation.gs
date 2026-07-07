/**
 * ============================================================
 * TK Pro Enterprise OS
 * Version: 0.4.0
 * File: Validation.gs
 * ============================================================
 */

const Validation = {

  /**
   * Throws if a value is missing (null, undefined, or empty string).
   */
  required(value, fieldName = "value") {
    if (value === null || value === undefined || value === "") {
      throw new Error(`${fieldName} is required.`);
    }
    return true;
  },

  /**
   * Throws if a value is not a string.
   */
  string(value, fieldName = "value") {
    if (typeof value !== "string") {
      throw new Error(`${fieldName} must be a string.`);
    }
    return true;
  },

  /**
   * Throws if a value is not an array.
   */
  array(value, fieldName = "value") {
    if (!Array.isArray(value)) {
      throw new Error(`${fieldName} must be an array.`);
    }
    return true;
  },

  /**
   * Throws if a value is not a non-null object.
   */
  object(value, fieldName = "value") {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      throw new Error(`${fieldName} must be an object.`);
    }
    return true;
  },

  /**
   * Throws if an email address is malformed.
   */
  email(value, fieldName = "email") {
    this.required(value, fieldName);
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(value)) {
      throw new Error(`${fieldName} must be a valid email address.`);
    }
    return true;
  },

  /**
   * Throws if a date string cannot be parsed.
   */
  date(value, fieldName = "date") {
    this.required(value, fieldName);
    const d = new Date(value);
    if (isNaN(d.getTime())) {
      throw new Error(`${fieldName} must be a valid date string.`);
    }
    return true;
  },

  /**
   * Throws if value is not one of the allowed enum values.
   */
  oneOf(value, allowed, fieldName = "value") {
    if (!allowed.includes(value)) {
      throw new Error(
        `${fieldName} must be one of: ${allowed.join(", ")}. Received: ${value}`
      );
    }
    return true;
  },

  /**
   * Throws if a number is outside the allowed range.
   */
  range(value, min, max, fieldName = "value") {
    if (typeof value !== "number" || value < min || value > max) {
      throw new Error(`${fieldName} must be a number between ${min} and ${max}.`);
    }
    return true;
  }

};
