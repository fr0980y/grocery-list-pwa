/** Global grocery-catalog retrieval, creation, and update operations. */
import Dexie from "dexie";
import {
  createTimestamp,
  generateId,
  isValidCategoryId,
  isValidName,
  isValidQuantity,
  isValidTimestamp,
  isValidUnit,
  normalizeName,
  type GroceryItem,
} from "../../../shared/domain";
import {
  db,
  getDatabaseReadiness,
  type GroceryItemRecord,
  type GroceryListDatabase,
} from "../../../shared/persistence";
import { isConstraintError, isValidId } from "./shared";

/**
 * Input for creating one global grocery-catalog item.
 */
export interface CreateGroceryItemInput {
  /** Required display name. Leading and trailing whitespace is trimmed. */
  name: string;
  /**
   * Optional approved category identifier. Omitted, null, and blank-whitespace
   * values normalize to null; nonblank values are passed through untrimmed.
   */
  categoryId?: string | null;
  /**
   * Optional positive, cent-precision quantity. Omitted and null values
   * normalize to null; every non-null value must pass quantity validation.
   */
  defaultQuantity?: number | null;
  /**
   * Optional display unit. Omitted, null, and whitespace-only values
   * normalize to null; nonblank strings are trimmed and stored trimmed.
   * Non-string supplied values are invalid.
   */
  defaultUnit?: string | null;
}

/**
 * Input for updating the global fields of an existing grocery-catalog item.
 */
export interface UpdateGroceryItemInput {
  /** Optional display name. Omitted fields remain unchanged. */
  name?: string;
  /**
   * Optional approved category identifier. Omitted preserves the value;
   * null or blank whitespace explicitly clears it.
   */
  categoryId?: string | null;
  /**
   * Optional positive, cent-precision default quantity. Omitted preserves the
   * value; null explicitly clears it.
   */
  defaultQuantity?: number | null;
  /**
   * Optional display unit. Omitted preserves the value; null or blank
   * whitespace explicitly clears it.
   */
  defaultUnit?: string | null;
}

export type GroceryCatalogCreationErrorCode =
  | "INVALID_GROCERY_ITEM_NAME"
  | "INVALID_CATEGORY_ID"
  | "INVALID_DEFAULT_QUANTITY"
  | "INVALID_DEFAULT_UNIT"
  | "GROCERY_ITEM_NAME_CONFLICT";

/** Stable code for invalid grocery-item names. */
export const INVALID_GROCERY_ITEM_NAME = "INVALID_GROCERY_ITEM_NAME" as const;
/** Stable code for invalid category identifiers. */
export const INVALID_CATEGORY_ID = "INVALID_CATEGORY_ID" as const;
/** Stable code for invalid default quantities. */
export const INVALID_DEFAULT_QUANTITY = "INVALID_DEFAULT_QUANTITY" as const;
/** Stable code for invalid default units. */
export const INVALID_DEFAULT_UNIT = "INVALID_DEFAULT_UNIT" as const;
/** Stable code for duplicate normalized grocery-item names. */
export const GROCERY_ITEM_NAME_CONFLICT =
  "GROCERY_ITEM_NAME_CONFLICT" as const;
/** Stable code for invalid grocery-item identifiers. */
export const INVALID_GROCERY_ITEM_ID = "INVALID_GROCERY_ITEM_ID" as const;
/** Stable code for updates with no explicitly supplied fields. */
export const NO_GROCERY_ITEM_UPDATE_FIELDS =
  "NO_GROCERY_ITEM_UPDATE_FIELDS" as const;
/** Stable code for an absent grocery-catalog item. */
export const GROCERY_ITEM_NOT_FOUND = "GROCERY_ITEM_NOT_FOUND" as const;

/**
 * Typed error for invalid catalog-creation input or name conflicts.
 */
export class GroceryCatalogCreationError extends Error {
  /** Stable public catalog-creation error code. */
  readonly code: GroceryCatalogCreationErrorCode;
  /** Underlying persistence error for a constraint conflict, when available. */
  readonly cause?: unknown;

  /**
   * Creates a grocery-catalog creation error.
   *
   * @param code Stable public catalog-creation error code.
   * @param message Optional human-readable explanation.
   * @param cause Optional underlying persistence or constraint error.
   */
  constructor(
    code: GroceryCatalogCreationErrorCode,
    message?: string,
    cause?: unknown,
  ) {
    super(message ?? code);
    this.name = "GroceryCatalogCreationError";
    this.code = code;
    this.cause = cause;
  }
}

export type GroceryCatalogUpdateErrorCode =
  | "INVALID_GROCERY_ITEM_ID"
  | "NO_GROCERY_ITEM_UPDATE_FIELDS"
  | "GROCERY_ITEM_NOT_FOUND"
  | "INVALID_GROCERY_ITEM_NAME"
  | "INVALID_CATEGORY_ID"
  | "INVALID_DEFAULT_QUANTITY"
  | "INVALID_DEFAULT_UNIT"
  | "GROCERY_ITEM_NAME_CONFLICT";

/**
 * Typed error for invalid catalog-update input, missing items, or name conflicts.
 */
export class GroceryCatalogUpdateError extends Error {
  /** Stable public catalog-update error code. */
  readonly code: GroceryCatalogUpdateErrorCode;
  /** Underlying persistence error for a constraint conflict, when available. */
  readonly cause?: unknown;

  /**
   * Creates a grocery-catalog update error.
   *
   * @param code Stable public catalog-update error code.
   * @param message Optional human-readable explanation.
   * @param cause Optional underlying persistence or constraint error.
   */
  constructor(
    code: GroceryCatalogUpdateErrorCode,
    message?: string,
    cause?: unknown,
  ) {
    super(message ?? code);
    this.name = "GroceryCatalogUpdateError";
    this.code = code;
    this.cause = cause;
  }
}

export type GroceryCatalogRetrievalErrorCode =
  | "INVALID_GROCERY_ITEM_ID"
  | "INVALID_GROCERY_ITEM";

/**
 * Typed error for invalid grocery-item retrieval input or persisted records.
 */
export class GroceryCatalogRetrievalError extends Error {
  /** Stable public operation error code. */
  readonly code: GroceryCatalogRetrievalErrorCode;

  /**
   * Creates a grocery-item retrieval error.
   *
   * @param code Stable public catalog-retrieval error code.
   * @param message Optional human-readable explanation.
   */
  constructor(code: GroceryCatalogRetrievalErrorCode, message?: string) {
    super(message ?? code);
    this.name = "GroceryCatalogRetrievalError";
    this.code = code;
  }
}

/**
 * Converts and validates a persisted grocery-item record for public use.
 *
 * @param record Persisted grocery-item record.
 * @returns The public GroceryItem value without persistence-only fields.
 * @throws Throws GroceryCatalogRetrievalError with INVALID_GROCERY_ITEM when a
 * persisted field or normalized name is malformed.
 */
export const toGroceryItem = (record: GroceryItemRecord): GroceryItem => {
  if (
    !isValidId(record.id) ||
    record.id !== record.id.trim() ||
    !isValidName(record.name) ||
    record.name !== record.name.trim() ||
    typeof record.normalizedName !== "string" ||
    normalizeName(record.name) !== record.normalizedName ||
    !isValidCategoryId(record.categoryId) ||
    !isValidQuantity(record.defaultQuantity) ||
    !isValidUnit(record.defaultUnit) ||
    (record.defaultUnit !== null &&
      record.defaultUnit !== record.defaultUnit.trim()) ||
    !isValidTimestamp(record.createdAt) ||
    !isValidTimestamp(record.updatedAt)
  ) {
    throw new GroceryCatalogRetrievalError(
      "INVALID_GROCERY_ITEM",
      "The persisted grocery item record is invalid.",
    );
  }

  return {
    id: record.id,
    name: record.name,
    categoryId: record.categoryId,
    defaultQuantity: record.defaultQuantity,
    defaultUnit: record.defaultUnit,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
};

/**
 * Looks up a race conflict only while the caller's current transaction remains
 * active.
 *
 * @param lookup Duplicate lookup performed in the owning transaction.
 * @returns The matching persisted value, or undefined when no usable lookup
 * can confirm one.
 */
async function lookupUsableCreationConflict<T>(
  lookup: () => Promise<T | undefined>,
): Promise<T | undefined> {
  const transaction = Dexie.currentTransaction;
  if (!transaction?.active) return undefined;

  try {
    return await lookup();
  } catch {
    return undefined;
  }
}

/**
 * Creates one item in the global grocery catalog.
 *
 * @param input Grocery-item display and optional default-field values.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The newly created public GroceryItem value.
 * @throws Throws GroceryCatalogCreationError for invalid input or duplicate
 * normalized names, including a name conflict confirmed after a ConstraintError.
 * Passes through database readiness and other persistence failures unchanged.
 * @remarks Optional fields normalize as follows: blank category and unit
 * values become null, null/omitted quantity becomes null, and nonblank units
 * are trimmed. Nonblank category values are not trimmed. On a ConstraintError,
 * the operation performs a follow-up normalized-name lookup only while the
 * active transaction remains usable; a matching record becomes a conflict
 * error with the original ConstraintError as cause, while no match rethrows
 * the original ConstraintError unchanged. Normal execution performs one initial
 * duplicate lookup and a ConstraintError race path performs at most one
 * follow-up normalized-name lookup. The operation performs at most one
 * groceryItems insert in a read/write transaction and does not modify related
 * tables.
 */
export async function createGroceryItem(
  input: CreateGroceryItemInput,
  database: GroceryListDatabase = db,
): Promise<GroceryItem> {
  if (!isValidName(input?.name)) {
    throw new GroceryCatalogCreationError(
      INVALID_GROCERY_ITEM_NAME,
      "Grocery item name must be a non-empty string.",
    );
  }

  const name = input.name.trim();
  const normalizedName = normalizeName(name);
  const rawCategoryId: unknown = input.categoryId;
  const categoryId: unknown =
    rawCategoryId === undefined ||
    rawCategoryId === null ||
    (typeof rawCategoryId === "string" && rawCategoryId.trim().length === 0)
      ? null
      : rawCategoryId;
  const rawDefaultQuantity: unknown = input.defaultQuantity;
  const defaultQuantity: unknown =
    rawDefaultQuantity === undefined || rawDefaultQuantity === null
      ? null
      : rawDefaultQuantity;

  const rawDefaultUnit: unknown = input.defaultUnit;
  let defaultUnit: string | null;
  if (rawDefaultUnit === undefined || rawDefaultUnit === null) {
    defaultUnit = null;
  } else {
    if (typeof rawDefaultUnit !== "string") {
      throw new GroceryCatalogCreationError(
        INVALID_DEFAULT_UNIT,
        "Default unit must be null or a non-empty string.",
      );
    }
    const trimmedUnit = rawDefaultUnit.trim();
    defaultUnit = trimmedUnit.length === 0 ? null : trimmedUnit;
  }

  if (!isValidCategoryId(categoryId)) {
    throw new GroceryCatalogCreationError(
      INVALID_CATEGORY_ID,
      "Category id must be null or an approved grocery category.",
    );
  }
  if (!isValidQuantity(defaultQuantity)) {
    throw new GroceryCatalogCreationError(
      INVALID_DEFAULT_QUANTITY,
      "Default quantity must be null or a positive cent-precision number.",
    );
  }
  if (!isValidUnit(defaultUnit)) {
    throw new GroceryCatalogCreationError(
      INVALID_DEFAULT_UNIT,
      "Default unit must be null or a non-empty string.",
    );
  }

  await getDatabaseReadiness(database);

  return database.transaction(
    "rw",
    [database.groceryItems],
    async () => {
      const duplicate = await database.groceryItems
        .where("normalizedName")
        .equals(normalizedName)
        .first();
      if (duplicate) {
        throw new GroceryCatalogCreationError(
          GROCERY_ITEM_NAME_CONFLICT,
          "A grocery item with this name already exists.",
        );
      }

      const timestamp = createTimestamp();
      const record: GroceryItemRecord = {
        id: generateId(),
        name,
        normalizedName,
        categoryId,
        defaultQuantity,
        defaultUnit,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      try {
        await database.groceryItems.add(record);
      } catch (error: unknown) {
        if (isConstraintError(error)) {
          const matching = await lookupUsableCreationConflict(() =>
            database.groceryItems
              .where("normalizedName")
              .equals(normalizedName)
              .first(),
          );
          if (matching) {
            throw new GroceryCatalogCreationError(
              GROCERY_ITEM_NAME_CONFLICT,
              "A grocery item with this name already exists.",
              error,
            );
          }
        }
        throw error;
      }

      return toGroceryItem(record);
    },
  );
}

/**
 * Updates supplied global fields on one existing grocery-catalog item.
 *
 * @param id Grocery-item identifier.
 * @param input Fields to update independently or together.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The unchanged or updated public GroceryItem value.
 * @throws Throws GroceryCatalogUpdateError for invalid IDs, omitted fields,
 * invalid supplied values, missing records, or normalized-name conflicts.
 * Malformed persisted records throw GroceryCatalogRetrievalError with
 * INVALID_GROCERY_ITEM. Readiness and other persistence failures pass through.
 * @remarks Omitted fields preserve existing values. Null or blank optional
 * values clear category, quantity, and unit fields according to their
 * established null semantics. The operation is scoped exclusively to the
 * groceryItems table, performs at most one put for a real change, and does not
 * alter shopping-list entries or associations.
 */
export async function updateGroceryItem(
  id: string,
  input: UpdateGroceryItemInput,
  database: GroceryListDatabase = db,
): Promise<GroceryItem> {
  if (!isValidId(id)) {
    throw new GroceryCatalogUpdateError(
      INVALID_GROCERY_ITEM_ID,
      "Grocery item id must be a non-empty string.",
    );
  }

  const nameSupplied = input?.name !== undefined;
  const categorySupplied = input?.categoryId !== undefined;
  const quantitySupplied = input?.defaultQuantity !== undefined;
  const unitSupplied = input?.defaultUnit !== undefined;
  if (
    !nameSupplied &&
    !categorySupplied &&
    !quantitySupplied &&
    !unitSupplied
  ) {
    throw new GroceryCatalogUpdateError(
      NO_GROCERY_ITEM_UPDATE_FIELDS,
      "At least one grocery item update field must be supplied.",
    );
  }

  let name: string | undefined;
  let normalizedName: string | undefined;
  if (nameSupplied) {
    if (!isValidName(input.name)) {
      throw new GroceryCatalogUpdateError(
        INVALID_GROCERY_ITEM_NAME,
        "Grocery item name must be a non-empty string.",
      );
    }
    name = input.name.trim();
    normalizedName = normalizeName(name);
  }

  let categoryId: string | null | undefined;
  if (categorySupplied) {
    const rawCategoryId: unknown = input.categoryId;
    categoryId =
      rawCategoryId === null ||
      (typeof rawCategoryId === "string" &&
        rawCategoryId.trim().length === 0)
        ? null
        : (rawCategoryId as string);
    if (!isValidCategoryId(categoryId)) {
      throw new GroceryCatalogUpdateError(
        INVALID_CATEGORY_ID,
        "Category id must be null or an approved grocery category.",
      );
    }
  }

  let defaultQuantity: number | null | undefined;
  if (quantitySupplied) {
    defaultQuantity =
      input.defaultQuantity === null ? null : input.defaultQuantity;
    if (!isValidQuantity(defaultQuantity)) {
      throw new GroceryCatalogUpdateError(
        INVALID_DEFAULT_QUANTITY,
        "Default quantity must be null or a positive cent-precision number.",
      );
    }
  }

  let defaultUnit: string | null | undefined;
  if (unitSupplied) {
    const rawDefaultUnit: unknown = input.defaultUnit;
    if (rawDefaultUnit === null) {
      defaultUnit = null;
    } else if (typeof rawDefaultUnit === "string") {
      const trimmedUnit = rawDefaultUnit.trim();
      defaultUnit = trimmedUnit.length === 0 ? null : trimmedUnit;
    } else {
      throw new GroceryCatalogUpdateError(
        INVALID_DEFAULT_UNIT,
        "Default unit must be null or a non-empty string.",
      );
    }
    if (!isValidUnit(defaultUnit)) {
      throw new GroceryCatalogUpdateError(
        INVALID_DEFAULT_UNIT,
        "Default unit must be null or a non-empty string.",
      );
    }
  }

  const trimmedId = id.trim();
  await getDatabaseReadiness(database);

  return database.transaction(
    "rw",
    [database.groceryItems],
    async () => {
      const record = await database.groceryItems.get(trimmedId);
      if (!record) {
        throw new GroceryCatalogUpdateError(
          GROCERY_ITEM_NOT_FOUND,
          "The grocery item could not be found.",
        );
      }

      const existing = toGroceryItem(record);
      if (record.id !== trimmedId) {
        throw new GroceryCatalogRetrievalError(
          "INVALID_GROCERY_ITEM",
          "The persisted grocery item record is invalid.",
        );
      }

      const nameChanged =
        nameSupplied && name !== undefined && name !== existing.name;
      if (
        nameChanged &&
        normalizedName !== undefined &&
        normalizedName !== record.normalizedName
      ) {
        const duplicate = await database.groceryItems
          .where("normalizedName")
          .equals(normalizedName)
          .first();
        if (duplicate && duplicate.id !== record.id) {
          throw new GroceryCatalogUpdateError(
            GROCERY_ITEM_NAME_CONFLICT,
            "A grocery item with this name already exists.",
          );
        }
      }

      const categoryChanged =
        categorySupplied &&
        categoryId !== undefined &&
        categoryId !== existing.categoryId;
      const quantityChanged =
        quantitySupplied &&
        defaultQuantity !== undefined &&
        defaultQuantity !== existing.defaultQuantity;
      const unitChanged =
        unitSupplied &&
        defaultUnit !== undefined &&
        defaultUnit !== existing.defaultUnit;

      if (
        !nameChanged &&
        !categoryChanged &&
        !quantityChanged &&
        !unitChanged
      ) {
        return existing;
      }

      const updated: GroceryItemRecord = {
        ...record,
        ...(nameChanged && name !== undefined
          ? {
              name,
              normalizedName: normalizedName as string,
            }
          : {}),
        ...(categoryChanged ? { categoryId: categoryId as string | null } : {}),
        ...(quantityChanged
          ? { defaultQuantity: defaultQuantity as number | null }
          : {}),
        ...(unitChanged ? { defaultUnit: defaultUnit as string | null } : {}),
        updatedAt: createTimestamp(),
      };

      await database.groceryItems.put(updated);
      return toGroceryItem(updated);
    },
  );
}

/**
 * Retrieves every global catalog grocery item.
 *
 * @param database Optional database instance; defaults to the singleton.
 * @returns Public GroceryItem values sorted by case-insensitive name, then ID.
 * @throws Throws GroceryCatalogRetrievalError for malformed persisted records.
 * Passes through database readiness and read failures.
 * @remarks This operation only reads persisted records and does not modify
 * the grocery catalog.
 */
export async function listGroceryItems(
  database: GroceryListDatabase = db,
): Promise<GroceryItem[]> {
  await getDatabaseReadiness(database);

  const records = await database.groceryItems.toArray();
  const items = records.map(toGroceryItem);

  return items.sort((left, right) => {
    const nameComparison = left.name.localeCompare(right.name, "en-US", {
      sensitivity: "base",
    });
    if (nameComparison !== 0) return nameComparison;

    const normalizedComparison = normalizeName(left.name).localeCompare(
      normalizeName(right.name),
      "en-US",
      { sensitivity: "base" },
    );
    if (normalizedComparison !== 0) return normalizedComparison;

    return left.id.localeCompare(right.id, "en-US", {
      sensitivity: "base",
    });
  });
}

/**
 * Retrieves a global catalog grocery item by ID.
 *
 * @param id Grocery-item identifier.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The matching public GroceryItem, or undefined when it does not exist.
 * @throws Throws GroceryCatalogRetrievalError with INVALID_GROCERY_ITEM_ID for a
 * blank ID or INVALID_GROCERY_ITEM for a malformed persisted record.
 * Passes through database readiness and read failures.
 */
export async function getGroceryItem(
  id: string,
  database: GroceryListDatabase = db,
): Promise<GroceryItem | undefined> {
  if (!isValidId(id)) {
    throw new GroceryCatalogRetrievalError(
      "INVALID_GROCERY_ITEM_ID",
      "Grocery item id must be a non-empty string.",
    );
  }

  const normalizedId = id.trim();
  await getDatabaseReadiness(database);

  const record = await database.groceryItems.get(normalizedId);
  return record ? toGroceryItem(record) : undefined;
}
