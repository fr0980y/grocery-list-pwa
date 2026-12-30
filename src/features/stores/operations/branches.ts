/** Store branch creation and public branch types. */
import {
  createTimestamp,
  generateId,
  isValidName,
  isNullableAisleNumber,
  isValidTimestamp,
  normalizeName,
  type ShoppingList,
  type StoreBranch,
} from "../../../shared/domain";
import {
  db,
  getDatabaseReadiness,
  type GroceryListDatabase,
  type StoreBranchRecord,
  type StoreRecord,
} from "../../../shared/persistence";
import { isConstraintError, isValidId } from "./shared";
import { toShoppingList } from "./shopping-lists";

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

/** Input for renaming an existing store branch. */
export interface UpdateBranchInput {
  /** Branch display name. Leading and trailing whitespace is trimmed. */
  name: string;
}

export type BranchOperationErrorCode =
  | "INVALID_STORE_BRANCH_ID"
  | "STORE_BRANCH_NOT_FOUND"
  | "INVALID_STORE_BRANCH"
  | "INVALID_STORE_ID"
  | "STORE_NOT_FOUND"
  | "INVALID_STORE"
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

const toStoreBranch = (record: StoreBranchRecord): StoreBranch => ({
  id: record.id,
  storeId: record.storeId,
  name: record.name,
  lastUsedAisleNumber: record.lastUsedAisleNumber,
  createdAt: record.createdAt,
  updatedAt: record.updatedAt,
});

/**
 * Validates the complete persisted shape of a StoreBranch record.
 *
 * @param record Persisted StoreBranch candidate.
 * @param expectedStoreId Optional owning Store identifier used to verify the
 * branch relationship.
 * @returns True only when the record satisfies the existing branch retrieval
 * ID, name, normalization, aisle, and timestamp constraints.
 */
export function isValidStoreBranchRecord(
  record: StoreBranchRecord,
  expectedStoreId?: string,
): boolean {
  return (
    isValidId(record.id) &&
    record.id === record.id.trim() &&
    isValidId(record.storeId) &&
    record.storeId === record.storeId.trim() &&
    (expectedStoreId === undefined || record.storeId === expectedStoreId) &&
    isValidName(record.name) &&
    record.name === record.name.trim() &&
    typeof record.normalizedName === "string" &&
    normalizeName(record.name) === record.normalizedName &&
    isNullableAisleNumber(record.lastUsedAisleNumber) &&
    isValidTimestamp(record.createdAt) &&
    isValidTimestamp(record.updatedAt)
  );
}

/**
 * Validates a persisted Store and verifies that it owns the supplied branch.
 *
 * @param record Persisted Store candidate.
 * @param expectedId Owning Store identifier referenced by the branch.
 * @returns True only when the Store identity, name, normalization, and
 * timestamps satisfy the persisted Store contract.
 */
function isValidStoreRecord(record: StoreRecord, expectedId: string): boolean {
  return (
    isValidId(record.id) &&
    record.id === record.id.trim() &&
    record.id === expectedId &&
    isValidName(record.name) &&
    record.name === record.name.trim() &&
    typeof record.normalizedName === "string" &&
    normalizeName(record.name) === record.normalizedName &&
    isValidTimestamp(record.createdAt) &&
    isValidTimestamp(record.updatedAt)
  );
}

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
 * Retrieves every branch belonging to an existing store.
 *
 * @param storeId Existing store identifier.
 * @param database Optional database instance; defaults to the singleton.
 * @returns Public branch values sorted by display name.
 * @throws Throws BranchOperationError for invalid store IDs, missing stores,
 * or malformed persisted branch records. Passes through read failures.
 * @remarks This operation only reads persisted records and does not modify
 * branch or store state.
 */
export async function listStoreBranches(
  storeId: string,
  database: GroceryListDatabase = db,
): Promise<StoreBranch[]> {
  if (!isValidId(storeId)) {
    throw new BranchOperationError(
      "INVALID_STORE_ID",
      "Store id must be a non-empty string.",
    );
  }

  const normalizedStoreId = storeId.trim();
  await getDatabaseReadiness(database);

  const store = await database.stores.get(normalizedStoreId);
  if (!store) {
    throw new BranchOperationError(
      "STORE_NOT_FOUND",
      "The store could not be found.",
    );
  }

  const records = await database.storeBranches
    .where("storeId")
    .equals(normalizedStoreId)
    .toArray();

  const publicBranches = records.map((record) => {
    if (!isValidStoreBranchRecord(record, normalizedStoreId)) {
      throw new BranchOperationError(
        "INVALID_STORE_BRANCH",
        "The persisted store branch record is invalid.",
      );
    }
    return toStoreBranch(record);
  });

  return publicBranches.sort((left, right) => {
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
          routeVisits: [],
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
 * Renames an existing store branch without changing its identity or unrelated data.
 *
 * @param branchId Existing StoreBranch identifier.
 * @param input Branch display-name update input.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The unchanged or updated public StoreBranch value.
 * @throws Throws BranchOperationError for invalid identifiers or names, missing
 * or malformed branches and Stores, and normalized-name conflicts. Passes
 * through database readiness and unrelated persistence failures unchanged.
 * @remarks An exact trimmed-name match performs no write. Capitalization-only
 * changes persist while preserving the normalized name and uniqueness scope.
 */
export async function updateBranch(
  branchId: string,
  input: UpdateBranchInput,
  database: GroceryListDatabase = db,
): Promise<StoreBranch> {
  if (!isValidId(branchId)) {
    throw new BranchOperationError(
      "INVALID_STORE_BRANCH_ID",
      "Store branch id must be a non-empty string.",
    );
  }
  if (!isValidName(input?.name)) {
    throw new BranchOperationError(
      "INVALID_BRANCH_NAME",
      "Branch name must be a non-empty string.",
    );
  }

  await getDatabaseReadiness(database);

  const existing = await database.storeBranches.get(branchId);
  if (!existing) {
    throw new BranchOperationError(
      "STORE_BRANCH_NOT_FOUND",
      "The store branch could not be found.",
    );
  }
  if (
    existing.id !== branchId ||
    !isValidStoreBranchRecord(existing)
  ) {
    throw new BranchOperationError(
      "INVALID_STORE_BRANCH",
      "The persisted store branch record is invalid.",
    );
  }

  const store = await database.stores.get(existing.storeId);
  if (!store) {
    throw new BranchOperationError(
      "STORE_NOT_FOUND",
      "The store could not be found.",
    );
  }
  if (!isValidStoreRecord(store, existing.storeId)) {
    throw new BranchOperationError(
      "INVALID_STORE",
      "The persisted store record is invalid.",
    );
  }

  const name = input.name.trim();
  if (name === existing.name) {
    return toStoreBranch(existing);
  }

  const normalizedName = normalizeName(name);
  if (normalizedName !== existing.normalizedName) {
    const duplicate = await database.storeBranches
      .where("[storeId+normalizedName]")
      .equals([existing.storeId, normalizedName])
      .first();
    if (duplicate && duplicate.id !== existing.id) {
      throw new BranchOperationError(
        "BRANCH_NAME_CONFLICT",
        "A branch with this name already exists in the store.",
      );
    }
  }

  const updated: StoreBranchRecord = {
    ...existing,
    name,
    normalizedName,
    updatedAt: createTimestamp(),
  };

  try {
    await database.storeBranches.put(updated);
  } catch (error: unknown) {
    if (isConstraintError(error)) {
      try {
        const conflictingBranch = await database.storeBranches
          .where("[storeId+normalizedName]")
          .equals([existing.storeId, normalizedName])
          .first();
        if (conflictingBranch && conflictingBranch.id !== existing.id) {
          throw new BranchOperationError(
            "BRANCH_NAME_CONFLICT",
            "A branch with this name already exists in the store.",
            error,
          );
        }
      } catch (lookupError: unknown) {
        if (lookupError instanceof BranchOperationError) {
          throw lookupError;
        }
      }
      throw error;
    }
    throw error;
  }

  return toStoreBranch(updated);
}

