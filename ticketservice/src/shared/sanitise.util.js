/**
 * @module Shared.Utils.SanitiseUtil
 * @description Input sanitisation utility for inbound customer WhatsApp messages.
 * Redacts sensitive PII and credential patterns before any text is stored in
 * Redis, PostgreSQL, or forwarded to the LLM. Layer: shared utils.
 * Depends on no external modules. Used by Application.Services.WhatsappWebhookService.
 */

/**
 * Ordered list of redaction rules applied sequentially to inbound text.
 * Each rule targets a distinct category of sensitive customer data.
 * @private
 * @type {Array<{name: string, pattern: RegExp, replacement: string}>}
 */
const REDACTION_RULES = [
  {
    // JWT tokens — three base64url segments separated by dots.
    // Customers may copy an error URL or page source containing a token.
    name: "jwt-token",
    pattern: /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,
    replacement: "[REDACTED-TOKEN]",
  },
  {
    // URLs with embedded credentials — scheme://user:pass@host
    name: "url-credentials",
    pattern: /\b\w+:\/\/[^@\s]+:[^@\s]+@[^\s]+/gi,
    replacement: "[REDACTED-CREDENTIALS]",
  },
  {
    // Indian PAN number — 5 alpha, 4 digits, 1 alpha (e.g. ABCDE1234F)
    name: "pan",
    pattern: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g,
    replacement: "[REDACTED-PAN]",
  },
  {
    // Indian Aadhaar — 12 digits in groups of 4 separated by spaces
    name: "aadhaar",
    pattern: /\b\d{4}\s\d{4}\s\d{4}\b/g,
    replacement: "[REDACTED-AADHAAR]",
  },
  {
    // 16-digit payment card number — groups of 4 with optional spaces or dashes
    name: "card-number",
    pattern: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g,
    replacement: "[REDACTED-CARD]",
  },
  {
    // IFSC code — 4 alpha, literal 0, 6 alphanumeric (e.g. SBIN0001234)
    name: "ifsc",
    pattern: /\b[A-Z]{4}0[A-Z0-9]{6}\b/g,
    replacement: "[REDACTED-IFSC]",
  },
  {
    // OTP or PIN mentioned by keyword — "OTP is 482910", "PIN: 1234"
    name: "otp-pin",
    pattern: /\b(otp|pin)\s*(is|:)?\s*\d{4,8}\b/gi,
    replacement: "[REDACTED-OTP]",
  },
  {
    // CVV / CVC mentioned by keyword — "CVV is 123", "cvc: 4567"
    name: "cvv",
    pattern: /\b(cvv|cvc)\s*(is|:)?\s*\d{3,4}\b/gi,
    replacement: "[REDACTED-CVV]",
  },
  {
    // Password mentioned by phrase — "my password is abc", "password: secret"
    name: "password",
    pattern: /(my\s+)?password\s*(is|:)?\s*\S+/gi,
    replacement: "[REDACTED-PASSWORD]",
  },
];

/**
 * Sanitises a customer message by redacting all known sensitive data patterns.
 * Applied to every inbound WhatsApp message before storage or LLM forwarding.
 * Rules are applied in order; earlier rules take priority on overlapping matches.
 * Returns the original string if input is not a non-empty string.
 *
 * @function sanitiseInput
 * @name sanitiseInput
 * @memberof module:Shared.Utils.SanitiseUtil
 * @param {string} text Raw inbound message text from the customer.
 * @returns {string} Sanitised text with sensitive patterns replaced by redaction tokens.
 *
 * @example
 * sanitiseInput("my pan is ABCDE1234F and OTP is 482910");
 * // → "my pan is [REDACTED-PAN] and OTP is [REDACTED-OTP]"
 *
 * @example
 * sanitiseInput("login is broken on checkout page");
 * // → "login is broken on checkout page"  (no sensitive data — unchanged)
 */
export const sanitiseInput = (text) => {
  if (typeof text !== "string" || text.trim() === "") return text;

  let sanitised = text;

  for (const rule of REDACTION_RULES) {
    sanitised = sanitised.replace(rule.pattern, rule.replacement);
  }

  return sanitised;
};
