/** @param {unknown} value @returns {value is Record<string, unknown>} */
export function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * @param {unknown} value
 * @param {number} maxLength
 * @param {boolean} [allowEmpty]
 * @returns {value is string}
 */
export function isBoundedString(value, maxLength, allowEmpty = false) {
  return typeof value === "string"
    && value.length <= maxLength
    && (allowEmpty || value.trim().length > 0);
}

/** @param {unknown} value @returns {value is string} */
export function isEmailAddress(value) {
  return isBoundedString(value, 254)
    && /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value);
}

/**
 * @param {Record<string, unknown>} value
 * @param {readonly string[]} allowedKeys
 * @returns {boolean}
 */
export function hasOnlyKeys(value, allowedKeys) {
  return Object.keys(value).every((key) => allowedKeys.includes(key));
}