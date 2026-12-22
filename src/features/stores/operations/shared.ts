/** Shared low-level helpers for store feature operations. */

export const isValidId = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

export const isConstraintError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "name" in error &&
  error.name === "ConstraintError";
