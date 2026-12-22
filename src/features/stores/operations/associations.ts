/** Store-item association creation and public association types. */
import {
  createTimestamp,
  generateId,
  type StoreItemAssociation,
} from "../../../shared/domain";
import {
  db,
  getDatabaseReadiness,
  type GroceryListDatabase,
} from "../../../shared/persistence";
import { isConstraintError, isValidId } from "./shared";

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

