/** Store branch creation and public branch types. */
import {
  createTimestamp,
  generateId,
  isValidName,
  normalizeName,
  type ShoppingList,
  type StoreBranch,
} from "../../../shared/domain";
import {
  db,
  getDatabaseReadiness,
  type GroceryListDatabase,
  type StoreBranchRecord,
} from "../../../shared/persistence";
import { isConstraintError, isValidId } from "./shared";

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
  routeVisits: record.routeVisits,
  createdAt: record.createdAt,
  updatedAt: record.updatedAt,
});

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

