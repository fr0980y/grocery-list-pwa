/** Shared low-level helpers for store feature operations. */

export const isValidId = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

export const isConstraintError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "name" in error &&
  error.name === "ConstraintError";

/**
 * Validates the current counter used to allocate shopping-list entry additions.
 *
 * @param value Persisted nextAddSequence candidate.
 * @returns True only when the value is a positive safe integer below
 * Number.MAX_SAFE_INTEGER, allowing a safe increment after allocation.
 */
export const isValidNextAddSequence = (value: unknown): value is number =>
  typeof value === "number" &&
  Number.isSafeInteger(value) &&
  value > 0 &&
  value < Number.MAX_SAFE_INTEGER;
