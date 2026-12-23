/** Shopping-list entry creation and public entry types. */
import {
  createTimestamp,
  generateId,
  type ShoppingListEntry,
} from "../../../shared/domain";
import {
  db,
  getDatabaseReadiness,
  type GroceryListDatabase,
} from "../../../shared/persistence";
import { isConstraintError, isValidId } from "./shared";

export interface CreateShoppingListEntryInput {
  /** Existing shopping-list identifier. */
  shoppingListId: string;
  /** Existing association owned by the shopping list's branch. */
  storeItemAssociationId: string;
}

/**
 * Stable public error codes returned by shopping-list entry creation.
 */
export type ShoppingListEntryOperationErrorCode =
  | "INVALID_SHOPPING_LIST_ID"
  | "INVALID_STORE_ITEM_ASSOCIATION_ID"
  | "INVALID_SHOPPING_LIST_ENTRY_ID"
  | "SHOPPING_LIST_NOT_FOUND"
  | "STORE_ITEM_ASSOCIATION_NOT_FOUND"
  | "GROCERY_ITEM_NOT_FOUND"
  | "SHOPPING_LIST_ENTRY_NOT_FOUND"
  | "ASSOCIATION_LIST_INCOMPATIBLE"
  | "SHOPPING_LIST_ENTRY_ALREADY_EXISTS";

/**
 * Typed error for invalid entry input or missing/conflicting records.
 */
export class ShoppingListEntryOperationError extends Error {
  /** Stable public operation error code. */
  readonly code: ShoppingListEntryOperationErrorCode;

  /** Underlying persistence error for a constraint conflict, when available. */
  readonly cause?: unknown;

  constructor(
    code: ShoppingListEntryOperationErrorCode,
    message?: string,
    cause?: unknown,
  ) {
    super(message ?? code);
    this.name = "ShoppingListEntryOperationError";
    this.code = code;
    this.cause = cause;
  }
}

/**
 * Creates a shopping-list entry using an existing compatible branch
 * association.
 *
 * @param input Shopping-list and store-item-association identifiers.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The newly created public ShoppingListEntry value.
 * @throws Throws ShoppingListEntryOperationError for invalid or missing
 * references, incompatible associations, duplicates, and confirmed
 * compound-key conflicts. Passes through other persistence failures.
 */
export async function createShoppingListEntry(
  input: CreateShoppingListEntryInput,
  database: GroceryListDatabase = db,
): Promise<ShoppingListEntry> {
  const shoppingListIdValue = input?.shoppingListId;
  if (!isValidId(shoppingListIdValue)) {
    throw new ShoppingListEntryOperationError(
      "INVALID_SHOPPING_LIST_ID",
      "Shopping list id must be a non-empty string.",
    );
  }

  const storeItemAssociationIdValue = input?.storeItemAssociationId;
  if (!isValidId(storeItemAssociationIdValue)) {
    throw new ShoppingListEntryOperationError(
      "INVALID_STORE_ITEM_ASSOCIATION_ID",
      "Store item association id must be a non-empty string.",
    );
  }

  const shoppingListId = shoppingListIdValue.trim();
  const storeItemAssociationId = storeItemAssociationIdValue.trim();

  await getDatabaseReadiness(database);

  return database.transaction(
    "rw",
    [
      database.shoppingLists,
      database.storeItemAssociations,
      database.groceryItems,
      database.shoppingListEntries,
    ],
    async () => {
      const shoppingList = await database.shoppingLists.get(shoppingListId);
      if (!shoppingList) {
        throw new ShoppingListEntryOperationError(
          "SHOPPING_LIST_NOT_FOUND",
          "The shopping list could not be found.",
        );
      }

      const association =
        await database.storeItemAssociations.get(storeItemAssociationId);
      if (!association) {
        throw new ShoppingListEntryOperationError(
          "STORE_ITEM_ASSOCIATION_NOT_FOUND",
          "The store item association could not be found.",
        );
      }

      if (association.storeBranchId !== shoppingList.storeBranchId) {
        throw new ShoppingListEntryOperationError(
          "ASSOCIATION_LIST_INCOMPATIBLE",
          "The association does not belong to the shopping list's branch.",
        );
      }

      const groceryItemId = association.groceryItemId;
      const item = await database.groceryItems.get(groceryItemId);
      if (!item) {
        throw new ShoppingListEntryOperationError(
          "GROCERY_ITEM_NOT_FOUND",
          "The grocery item could not be found.",
        );
      }

      const existing = await database.shoppingListEntries
        .where("[shoppingListId+groceryItemId]")
        .equals([shoppingListId, groceryItemId])
        .first();
      if (existing) {
        throw new ShoppingListEntryOperationError(
          "SHOPPING_LIST_ENTRY_ALREADY_EXISTS",
          "A shopping-list entry already exists for this association.",
        );
      }

      const timestamp = createTimestamp();
      const addSequence = shoppingList.nextAddSequence;
      const entry: ShoppingListEntry = {
        id: generateId(),
        shoppingListId,
        groceryItemId,
        quantity: item.defaultQuantity,
        unit: item.defaultUnit,
        addSequence,
        isPurchased: false,
        purchaseSequence: null,
        purchasedAt: null,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      try {
        await database.shoppingListEntries.add(entry);
      } catch (error: unknown) {
        if (isConstraintError(error)) {
          let matching: ShoppingListEntry | undefined;
          try {
            matching = await database.shoppingListEntries
              .where("[shoppingListId+groceryItemId]")
              .equals([shoppingListId, groceryItemId])
              .first();
          } catch {
            throw error;
          }
          if (matching) {
            throw new ShoppingListEntryOperationError(
              "SHOPPING_LIST_ENTRY_ALREADY_EXISTS",
              "A shopping-list entry already exists for this association.",
              error,
            );
          }
        }
        throw error;
      }
      await database.shoppingLists.put({
        ...shoppingList,
        nextAddSequence: addSequence + 1,
        updatedAt: timestamp,
      });

      return entry;
    },
  );
};

/**
 * Removes one shopping-list entry and returns its exact previous value.
 *
 * The operation changes only the shopping-list entry table. It does not
 * modify or delete the associated grocery item, store-item association,
 * shopping list, or sequence counters.
 *
 * @param entryId Shopping-list entry identifier.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The exact entry snapshot that was removed.
 * @throws Throws ShoppingListEntryOperationError with
 * INVALID_SHOPPING_LIST_ENTRY_ID or SHOPPING_LIST_ENTRY_NOT_FOUND for invalid
 * or missing entry IDs. Passes through other persistence failures unchanged.
 */
export async function removeShoppingListEntry(
  entryId: string,
  database: GroceryListDatabase = db,
): Promise<ShoppingListEntry> {
  if (!isValidId(entryId)) {
    throw new ShoppingListEntryOperationError(
      "INVALID_SHOPPING_LIST_ENTRY_ID",
      "Shopping-list entry id must be a non-empty string.",
    );
  }

  const normalizedEntryId = entryId.trim();
  await getDatabaseReadiness(database);

  return database.transaction(
    "rw",
    [database.shoppingListEntries],
    async () => {
      const entry = await database.shoppingListEntries.get(normalizedEntryId);
      if (!entry) {
        throw new ShoppingListEntryOperationError(
          "SHOPPING_LIST_ENTRY_NOT_FOUND",
          "The shopping-list entry could not be found.",
        );
      }

      await database.shoppingListEntries.delete(normalizedEntryId);
      return entry;
    },
  );
};

