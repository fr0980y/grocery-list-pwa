/** Combined grocery-item and shopping-list operations. */
import Dexie from "dexie";
import {
  createTimestamp,
  generateId,
  isValidCategoryId,
  isValidLocation,
  isValidName,
  isValidQuantity,
  isValidUnit,
  normalizeName,
  normalizeOptionalText,
  type GroceryItem,
  type ShoppingListEntry,
  type StoreItemAssociation,
} from "../../../shared/domain";
import {
  db,
  getDatabaseReadiness,
  type GroceryItemRecord,
  type GroceryListDatabase,
} from "../../../shared/persistence";
import {
  isConstraintError,
  isValidId,
  isValidNextAddSequence,
} from "./shared";
import {
  GroceryCatalogRetrievalError,
  toGroceryItem as toValidatedGroceryItem,
} from "./grocery-items";

/**
 * Input for adding a grocery item that already exists to a branch shopping
 * list.
 */
export interface AddExistingGroceryItemToShoppingListInput {
  /** Existing store branch identifier. The branch owns the target shopping list. */
  storeBranchId: string;
  /** Existing global grocery-item identifier. */
  groceryItemId: string;
}

/**
 * Input for creating a new grocery item and adding it to a branch shopping
 * list.
 */
export interface CreateAndAddGroceryItemToShoppingListInput {
  /** Existing store branch identifier. The branch owns the target shopping list. */
  storeBranchId: string;
  /** Display name. Leading and trailing whitespace is trimmed. */
  name: string;
  /** Optional approved grocery category identifier. */
  categoryId?: string | null;
  /** Optional positive, cent-precision quantity. */
  defaultQuantity?: number | null;
  /** Optional display unit. */
  defaultUnit?: string | null;
}

/**
 * Public records produced when a grocery item is added to a shopping list.
 */
export interface ShoppingListItemOperationResult {
  /** The grocery item used or created by the operation. */
  groceryItem: GroceryItem;
  /** The branch/item association used or created for the operation. */
  storeItemAssociation: StoreItemAssociation;
  /** The newly created shopping-list entry. */
  shoppingListEntry: ShoppingListEntry;
}

/**
 * Stable public error codes for combined grocery-item and shopping-list
 * operations.
 */
export type ShoppingListItemOperationErrorCode =
  | "INVALID_STORE_BRANCH_ID"
  | "INVALID_GROCERY_ITEM_ID"
  | "INVALID_GROCERY_ITEM_NAME"
  | "INVALID_CATEGORY_ID"
  | "INVALID_DEFAULT_QUANTITY"
  | "INVALID_DEFAULT_UNIT"
  | "STORE_BRANCH_NOT_FOUND"
  | "GROCERY_ITEM_NOT_FOUND"
  | "SHOPPING_LIST_NOT_FOUND"
  | "GROCERY_ITEM_NAME_CONFLICT"
  | "SHOPPING_LIST_ENTRY_ALREADY_EXISTS"
  | "INVALID_PURCHASE_DESTINATION"
  | "INVALID_PURCHASE_STATE"
  | "INVALID_ADD_SEQUENCE_COUNTER";

/** Typed error for combined grocery-item and shopping-list operations. */
export class ShoppingListItemOperationError extends Error {
  /** Stable public operation error code. */
  readonly code: ShoppingListItemOperationErrorCode;
  /** Underlying persistence error for a constraint conflict, when available. */
  readonly cause?: unknown;

  /**
   * Creates a typed combined-operation error.
   *
   * @param code Stable operation error code.
   * @param message Optional human-readable description; defaults to the code.
   * @param cause Optional underlying persistence or constraint error.
   */
  constructor(
    code: ShoppingListItemOperationErrorCode,
    message?: string,
    cause?: unknown,
  ) {
    super(message ?? code);
    this.name = "ShoppingListItemOperationError";
    this.code = code;
    this.cause = cause;
  }
}

/**
 * Legacy-compatible public alias for the combined-operation error class.
 */
export { ShoppingListItemOperationError as GroceryItemOperationError };
/**
 * Legacy-compatible public alias for combined-operation error codes.
 */
export type GroceryItemOperationErrorCode =
  ShoppingListItemOperationErrorCode;
/** Alternate public alias for the combined-operation error class. */
export { ShoppingListItemOperationError as CombinedShoppingListItemOperationError };
/** Public result type for adding an existing grocery item. */
export type AddExistingGroceryItemToShoppingListResult =
  ShoppingListItemOperationResult;
/** Public result type for creating and adding a grocery item. */
export type CreateAndAddGroceryItemToShoppingListResult =
  ShoppingListItemOperationResult;

const toGroceryItem = (record: GroceryItemRecord): GroceryItem => ({
  id: record.id,
  name: record.name,
  categoryId: record.categoryId,
  defaultQuantity: record.defaultQuantity,
  defaultUnit: record.defaultUnit,
  createdAt: record.createdAt,
  updatedAt: record.updatedAt,
});

function rejectValidStoreBranchId(value: unknown): asserts value is string {
  if (!isValidId(value)) {
    throw new ShoppingListItemOperationError(
      "INVALID_STORE_BRANCH_ID",
      "Store branch id must be a non-empty string.",
    );
  }
}

/**
 * Looks up a conflict only while the caller's current transaction is still
 * demonstrably active. The caller owns the transaction and this helper does
 * not open one.
 */
async function lookupUsableTransactionConflict<T>(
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

async function findShoppingList(
  database: GroceryListDatabase,
  storeBranchId: string,
) {
  return database.shoppingLists
    .where("storeBranchId")
    .equals(storeBranchId)
    .first();
}

/**
 * Adds an existing grocery item to a branch shopping list, reusing an existing
 * association exactly and incrementing the list's add sequence atomically.
 *
 * @param input Existing branch and grocery-item identifiers.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The grocery item, branch/item association, and newly created entry.
 * @throws Throws ShoppingListItemOperationError for invalid identifiers,
 * missing branch/list/item records, or an existing shopping-list entry.
 * Throws GroceryCatalogRetrievalError for malformed persisted grocery-item
 * records or an ID mismatch.
 * Passes through other persistence failures unchanged.
 * Malformed persisted association locations or regular designations are
 * rejected before entry creation.
 * @remarks The operation runs in one read/write transaction. An association
 * and entry insert, or the add-sequence update, are rolled back together if
 * the transaction aborts; preexisting records are not modified or deleted.
 * @limitations A transaction may pass through platform persistence failures
 * without translating them, except confirmed shopping-list entry constraint
 * conflicts.
 */
export async function addExistingGroceryItemToShoppingList(
  input: AddExistingGroceryItemToShoppingListInput,
  database: GroceryListDatabase = db,
): Promise<ShoppingListItemOperationResult> {
  rejectValidStoreBranchId(input?.storeBranchId);
  if (!isValidId(input?.groceryItemId)) {
    throw new ShoppingListItemOperationError(
      "INVALID_GROCERY_ITEM_ID",
      "Grocery item id must be a non-empty string.",
    );
  }

  const storeBranchId = input.storeBranchId.trim();
  const groceryItemId = input.groceryItemId.trim();
  await getDatabaseReadiness(database);

  return database.transaction(
    "rw",
    [
      database.storeBranches,
      database.groceryItems,
      database.shoppingLists,
      database.storeItemAssociations,
      database.shoppingListEntries,
    ],
    async () => {
      const branch = await database.storeBranches.get(storeBranchId);
      if (!branch) {
        throw new ShoppingListItemOperationError(
          "STORE_BRANCH_NOT_FOUND",
          "The store branch could not be found.",
        );
      }

      const shoppingList = await findShoppingList(database, storeBranchId);
      if (!shoppingList) {
        throw new ShoppingListItemOperationError(
          "SHOPPING_LIST_NOT_FOUND",
          "The shopping list could not be found.",
        );
      }
      if (!isValidNextAddSequence(shoppingList.nextAddSequence)) {
        throw new ShoppingListItemOperationError(
          "INVALID_ADD_SEQUENCE_COUNTER",
          "The list add-sequence counter is invalid.",
        );
      }

      const itemRecord = await database.groceryItems.get(groceryItemId);
      if (!itemRecord) {
        throw new ShoppingListItemOperationError(
          "GROCERY_ITEM_NOT_FOUND",
          "The grocery item could not be found.",
        );
      }
      const validatedItem = toValidatedGroceryItem(itemRecord);
      if (validatedItem.id !== groceryItemId) {
        throw new GroceryCatalogRetrievalError(
          "INVALID_GROCERY_ITEM",
          "The persisted grocery item record is invalid.",
        );
      }

      const existingEntry = await database.shoppingListEntries
        .where("[shoppingListId+groceryItemId]")
        .equals([shoppingList.id, groceryItemId])
        .first();
      if (existingEntry) {
        throw new ShoppingListItemOperationError(
          "SHOPPING_LIST_ENTRY_ALREADY_EXISTS",
          "A shopping-list entry already exists for this grocery item.",
        );
      }

      let association = await database.storeItemAssociations
        .where("[storeBranchId+groceryItemId]")
        .equals([storeBranchId, groceryItemId])
        .first();

      if (!association) {
        const timestamp = createTimestamp();
        const newAssociation: StoreItemAssociation = {
          id: generateId(),
          storeBranchId,
          groceryItemId,
          location: { type: "Unassigned" },
          isRegular: false,
          createdAt: timestamp,
          updatedAt: timestamp,
        };

        try {
          await database.storeItemAssociations.add(newAssociation);
          association = newAssociation;
        } catch (error: unknown) {
          if (isConstraintError(error)) {
            const matching = await lookupUsableTransactionConflict(() =>
              database.storeItemAssociations
                .where("[storeBranchId+groceryItemId]")
                .equals([storeBranchId, groceryItemId])
                .first(),
            );
            if (matching) {
              association = matching;
            } else {
              throw error;
            }
          } else {
            throw error;
          }
        }
      }
      if (!isValidLocation(association.location)) {
        throw new ShoppingListItemOperationError(
          "INVALID_PURCHASE_DESTINATION",
          "The persisted association has an invalid location.",
        );
      }
      if (typeof association.isRegular !== "boolean") {
        throw new ShoppingListItemOperationError(
          "INVALID_PURCHASE_STATE",
          "The persisted association has an invalid regular designation.",
        );
      }

      const timestamp = createTimestamp();
      const addSequence = shoppingList.nextAddSequence;
      const entry: ShoppingListEntry = {
        id: generateId(),
        shoppingListId: shoppingList.id,
        groceryItemId,
        quantity: validatedItem.defaultQuantity,
        unit: validatedItem.defaultUnit,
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
          const matching = await lookupUsableTransactionConflict(() =>
            database.shoppingListEntries
              .where("[shoppingListId+groceryItemId]")
              .equals([shoppingList.id, groceryItemId])
              .first(),
          );
          if (matching) {
            throw new ShoppingListItemOperationError(
              "SHOPPING_LIST_ENTRY_ALREADY_EXISTS",
              "A shopping-list entry already exists for this grocery item.",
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

      return {
        groceryItem: validatedItem,
        storeItemAssociation: association,
        shoppingListEntry: entry,
      };
    },
  );
}

/**
 * Creates a grocery item and adds it to a branch shopping list atomically.
 * A name conflict is rejected rather than switching to existing-item behavior.
 *
 * @param input Branch and new grocery-item details.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The created grocery item, branch/item association, and entry.
 * @throws Throws ShoppingListItemOperationError for invalid input, missing
 * branch/list records, duplicate normalized names, or record conflicts.
 * Invalid persisted add-sequence counters are rejected before writes.
 * Passes through other persistence failures unchanged.
 * @remarks The grocery item, association, shopping-list entry, and
 * nextAddSequence update execute in one read/write transaction. If any insert
 * or sequence update throws and aborts the transaction, no partial grocery
 * item, association, entry, or sequence change remains. Preexisting records
 * are not modified or deleted.
 * @limitations A transaction may pass through platform persistence failures
 * without translating them, except confirmed name/entry constraint conflicts.
 */
export async function createAndAddGroceryItemToShoppingList(
  input: CreateAndAddGroceryItemToShoppingListInput,
  database: GroceryListDatabase = db,
): Promise<ShoppingListItemOperationResult> {
  rejectValidStoreBranchId(input?.storeBranchId);
  if (!isValidName(input?.name)) {
    throw new ShoppingListItemOperationError(
      "INVALID_GROCERY_ITEM_NAME",
      "Grocery item name must be a non-empty string.",
    );
  }

  const storeBranchId = input.storeBranchId.trim();
  const name = input.name.trim();
  const normalizedName = normalizeName(name);
  const categoryId =
    input.categoryId === undefined ? null : input.categoryId;
  const defaultQuantity =
    input.defaultQuantity === undefined ? null : input.defaultQuantity;
  const defaultUnit =
    input.defaultUnit === undefined
      ? null
      : normalizeOptionalText(input.defaultUnit);

  if (!isValidCategoryId(categoryId)) {
    throw new ShoppingListItemOperationError(
      "INVALID_CATEGORY_ID",
      "Category id must be null or an approved grocery category.",
    );
  }
  if (!isValidQuantity(defaultQuantity)) {
    throw new ShoppingListItemOperationError(
      "INVALID_DEFAULT_QUANTITY",
      "Default quantity must be null or a positive cent-precision number.",
    );
  }
  if (!isValidUnit(input.defaultUnit === undefined ? null : input.defaultUnit)) {
    throw new ShoppingListItemOperationError(
      "INVALID_DEFAULT_UNIT",
      "Default unit must be null or a non-empty string.",
    );
  }

  await getDatabaseReadiness(database);

  return database.transaction(
    "rw",
    [
      database.storeBranches,
      database.groceryItems,
      database.shoppingLists,
      database.storeItemAssociations,
      database.shoppingListEntries,
    ],
    async () => {
      const branch = await database.storeBranches.get(storeBranchId);
      if (!branch) {
        throw new ShoppingListItemOperationError(
          "STORE_BRANCH_NOT_FOUND",
          "The store branch could not be found.",
        );
      }

      const shoppingList = await findShoppingList(database, storeBranchId);
      if (!shoppingList) {
        throw new ShoppingListItemOperationError(
          "SHOPPING_LIST_NOT_FOUND",
          "The shopping list could not be found.",
        );
      }
      if (!isValidNextAddSequence(shoppingList.nextAddSequence)) {
        throw new ShoppingListItemOperationError(
          "INVALID_ADD_SEQUENCE_COUNTER",
          "The list add-sequence counter is invalid.",
        );
      }

      const duplicateName = await database.groceryItems
        .where("normalizedName")
        .equals(normalizedName)
        .first();
      if (duplicateName) {
        throw new ShoppingListItemOperationError(
          "GROCERY_ITEM_NAME_CONFLICT",
          "A grocery item with this name already exists.",
        );
      }

      const timestamp = createTimestamp();
      const itemRecord: GroceryItemRecord = {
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
        await database.groceryItems.add(itemRecord);
      } catch (error: unknown) {
        if (isConstraintError(error)) {
          const matching = await lookupUsableTransactionConflict(() =>
            database.groceryItems
              .where("normalizedName")
              .equals(normalizedName)
              .first(),
          );
          if (matching) {
            throw new ShoppingListItemOperationError(
              "GROCERY_ITEM_NAME_CONFLICT",
              "A grocery item with this name already exists.",
              error,
            );
          }
        }
        throw error;
      }

      const existingEntry = await database.shoppingListEntries
        .where("[shoppingListId+groceryItemId]")
        .equals([shoppingList.id, itemRecord.id])
        .first();
      if (existingEntry) {
        throw new ShoppingListItemOperationError(
          "SHOPPING_LIST_ENTRY_ALREADY_EXISTS",
          "A shopping-list entry already exists for this grocery item.",
        );
      }

      const association: StoreItemAssociation = {
        id: generateId(),
        storeBranchId,
        groceryItemId: itemRecord.id,
        location: { type: "Unassigned" },
        isRegular: false,
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      if (!isValidLocation(association.location)) {
        throw new ShoppingListItemOperationError(
          "INVALID_PURCHASE_DESTINATION",
          "The persisted association has an invalid location.",
        );
      }
      if (typeof association.isRegular !== "boolean") {
        throw new ShoppingListItemOperationError(
          "INVALID_PURCHASE_STATE",
          "The persisted association has an invalid regular designation.",
        );
      }
      await database.storeItemAssociations.add(association);
      const persistedAssociation =
        await database.storeItemAssociations.get(association.id);
      if (!persistedAssociation ||
          !isValidLocation(persistedAssociation.location)) {
        throw new ShoppingListItemOperationError(
          "INVALID_PURCHASE_DESTINATION",
          "The persisted association has an invalid location.",
        );
      }
      if (typeof persistedAssociation.isRegular !== "boolean") {
        throw new ShoppingListItemOperationError(
          "INVALID_PURCHASE_STATE",
          "The persisted association has an invalid regular designation.",
        );
      }

      const addSequence = shoppingList.nextAddSequence;
      const entry: ShoppingListEntry = {
        id: generateId(),
        shoppingListId: shoppingList.id,
        groceryItemId: itemRecord.id,
        quantity: itemRecord.defaultQuantity,
        unit: itemRecord.defaultUnit,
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
          const matching = await lookupUsableTransactionConflict(() =>
            database.shoppingListEntries
              .where("[shoppingListId+groceryItemId]")
              .equals([shoppingList.id, itemRecord.id])
              .first(),
          );
          if (matching) {
            throw new ShoppingListItemOperationError(
              "SHOPPING_LIST_ENTRY_ALREADY_EXISTS",
              "A shopping-list entry already exists for this grocery item.",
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

      return {
        groceryItem: toGroceryItem(itemRecord),
        storeItemAssociation: association,
        shoppingListEntry: entry,
      };
    },
  );
}
