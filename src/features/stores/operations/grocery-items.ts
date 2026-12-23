/** Read-only global grocery-catalog retrieval operations. */
import {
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
import { isValidId } from "./shared";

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
