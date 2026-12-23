/** Read-only shopping-list retrieval and public shopping-list conversion. */
import {
  isPositiveSafeInteger,
  isValidRouteVisitHistory,
  isValidTimestamp,
  type ShoppingList,
} from "../../../shared/domain";
import {
  db,
  getDatabaseReadiness,
  type GroceryListDatabase,
} from "../../../shared/persistence";
import { isValidId } from "./shared";

export type ShoppingListOperationErrorCode =
  | "INVALID_STORE_BRANCH_ID"
  | "STORE_BRANCH_NOT_FOUND"
  | "INVALID_SHOPPING_LIST"
  | "INVALID_ADD_SEQUENCE_COUNTER"
  | "INVALID_PURCHASE_SEQUENCE_COUNTER"
  | "INVALID_ROUTE_HISTORY";

export class ShoppingListOperationError extends Error {
  readonly code: ShoppingListOperationErrorCode;

  constructor(code: ShoppingListOperationErrorCode, message?: string) {
    super(message ?? code);
    this.name = "ShoppingListOperationError";
    this.code = code;
  }
}

/**
 * Converts a persisted shopping-list record to its public shape.
 *
 * @param record Persisted ShoppingList record.
 * @returns The public ShoppingList value.
 */
export const toShoppingList = (record: ShoppingList): ShoppingList => ({
  id: record.id,
  storeBranchId: record.storeBranchId,
  nextAddSequence: record.nextAddSequence,
  nextPurchaseSequence: record.nextPurchaseSequence,
  routeVisits: record.routeVisits,
  createdAt: record.createdAt,
  updatedAt: record.updatedAt,
});

/**
 * Retrieves the active shopping list belonging to a store branch.
 *
 * @param storeBranchId Existing store-branch identifier.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The public shopping-list value, or undefined when the branch has
 * no shopping list.
 * @throws Throws ShoppingListOperationError for invalid IDs, missing branches,
 * malformed persisted ShoppingList records (`INVALID_SHOPPING_LIST`),
 * malformed counters, or invalid route history. Passes through read failures.
 * @remarks This operation only reads persisted records. It does not reconstruct
 * or modify route history.
 */
export async function getShoppingListByBranch(
  storeBranchId: string,
  database: GroceryListDatabase = db,
): Promise<ShoppingList | undefined> {
  if (!isValidId(storeBranchId)) {
    throw new ShoppingListOperationError(
      "INVALID_STORE_BRANCH_ID",
      "Store branch id must be a non-empty string.",
    );
  }

  const normalizedStoreBranchId = storeBranchId.trim();
  await getDatabaseReadiness(database);

  const branch = await database.storeBranches.get(normalizedStoreBranchId);
  if (!branch) {
    throw new ShoppingListOperationError(
      "STORE_BRANCH_NOT_FOUND",
      "The store branch could not be found.",
    );
  }

  const record = await database.shoppingLists
    .where("storeBranchId")
    .equals(normalizedStoreBranchId)
    .first();
  if (!record) return undefined;

  if (
    !isValidId(record.id) ||
    record.storeBranchId !== normalizedStoreBranchId ||
    !isValidTimestamp(record.createdAt) ||
    !isValidTimestamp(record.updatedAt)
  ) {
    throw new ShoppingListOperationError(
      "INVALID_SHOPPING_LIST",
      "The persisted shopping list record is invalid.",
    );
  }

  if (
    typeof record.nextAddSequence !== "number" ||
    !Number.isSafeInteger(record.nextAddSequence) ||
    record.nextAddSequence <= 0 ||
    record.nextAddSequence >= Number.MAX_SAFE_INTEGER
  ) {
    throw new ShoppingListOperationError(
      "INVALID_ADD_SEQUENCE_COUNTER",
      "The shopping list add-sequence counter is invalid.",
    );
  }

  if (
    !isPositiveSafeInteger(record.nextPurchaseSequence) ||
    record.nextPurchaseSequence >= Number.MAX_SAFE_INTEGER
  ) {
    throw new ShoppingListOperationError(
      "INVALID_PURCHASE_SEQUENCE_COUNTER",
      "The shopping list purchase-sequence counter is invalid.",
    );
  }

  if (
    !isValidRouteVisitHistory(
      record.routeVisits,
      record.nextPurchaseSequence,
    )
  ) {
    throw new ShoppingListOperationError(
      "INVALID_ROUTE_HISTORY",
      "The shopping list route history is invalid.",
    );
  }

  return toShoppingList(record);
}
