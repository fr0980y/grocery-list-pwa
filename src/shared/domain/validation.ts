import { GROCERY_CATEGORIES, SHOPPING_DEPARTMENTS } from "./constants";
import type { Location } from "./entities";

export function isPositiveSafeInteger(value: unknown): value is number {
  return typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value > 0;
}

export function isNullablePositiveSafeInteger(value: unknown): value is number | null {
  return value === null || isPositiveSafeInteger(value);
}

export function isPositiveSafeAisleNumber(value: unknown): value is number {
  return isPositiveSafeInteger(value);
}

export function isNullableAisleNumber(value: unknown): value is number | null {
  return value === null || isPositiveSafeAisleNumber(value);
}

export function isTimestamp(value: unknown): value is number {
  return typeof value === "number" &&
    Number.isFinite(value) &&
    Number.isSafeInteger(value) &&
    value >= 0;
}

export function isValidTimestamp(value: unknown): value is number {
  return isTimestamp(value);
}

export function isValidName(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function isValidOptionalText(value: unknown): value is string | null {
  return value === null || (typeof value === "string" && value.trim().length > 0);
}

export function isValidQuantity(value: unknown): value is number | null {
  if (value === null) return true;
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return false;

  const scaled = value * 100;
  if (!Number.isFinite(scaled)) {
    // Multiplication overflow means the value is already far beyond cent-scale
    // representability. Do not impose a quantity maximum or grow the tolerance.
    return true;
  }

  // Measure precision in hundredths units so the tolerance never grows with the
  // quantity magnitude. 1e-12 cent tolerates only binary representation noise.
  const quantityToleranceInHundredths = 1e-12;
  return Math.abs(scaled - Math.round(scaled)) <= quantityToleranceInHundredths;
}

export function isValidUnit(value: unknown): value is string | null {
  return value === null || (typeof value === "string" && value.trim().length > 0);
}

export function isValidLocation(location: unknown): location is Location {
  if (typeof location !== "object" || location === null) return false;

  try {
    const candidate = location as { type?: unknown; aisleNumber?: unknown; departmentId?: unknown };
    const approvedAisleFields = ["type", "aisleNumber"];
    const approvedDepartmentFields = ["type", "departmentId"];
    const approvedUnassignedFields = ["type"];

    const hasExactFields = (fields: readonly string[]): boolean => {
      const ownKeys = Reflect.ownKeys(location);
      return ownKeys.length === fields.length &&
        ownKeys.every((key) => typeof key === "string" && fields.includes(key));
    };

    if (candidate.type === "Aisle") {
      return hasExactFields(approvedAisleFields) &&
        isPositiveSafeAisleNumber(candidate.aisleNumber);
    }
    if (candidate.type === "Department") {
      return hasExactFields(approvedDepartmentFields) &&
        typeof candidate.departmentId === "string" &&
        SHOPPING_DEPARTMENTS.some((department) => department.id === candidate.departmentId);
    }
    if (candidate.type === "Unassigned") {
      return hasExactFields(approvedUnassignedFields);
    }
    return false;
  } catch {
    return false;
  }
}

export function isValidCategoryId(value: unknown): value is string | null {
  return value === null ||
    (typeof value === "string" && GROCERY_CATEGORIES.some((category) => category.id === value));
}

export function isValidDepartmentId(value: unknown): value is string {
  return typeof value === "string" &&
    SHOPPING_DEPARTMENTS.some((department) => department.id === value);
}

export function isValidPurchaseState(
  isPurchased: unknown,
  purchaseSequence: unknown,
  purchasedAt: unknown,
): boolean {
  if (isPurchased === true) {
    return isPositiveSafeInteger(purchaseSequence) && isTimestamp(purchasedAt);
  }
  return isPurchased === false &&
    purchaseSequence === null &&
    purchasedAt === null;
}

export const validateName = isValidName;
export const validateQuantity = isValidQuantity;
export const validateLocation = isValidLocation;
export const validateTimestamp = isValidTimestamp;
export const validateSequence = isPositiveSafeInteger;
export const validateAisleNumber = isPositiveSafeAisleNumber;
export const validatePurchaseState = isValidPurchaseState;
export const validateOptionalText = isValidOptionalText;
