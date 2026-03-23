/**
 * @module Services.WhatsappInputValidatorService
 * @description Validation service for WhatsApp user inputs. Defines input limits
 * and provides validation functions for text fields. Layer: application services.
 * Used by Services.WhatsappWebhookService.
 */

// ─── Constants ────────────────────────────────────────────────────────────────

/**
 * Maximum character lengths for WhatsApp user inputs.
 * @constant {Object<string, number>}
 */
export const INPUT_LIMITS = {
  company_name: 100,
  project_name: 100,
  issue_description: 1000,
  ticket_id: 20,
};

// ─── Exported functions ───────────────────────────────────────────────────────

/**
 * Validates a free-text input from the user against length limits.
 * Returns a validation result object with a boolean valid flag and an optional
 * reason string if validation fails.
 *
 * @function validateTextInput
 * @name validateTextInput
 * @memberof module:Services.WhatsappInputValidatorService
 * @param {string|undefined} text Raw message text from WhatsApp.
 * @param {string} field Field name key from INPUT_LIMITS (e.g., "project_name").
 * @returns {{ valid: boolean, reason?: string }} Validation result.
 * Valid reasons: "empty" (missing/blank), "too_long" (exceeds limit).
 *
 * @example
 * validateTextInput("Web App", "project_name");
 * // → { valid: true }
 *
 * @example
 * validateTextInput("", "issue_description");
 * // → { valid: false, reason: "empty" }
 *
 * @example
 * validateTextInput("x".repeat(1001), "issue_description");
 * // → { valid: false, reason: "too_long" }
 */
export const validateTextInput = (text, field) => {
  if (!text || text.trim().length === 0) {
    return { valid: false, reason: "empty" };
  }
  if (text.trim().length > INPUT_LIMITS[field]) {
    return { valid: false, reason: "too_long" };
  }
  return { valid: true };
};
