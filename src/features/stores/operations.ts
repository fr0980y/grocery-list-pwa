/**
 * Store, branch, and store-item association operations for local records.
 *
 * Persistence-only normalized names are handled here and are not exposed
 * through public Store, StoreBranch, or StoreItemAssociation domain types.
 */
import {
  createTimestamp,
  generateId,
  isValidName,
  normalizeName,
  type Store,
  type StoreBranch,
  type ShoppingList,
  type ShoppingListEntry,
  type StoreItemAssociation,
} from "../../shared/domain";
import {
  db,
  getDatabaseReadiness,
  GroceryListDatabase,
  type StoreBranchRecord,
  type StoreRecord,
} from "../../shared/persistence";

/**
 * Input for creating a store.
 */
export interface CreateStoreInput {
  /** Display name. Leading and trailing whitespace is trimmed; must contain non-whitespace text. */
  name: string;
}

/**
 * Input for renaming an existing store.
 */
export interface UpdateStoreInput {
  /** Display name. Leading and trailing whitespace is trimmed; must contain non-whitespace text. */
  name: string;
}

/**
 * Input for creating a branch and its independent shopping list.
 */
export interface CreateBranchInput {
  /** Existing store identifier that owns the branch. */
  storeId: string;
  /** Display name. Leading and trailing whitespace is trimmed; must contain non-whitespace text. */
  name: string;
}

/**
 * Public records created by a successful branch creation.
 */
export interface CreateBranchResult {
  /** The newly created store branch. */
  branch: StoreBranch;
  /** The empty shopping list owned by the branch. */
  shoppingList: ShoppingList;
}

/**
 * Input for creating an association between a branch and a grocery item.
 */
export interface CreateStoreItemAssociationInput {
  /** Existing store branch identifier. */
  storeBranchId: string;
  /** Existing global grocery-item identifier. */
  groceryItemId: string;
}

/**
 * Stable public error codes returned by association creation.
 */
export type AssociationOperationErrorCode =
  | "INVALID_STORE_BRANCH_ID"
  | "INVALID_GROCERY_ITEM_ID"
  | "STORE_BRANCH_NOT_FOUND"
  | "GROCERY_ITEM_NOT_FOUND"
  | "ASSOCIATION_ALREADY_EXISTS";

/**
 * Typed error for invalid association input or missing/conflicting records.
 */
export class AssociationOperationError extends Error {
  /** Stable public operation error code. */
  readonly code: AssociationOperationErrorCode;

  /** Underlying persistence error for a constraint conflict, when available. */
  readonly cause?: unknown;

  constructor(
    code: AssociationOperationErrorCode,
    message?: string,
    cause?: unknown,
  ) {
    super(message ?? code);
    this.name = "AssociationOperationError";
    this.code = code;
    this.cause = cause;
  }
}

/**
 * Input for creating an entry using an existing branch association.
 */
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
  | "SHOPPING_LIST_NOT_FOUND"
  | "STORE_ITEM_ASSOCIATION_NOT_FOUND"
  | "GROCERY_ITEM_NOT_FOUND"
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
 * Stable public error codes returned by store operations.
 *
 * INVALID_STORE_ID rejects a blank or non-string ID. INVALID_STORE_NAME rejects
 * a blank or non-string name. STORE_NOT_FOUND means an update ID has no record.
 * STORE_NAME_CONFLICT means the normalized name belongs to another store or the
 * create/update would violate the database unique index.
 */
export type StoreOperationErrorCode =
  | "INVALID_STORE_ID"
  | "INVALID_STORE_NAME"
  | "STORE_NOT_FOUND"
  | "STORE_NAME_CONFLICT";

/**
 * Typed error for invalid store input, missing stores, or store-name conflicts.
 */
export class StoreOperationError extends Error {
  /** Stable public operation error code. */
  readonly code: StoreOperationErrorCode;

  /** Underlying persistence error for a constraint conflict, when available. */
  readonly cause?: unknown;

  /**
   * Creates a store operation error.
   *
   * @param code Stable operation error code.
   * @param message Optional human-readable explanation.
   * @param cause Optional underlying persistence error.
   */
  constructor(code: StoreOperationErrorCode, message?: string, cause?: unknown) {
    super(message ?? code);
    this.name = "StoreOperationError";
    this.code = code;
    this.cause = cause;
  }
}

/**
 * Stable public error codes returned by branch creation.
 */
export type BranchOperationErrorCode =
  | "INVALID_STORE_ID"
  | "STORE_NOT_FOUND"
  | "INVALID_BRANCH_NAME"
  | "BRANCH_NAME_CONFLICT";

/**
 * Typed error for invalid branch input or branch-name conflicts.
 */
export class BranchOperationError extends Error {
  /** Stable public operation error code. */
  readonly code: BranchOperationErrorCode;

  /** Underlying persistence error for a constraint conflict, when available. */
  readonly cause?: unknown;

  constructor(code: BranchOperationErrorCode, message?: string, cause?: unknown) {
    super(message ?? code);
    this.name = "BranchOperationError";
    this.code = code;
    this.cause = cause;
  }
}

/**
 * Removes persistence-only fields before returning a public Store value.
 *
 * @param record Persisted store record.
 * @returns The public Store domain value.
 */
const toStore = (record: StoreRecord): Store => ({
  id: record.id,
  name: record.name,
  createdAt: record.createdAt,
  updatedAt: record.updatedAt,
});

/**
 * Converts a persisted branch record to the public StoreBranch value.
 */
const toStoreBranch = (record: StoreBranchRecord): StoreBranch => ({
  id: record.id,
  storeId: record.storeId,
  name: record.name,
  lastUsedAisleNumber: record.lastUsedAisleNumber,
  createdAt: record.createdAt,
  updatedAt: record.updatedAt,
});

/**
 * Converts a persisted shopping-list record to the public ShoppingList value.
 */
const toShoppingList = (record: ShoppingList): ShoppingList => ({
  id: record.id,
  storeBranchId: record.storeBranchId,
  nextAddSequence: record.nextAddSequence,
  nextPurchaseSequence: record.nextPurchaseSequence,
  createdAt: record.createdAt,
  updatedAt: record.updatedAt,
});

const isValidId = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

/**
 * Rejects whitespace-only or non-string store IDs.
 *
 * @param id ID value to validate.
 * @throws Throws a StoreOperationError with INVALID_STORE_ID.
 */
function rejectInvalidId(id: unknown): asserts id is string {
  if (!isValidId(id)) {
    throw new StoreOperationError(
      "INVALID_STORE_ID",
      "Store id must be a non-empty string.",
    );
  }
}

/**
 * Rejects blank store names.
 *
 * @param name Name value to validate.
 * @throws Throws a StoreOperationError with INVALID_STORE_NAME.
 */
function rejectInvalidName(name: unknown): asserts name is string {
  if (!isValidName(name)) {
    throw new StoreOperationError(
      "INVALID_STORE_NAME",
      "Store name must be a non-empty string.",
    );
  }
}

/**
 * Rejects invalid branch creation input.
 */
function rejectInvalidBranchInput(storeId: unknown, name: unknown): void {
  if (!isValidId(storeId)) {
    throw new BranchOperationError(
      "INVALID_STORE_ID",
      "Store id must be a non-empty string.",
    );
  }
  if (!isValidName(name)) {
    throw new BranchOperationError(
      "INVALID_BRANCH_NAME",
      "Branch name must be a non-empty string.",
    );
  }
}

/**
 * Identifies Dexie unique-index constraint failures.
 *
 * @param error Caught persistence error.
 * @returns True when the error is a Dexie ConstraintError.
 */
const isConstraintError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "name" in error &&
  error.name === "ConstraintError";

/**
 * Creates a store with a trimmed display name and normalized unique name.
 *
 * @param input Store creation input.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The persisted public Store value.
 * @throws Passes through database initialization and non-conflict persistence
 * errors. Throws StoreOperationError with INVALID_STORE_NAME or
 * STORE_NAME_CONFLICT for invalid or duplicate names.
 */
export async function createStore(
  input: CreateStoreInput,
  database: GroceryListDatabase = db,
): Promise<Store> {
  rejectInvalidName(input?.name);
  const name = input.name.trim();
  const normalizedName = normalizeName(name);

  await getDatabaseReadiness(database);

  const timestamp = createTimestamp();
  const record: StoreRecord = {
    id: generateId(),
    name,
    normalizedName,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  try {
    await database.stores.add(record);
  } catch (error: unknown) {
    if (isConstraintError(error)) {
      throw new StoreOperationError(
        "STORE_NAME_CONFLICT",
        "A store with this name already exists.",
        error,
      );
    }
    throw error;
  }

  return toStore(record);
};

/**
 * Creates a store branch and its independent empty shopping list atomically.
 *
 * @param input Store identifier and branch display name.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The newly created public branch and shopping-list values.
 * @throws Throws BranchOperationError for invalid input, missing stores, or
 * duplicate names. Passes through other database persistence failures.
 */
export async function createBranch(
  input: CreateBranchInput,
  database: GroceryListDatabase = db,
): Promise<CreateBranchResult> {
  rejectInvalidBranchInput(input?.storeId, input?.name);
  const storeId = input.storeId.trim();
  const name = input.name.trim();
  const normalizedName = normalizeName(name);

  await getDatabaseReadiness(database);
  const timestamp = createTimestamp();
  const branchId = generateId();
  const listId = generateId();

  try {
    const records = await database.transaction(
      "rw",
      [database.storeBranches, database.shoppingLists, database.stores],
      async () => {
        const store = await database.stores.get(storeId);
        if (!store) {
          throw new BranchOperationError(
            "STORE_NOT_FOUND",
            "The store could not be found.",
          );
        }

        const duplicate = await database.storeBranches
          .where("[storeId+normalizedName]")
          .equals([storeId, normalizedName])
          .first();
        if (duplicate) {
          throw new BranchOperationError(
            "BRANCH_NAME_CONFLICT",
            "A branch with this name already exists in the store.",
          );
        }

        const branch: StoreBranchRecord = {
          id: branchId,
          storeId,
          name,
          normalizedName,
          lastUsedAisleNumber: null,
          createdAt: timestamp,
          updatedAt: timestamp,
        };
        const shoppingList: ShoppingList = {
          id: listId,
          storeBranchId: branchId,
          nextAddSequence: 1,
          nextPurchaseSequence: 1,
          createdAt: timestamp,
          updatedAt: timestamp,
        };

        await database.storeBranches.add(branch);
        await database.shoppingLists.add(shoppingList);

        return { branch, shoppingList };
      },
    );

    return {
      branch: toStoreBranch(records.branch),
      shoppingList: toShoppingList(records.shoppingList),
    };
  } catch (error: unknown) {
    if (error instanceof BranchOperationError) {
      throw error;
    }
    if (isConstraintError(error)) {
      const conflictingBranch = await database.storeBranches
        .where("[storeId+normalizedName]")
        .equals([storeId, normalizedName])
        .first();
      if (conflictingBranch) {
        throw new BranchOperationError(
          "BRANCH_NAME_CONFLICT",
          "A branch with this name already exists in the store.",
          error,
        );
      }
    }
    throw error;
  }
};

/**
 * Creates an unassigned, non-regular association between a branch and item.
 *
 * @param input Branch and grocery-item identifiers.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The newly created public StoreItemAssociation value.
 * @throws Throws AssociationOperationError for invalid or missing references,
 * and for confirmed duplicate associations. Passes through other persistence
 * failures unchanged.
 */
export async function createStoreItemAssociation(
  input: CreateStoreItemAssociationInput,
  database: GroceryListDatabase = db,
): Promise<StoreItemAssociation> {
  const storeBranchIdValue = input?.storeBranchId;
  if (!isValidId(storeBranchIdValue)) {
    throw new AssociationOperationError(
      "INVALID_STORE_BRANCH_ID",
      "Store branch id must be a non-empty string.",
    );
  }

  const groceryItemIdValue = input?.groceryItemId;
  if (!isValidId(groceryItemIdValue)) {
    throw new AssociationOperationError(
      "INVALID_GROCERY_ITEM_ID",
      "Grocery item id must be a non-empty string.",
    );
  }

  const storeBranchId = storeBranchIdValue.trim();
  const groceryItemId = groceryItemIdValue.trim();

  await getDatabaseReadiness(database);
  const timestamp = createTimestamp();
  const association: StoreItemAssociation = {
    id: generateId(),
    storeBranchId,
    groceryItemId,
    location: { type: "Unassigned" },
    isRegular: false,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  try {
    await database.transaction(
      "rw",
      [
        database.storeBranches,
        database.groceryItems,
        database.storeItemAssociations,
      ],
      async () => {
        const branch = await database.storeBranches.get(storeBranchId);
        if (!branch) {
          throw new AssociationOperationError(
            "STORE_BRANCH_NOT_FOUND",
            "The store branch could not be found.",
          );
        }

        const item = await database.groceryItems.get(groceryItemId);
        if (!item) {
          throw new AssociationOperationError(
            "GROCERY_ITEM_NOT_FOUND",
            "The grocery item could not be found.",
          );
        }

        const existing = await database.storeItemAssociations
          .where("[storeBranchId+groceryItemId]")
          .equals([storeBranchId, groceryItemId])
          .first();
        if (existing) {
          throw new AssociationOperationError(
            "ASSOCIATION_ALREADY_EXISTS",
            "An association between this branch and item already exists.",
          );
        }

        await database.storeItemAssociations.add(association);
      },
    );

    return association;
  } catch (error: unknown) {
    if (error instanceof AssociationOperationError) {
      throw error;
    }
    if (isConstraintError(error)) {
      let matching: StoreItemAssociation | undefined;
      try {
        matching = await database.storeItemAssociations
          .where("[storeBranchId+groceryItemId]")
          .equals([storeBranchId, groceryItemId])
          .first();
      } catch {
        throw error;
      }
      if (matching) {
        throw new AssociationOperationError(
          "ASSOCIATION_ALREADY_EXISTS",
          "An association between this branch and item already exists.",
          error,
        );
      }
    }
    throw error;
  }
};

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
 * Retrieves a store by ID.
 *
 * @param id Store ID.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The matching public Store, or undefined when it does not exist.
 * @throws Throws StoreOperationError with INVALID_STORE_ID for a blank ID.
 * Passes through database initialization and read failures.
 */
export async function getStore(
  id: string,
  database: GroceryListDatabase = db,
): Promise<Store | undefined> {
  rejectInvalidId(id);
  await getDatabaseReadiness(database);

  const record = await database.stores.get(id);
  return record ? toStore(record) : undefined;
};

/**
 * Retrieves stores in case-insensitive alphabetical display-name order.
 *
 * @param database Optional database instance; defaults to the singleton.
 * @returns All public Store values.
 * @throws Passes through database initialization and read failures.
 */
export async function listStores(
  database: GroceryListDatabase = db,
): Promise<Store[]> {
  await getDatabaseReadiness(database);

  const records = await database.stores.toArray();
  return records
    .map(toStore)
    .sort((left, right) =>
      left.name.localeCompare(right.name, "en-US", {
        sensitivity: "base",
      }),
    );
};

/**
 * Renames a store while preserving its ID, creation timestamp, and
 * normalized-name uniqueness.
 *
 * An exact trimmed-name match performs no write. Capitalization-only changes
 * are persisted, and names owned by another store are rejected.
 *
 * @param id Store ID.
 * @param input Store rename input.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The unchanged or updated public Store value.
 * @throws Throws StoreOperationError for invalid input, missing stores, or
 * normalized-name conflicts.
 * Passes through database initialization and non-conflict persistence errors.
 */
export async function updateStore(
  id: string,
  input: UpdateStoreInput,
  database: GroceryListDatabase = db,
): Promise<Store> {
  rejectInvalidId(id);
  rejectInvalidName(input?.name);

  await getDatabaseReadiness(database);

  const existing = await database.stores.get(id);
  if (!existing) {
    throw new StoreOperationError(
      "STORE_NOT_FOUND",
      "The store could not be found.",
    );
  }

  const name = input.name.trim();
  const normalizedName = normalizeName(name);

  if (name === existing.name) {
    return toStore(existing);
  }

  if (normalizedName !== existing.normalizedName) {
    const duplicate = await database.stores
      .where("normalizedName")
      .equals(normalizedName)
      .first();
    if (duplicate && duplicate.id !== existing.id) {
      throw new StoreOperationError(
        "STORE_NAME_CONFLICT",
        "A store with this name already exists.",
      );
    }
  }

  const updated: StoreRecord = {
    ...existing,
    name,
    normalizedName,
    updatedAt: createTimestamp(),
  };

  try {
    await database.stores.put(updated);
  } catch (error: unknown) {
    if (isConstraintError(error)) {
      throw new StoreOperationError(
        "STORE_NAME_CONFLICT",
        "A store with this name already exists.",
        error,
      );
    }
    throw error;
  }

  return toStore(updated);
};
