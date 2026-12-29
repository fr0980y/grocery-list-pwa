/** Store-item association creation and public association types. */
import {
  createTimestamp,
  generateId,
  isValidLocation,
  isValidName,
  isValidTimestamp,
  normalizeName,
  type Location,
  type StoreItemAssociation,
} from "../../../shared/domain";
import {
  db,
  getDatabaseReadiness,
  type GroceryListDatabase,
  type StoreRecord,
} from "../../../shared/persistence";
import { isConstraintError, isValidId } from "./shared";
import { isValidStoreBranchRecord } from "./branches";
import {
  GroceryCatalogRetrievalError,
  toGroceryItem,
} from "./grocery-items";

export interface CreateStoreItemAssociationInput {
  /** Existing store branch identifier. */
  storeBranchId: string;
  /** Existing global grocery-item identifier. */
  groceryItemId: string;
}

/** Update values for an existing branch-specific grocery-item association. */
export interface UpdateStoreItemAssociationInput {
  /** Stable association identifier. */
  associationId: string;
  /** Optional new shopping location. */
  location?: Location;
  /** Optional new regular-item designation. */
  isRegular?: boolean;
}

/** Public result for an association location/regular update. */
export interface UpdateStoreItemAssociationResult {
  storeItemAssociation: StoreItemAssociation;
  changed: boolean;
}

/**
 * Stable public error codes returned by association creation.
 */
export type AssociationOperationErrorCode =
  | "INVALID_STORE_BRANCH_ID"
  | "INVALID_GROCERY_ITEM_ID"
  | "INVALID_STORE_ITEM_ASSOCIATION_ID"
  | "NO_STORE_ITEM_ASSOCIATION_UPDATE_FIELDS"
  | "STORE_BRANCH_NOT_FOUND"
  | "INVALID_STORE"
  | "STORE_NOT_FOUND"
  | "GROCERY_ITEM_NOT_FOUND"
  | "STORE_ITEM_ASSOCIATION_NOT_FOUND"
  | "ASSOCIATION_ALREADY_EXISTS"
  | "INVALID_STORE_ITEM_ASSOCIATION"
  | "INVALID_STORE_BRANCH"
  | "INVALID_STORE_ITEM_ASSOCIATION_LOCATION"
  | "INVALID_STORE_ITEM_ASSOCIATION_REGULAR";

/**
 * Typed error for invalid association input or missing/conflicting records.
 */
export class AssociationOperationError extends Error {
  /** Stable public operation error code. */
  readonly code: AssociationOperationErrorCode;

  /** Underlying persistence error for a constraint conflict, when available. */
  readonly cause?: unknown;

  /**
   * Creates a typed association operation error.
   *
   * @param code Stable public operation error code.
   * @param message Optional human-readable explanation.
   * @param cause Optional underlying persistence or constraint error.
   */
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
 * Converts and validates a persisted association for public use.
 *
 * @param record Persisted StoreItemAssociation record.
 * @param storeBranchId Validated owning branch identifier.
 * @returns The public StoreItemAssociation value.
 * @throws Throws AssociationOperationError for malformed persisted fields,
 * including separate location and regular-designation errors.
 */
const toStoreItemAssociation = (
  record: StoreItemAssociation,
  storeBranchId: string,
): StoreItemAssociation => {
  if (
    !isValidId(record.id) ||
    record.id !== record.id.trim() ||
    record.storeBranchId !== storeBranchId ||
    !isValidId(record.groceryItemId) ||
    record.groceryItemId !== record.groceryItemId.trim()
  ) {
    throw new AssociationOperationError(
      "INVALID_STORE_ITEM_ASSOCIATION",
      "The persisted store item association record is invalid.",
    );
  }
  if (!isValidLocation(record.location)) {
    throw new AssociationOperationError(
      "INVALID_STORE_ITEM_ASSOCIATION_LOCATION",
      "The persisted store item association location is invalid.",
    );
  }
  if (typeof record.isRegular !== "boolean") {
    throw new AssociationOperationError(
      "INVALID_STORE_ITEM_ASSOCIATION_REGULAR",
      "The persisted store item association regular designation is invalid.",
    );
  }
  if (
    !isValidTimestamp(record.createdAt) ||
    !isValidTimestamp(record.updatedAt)
  ) {
    throw new AssociationOperationError(
      "INVALID_STORE_ITEM_ASSOCIATION",
      "The persisted store item association record is invalid.",
    );
  }

  return {
    id: record.id,
    storeBranchId: record.storeBranchId,
    groceryItemId: record.groceryItemId,
    location: record.location,
    isRegular: record.isRegular,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
};

/**
 * Compares two valid locations by their domain structure and values.
 *
 * @param left Existing location.
 * @param right Supplied location.
 * @returns True only when both locations represent the same location.
 */
const areLocationsStructurallyEqual = (
  left: Location,
  right: Location,
): boolean => {
  if (left.type !== right.type) return false;
  if (left.type === "Aisle" && right.type === "Aisle") {
    return left.aisleNumber === right.aisleNumber;
  }
  if (left.type === "Department" && right.type === "Department") {
    return left.departmentId === right.departmentId;
  }
  return left.type === "Unassigned";
};

/**
 * Validates a persisted Store record and its relationship to an owning branch.
 *
 * @param record Persisted Store candidate.
 * @param expectedId Owning Store identifier referenced by the branch.
 * @returns True only when the Store identity, name, normalized name, and
 * timestamps satisfy the persisted Store contract.
 */
const isValidStoreRecord = (
  record: StoreRecord,
  expectedId: string,
): boolean =>
  isValidId(record.id) &&
  record.id === record.id.trim() &&
  record.id === expectedId &&
  isValidName(record.name) &&
  record.name === record.name.trim() &&
  typeof record.normalizedName === "string" &&
  normalizeName(record.name) === record.normalizedName &&
  isValidTimestamp(record.createdAt) &&
  isValidTimestamp(record.updatedAt);

/**
 * Lists all persisted grocery-item associations for an existing store branch.
 *
 * @param storeBranchId Existing store-branch identifier.
 * @param database Optional database instance; defaults to the singleton.
 * @returns Associations sorted by case-insensitive grocery-item name, then ID.
 * @throws Throws AssociationOperationError for invalid IDs, missing or malformed
 * branches, missing owning stores or referenced items, and malformed
 * association records. Referenced malformed GroceryItem records throw
 * GroceryCatalogRetrievalError with INVALID_GROCERY_ITEM.
 * Passes through database readiness and read failures.
 * @remarks This operation only reads persisted records and does not modify
 * branches, grocery items, or associations.
 */
export async function listStoreItemAssociations(
  storeBranchId: string,
  database: GroceryListDatabase = db,
): Promise<StoreItemAssociation[]> {
  if (!isValidId(storeBranchId)) {
    throw new AssociationOperationError(
      "INVALID_STORE_BRANCH_ID",
      "Store branch id must be a non-empty string.",
    );
  }

  const normalizedStoreBranchId = storeBranchId.trim();
  await getDatabaseReadiness(database);

  const branch = await database.storeBranches.get(normalizedStoreBranchId);
  if (!branch) {
    throw new AssociationOperationError(
      "STORE_BRANCH_NOT_FOUND",
      "The store branch could not be found.",
    );
  }
  if (!isValidStoreBranchRecord(branch)) {
    throw new AssociationOperationError(
      "INVALID_STORE_BRANCH",
      "The persisted store branch record is invalid.",
    );
  }
  const store = await database.stores.get(branch.storeId);
  if (!store) {
    throw new AssociationOperationError(
      "STORE_NOT_FOUND",
      "The store owning the store branch could not be found.",
    );
  }

  const records = await database.storeItemAssociations
    .where("storeBranchId")
    .equals(normalizedStoreBranchId)
    .toArray();

  const sortedAssociations: Array<{
    association: StoreItemAssociation;
    itemName: string;
  }> = [];

  for (const record of records) {
    const association = toStoreItemAssociation(
      record,
      normalizedStoreBranchId,
    );
    const item = await database.groceryItems.get(record.groceryItemId);
    if (!item) {
      throw new AssociationOperationError(
        "GROCERY_ITEM_NOT_FOUND",
        "The grocery item referenced by the association could not be found.",
      );
    }
    const groceryItem = toGroceryItem(item);
    sortedAssociations.push({
      association,
      itemName: groceryItem.name,
    });
  }

  sortedAssociations.sort((left, right) => {
    const nameComparison = left.itemName.localeCompare(
      right.itemName,
      "en-US",
      { sensitivity: "base" },
    );
    if (nameComparison !== 0) return nameComparison;

    return left.association.id.localeCompare(
      right.association.id,
      "en-US",
      { sensitivity: "base" },
    );
  });

  return sortedAssociations.map(({ association }) => association);
}

/**
 * Retrieves one association by store branch and global grocery item.
 *
 * @param storeBranchId Existing store-branch identifier.
 * @param groceryItemId Existing global grocery-item identifier.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The matching public association, or undefined when the pair has no
 * association.
 * @throws Throws AssociationOperationError for invalid IDs, missing or malformed
 * branches, missing owning stores or item parents, and malformed persisted
 * association records. A malformed referenced GroceryItem throws
 * GroceryCatalogRetrievalError with INVALID_GROCERY_ITEM. Passes through database
 * readiness and read failures.
 * @remarks Both parent records are required before the association lookup. This
 * operation only reads records and does not modify persisted state.
 */
export async function getStoreItemAssociation(
  storeBranchId: string,
  groceryItemId: string,
  database: GroceryListDatabase = db,
): Promise<StoreItemAssociation | undefined> {
  if (!isValidId(storeBranchId)) {
    throw new AssociationOperationError(
      "INVALID_STORE_BRANCH_ID",
      "Store branch id must be a non-empty string.",
    );
  }
  if (!isValidId(groceryItemId)) {
    throw new AssociationOperationError(
      "INVALID_GROCERY_ITEM_ID",
      "Grocery item id must be a non-empty string.",
    );
  }

  const normalizedStoreBranchId = storeBranchId.trim();
  const normalizedGroceryItemId = groceryItemId.trim();
  await getDatabaseReadiness(database);

  const branch = await database.storeBranches.get(normalizedStoreBranchId);
  if (!branch) {
    throw new AssociationOperationError(
      "STORE_BRANCH_NOT_FOUND",
      "The store branch could not be found.",
    );
  }
  if (!isValidStoreBranchRecord(branch)) {
    throw new AssociationOperationError(
      "INVALID_STORE_BRANCH",
      "The persisted store branch record is invalid.",
    );
  }
  const store = await database.stores.get(branch.storeId);
  if (!store) {
    throw new AssociationOperationError(
      "STORE_NOT_FOUND",
      "The store owning the store branch could not be found.",
    );
  }

  const item = await database.groceryItems.get(normalizedGroceryItemId);
  if (!item) {
    throw new AssociationOperationError(
      "GROCERY_ITEM_NOT_FOUND",
      "The grocery item could not be found.",
    );
  }
  toGroceryItem(item);

  const record = await database.storeItemAssociations
    .where("[storeBranchId+groceryItemId]")
    .equals([normalizedStoreBranchId, normalizedGroceryItemId])
    .first();
  if (!record) return undefined;

  return toStoreItemAssociation(record, normalizedStoreBranchId);
}

/**
 * Creates an unassigned, non-regular association between a branch and item.
 *
 * @param input Branch and grocery-item identifiers.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The newly created public StoreItemAssociation value.
 * @throws Throws AssociationOperationError for invalid or missing references,
 * including malformed Store or StoreBranch records, and for confirmed duplicate
 * associations. A malformed GroceryItem throws GroceryCatalogRetrievalError
 * with INVALID_GROCERY_ITEM. Passes through other persistence failures unchanged.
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
        database.stores,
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
        if (
          !isValidStoreBranchRecord(branch) ||
          branch.id !== storeBranchId
        ) {
          throw new AssociationOperationError(
            "INVALID_STORE_BRANCH",
            "The persisted store branch record is invalid.",
          );
        }

        const store = await database.stores.get(branch.storeId);
        if (!store) {
          throw new AssociationOperationError(
            "STORE_NOT_FOUND",
            "The store owning the store branch could not be found.",
          );
        }
        if (!isValidStoreRecord(store, branch.storeId)) {
          throw new AssociationOperationError(
            "INVALID_STORE",
            "The persisted store record is invalid.",
          );
        }

        const item = await database.groceryItems.get(groceryItemId);
        if (!item) {
          throw new AssociationOperationError(
            "GROCERY_ITEM_NOT_FOUND",
            "The grocery item could not be found.",
          );
        }
        toGroceryItem(item);
        if (item.id !== groceryItemId) {
          throw new GroceryCatalogRetrievalError(
            "INVALID_GROCERY_ITEM",
            "The persisted grocery item record is invalid.",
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
 * Updates an existing association's location and/or regular designation.
 *
 * @param input Stable association identifier and optional location/regular
 * values.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The existing or updated public association and whether persistence
 * wrote either record.
 * @throws Throws AssociationOperationError for invalid identifiers or update
 * values, missing or malformed associations and parents, and invalid persisted
 * Store, StoreBranch, or association values. Malformed grocery-item records
 * throw GroceryCatalogRetrievalError with INVALID_GROCERY_ITEM. Persistence
 * failures pass through unchanged.
 * @remarks Association and branch preference writes participate in one read/write
 * transaction. No-op updates perform no persistence write and preserve timestamps.
 */
export async function updateStoreItemAssociation(
  input: UpdateStoreItemAssociationInput,
  database: GroceryListDatabase = db,
): Promise<UpdateStoreItemAssociationResult> {
  const associationIdValue = input?.associationId;
  if (!isValidId(associationIdValue)) {
    throw new AssociationOperationError(
      "INVALID_STORE_ITEM_ASSOCIATION_ID",
      "Store item association id must be a non-empty string.",
    );
  }

  const locationSupplied = input.location !== undefined;
  const isRegularSupplied = input.isRegular !== undefined;
  if (!locationSupplied && !isRegularSupplied) {
    throw new AssociationOperationError(
      "NO_STORE_ITEM_ASSOCIATION_UPDATE_FIELDS",
      "At least one of location or isRegular must be supplied.",
    );
  }

  if (locationSupplied && !isValidLocation(input.location)) {
    throw new AssociationOperationError(
      "INVALID_STORE_ITEM_ASSOCIATION_LOCATION",
      "The supplied store item association location is invalid.",
    );
  }
  if (isRegularSupplied && typeof input.isRegular !== "boolean") {
    throw new AssociationOperationError(
      "INVALID_STORE_ITEM_ASSOCIATION_REGULAR",
      "The supplied regular designation must be a boolean.",
    );
  }

  const suppliedLocation = locationSupplied ? input.location : undefined;
  const suppliedIsRegular = isRegularSupplied ? input.isRegular : undefined;

  const associationId = associationIdValue.trim();
  await getDatabaseReadiness(database);

  return database.transaction(
    "rw",
    [
      database.storeItemAssociations,
      database.storeBranches,
      database.stores,
      database.groceryItems,
    ],
    async () => {
      const record = await database.storeItemAssociations.get(associationId);
      if (!record) {
        throw new AssociationOperationError(
          "STORE_ITEM_ASSOCIATION_NOT_FOUND",
          "The store item association could not be found.",
        );
      }
      if (
        record.id !== associationId ||
        !isValidId(record.storeBranchId) ||
        record.storeBranchId !== record.storeBranchId.trim() ||
        !isValidId(record.groceryItemId) ||
        record.groceryItemId !== record.groceryItemId.trim()
      ) {
        throw new AssociationOperationError(
          "INVALID_STORE_ITEM_ASSOCIATION",
          "The persisted store item association record is invalid.",
        );
      }

      const existing = toStoreItemAssociation(record, record.storeBranchId);

      const branch = await database.storeBranches.get(record.storeBranchId);
      if (!branch) {
        throw new AssociationOperationError(
          "STORE_BRANCH_NOT_FOUND",
          "The store branch could not be found.",
        );
      }
      if (
        !isValidStoreBranchRecord(branch) ||
        branch.id !== record.storeBranchId
      ) {
        throw new AssociationOperationError(
          "INVALID_STORE_BRANCH",
          "The persisted store branch record is invalid.",
        );
      }

      const store = await database.stores.get(branch.storeId);
      if (!store) {
        throw new AssociationOperationError(
          "STORE_NOT_FOUND",
          "The store owning the store branch could not be found.",
        );
      }
      if (!isValidStoreRecord(store, branch.storeId)) {
        throw new AssociationOperationError(
          "INVALID_STORE",
          "The persisted store record is invalid.",
        );
      }

      const item = await database.groceryItems.get(record.groceryItemId);
      if (!item) {
        throw new AssociationOperationError(
          "GROCERY_ITEM_NOT_FOUND",
          "The grocery item could not be found.",
        );
      }
      toGroceryItem(item);
      if (item.id !== record.groceryItemId) {
        throw new GroceryCatalogRetrievalError(
          "INVALID_GROCERY_ITEM",
          "The persisted grocery item record is invalid.",
        );
      }

      const locationChanged =
        locationSupplied &&
        suppliedLocation !== undefined &&
        !areLocationsStructurallyEqual(existing.location, suppliedLocation);
      const isRegularChanged =
        isRegularSupplied &&
        suppliedIsRegular !== undefined &&
        existing.isRegular !== suppliedIsRegular;

      if (!locationChanged && !isRegularChanged) {
        return { storeItemAssociation: existing, changed: false };
      }

      const timestamp = createTimestamp();
      const updatedAssociation: StoreItemAssociation = {
        ...record,
        ...(locationChanged && suppliedLocation !== undefined
          ? { location: suppliedLocation }
          : {}),
        ...(isRegularChanged && suppliedIsRegular !== undefined
          ? { isRegular: suppliedIsRegular }
          : {}),
        updatedAt: timestamp,
      };

      const aisleChanged =
        locationChanged &&
        updatedAssociation.location.type === "Aisle";
      const branchPreferenceChanged =
        aisleChanged &&
        updatedAssociation.location.type === "Aisle" &&
        branch.lastUsedAisleNumber !==
          updatedAssociation.location.aisleNumber;

      await database.storeItemAssociations.put(updatedAssociation);

      if (branchPreferenceChanged) {
        await database.storeBranches.put({
          ...branch,
          lastUsedAisleNumber:
            updatedAssociation.location.type === "Aisle"
              ? updatedAssociation.location.aisleNumber
              : branch.lastUsedAisleNumber,
          updatedAt: timestamp,
        });
      }

      return {
        storeItemAssociation: toStoreItemAssociation(
          updatedAssociation,
          record.storeBranchId,
        ),
        changed: true,
      };
    },
  );
};

