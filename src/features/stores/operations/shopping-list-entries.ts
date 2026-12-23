/** Shopping-list entry creation and public entry types. */
import {
  addRouteVisit,
  createTimestamp,
  generateId,
  isPositiveSafeInteger,
  isValidLocation,
  isValidPurchaseState,
  isValidRouteVisitHistory,
  type Location,
  type ShoppingList,
  type ShoppingListEntry,
  type StoreBranch,
  type StoreItemAssociation,
} from "../../../shared/domain";
import {
  db,
  getDatabaseReadiness,
  type GroceryListDatabase,
} from "../../../shared/persistence";
import {
  isConstraintError,
  isValidId,
  isValidNextAddSequence,
} from "./shared";

export interface CreateShoppingListEntryInput {
  /** Existing shopping-list identifier. */
  shoppingListId: string;
  /** Existing association owned by the shopping list's branch. */
  storeItemAssociationId: string;
}

export type AislePurchaseDestination = Extract<Location, { type: "Aisle" }>;
export type DepartmentPurchaseDestination = Extract<
  Location,
  { type: "Department" }
>;

/** Resolution supplied for an Unassigned purchase after UI prompt handling. */
export type UnassignedPurchaseResolution =
  | {
      kind: "selected";
      location: AislePurchaseDestination | DepartmentPurchaseDestination;
      makeRegular: boolean;
    }
  | {
      kind: "dismissed";
    };

/** Input for purchasing or re-purchasing one shopping-list entry. */
export interface PurchaseShoppingListEntryInput {
  /** Existing shopping-list entry identifier. */
  entryId: string;
  /** Explicit UI resolution required when the persisted location is Unassigned. */
  unassignedResolution?: UnassignedPurchaseResolution;
}

/** Public result for a purchase operation. */
export interface PurchaseShoppingListEntryResult {
  shoppingListEntry: ShoppingListEntry;
  shoppingList: ShoppingList;
  storeItemAssociation: StoreItemAssociation;
  storeBranch: StoreBranch;
  changed: boolean;
}

/** Public result for an unpurchase operation. */
export interface UnpurchaseShoppingListEntryResult {
  shoppingListEntry: ShoppingListEntry;
  changed: boolean;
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
  | "STORE_BRANCH_NOT_FOUND"
  | "ASSOCIATION_LIST_INCOMPATIBLE"
  | "SHOPPING_LIST_ENTRY_ALREADY_EXISTS"
  | "INVALID_ADD_SEQUENCE_COUNTER"
  | "INVALID_PURCHASE_SEQUENCE_COUNTER"
  | "INVALID_UNASSIGNED_PURCHASE_RESOLUTION"
  | "UNASSIGNED_DESTINATION_REQUIRED"
  | "INVALID_PURCHASE_DESTINATION"
  | "INVALID_PURCHASE_STATE"
  | "INVALID_ROUTE_HISTORY";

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
 * compound-key conflicts or malformed add-sequence counters. Passes through
 * other persistence failures. Malformed persisted association locations or
 * regular designations are rejected before entry creation.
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

      const association = await database.storeItemAssociations.get(storeItemAssociationId);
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

      if (!isValidLocation(association.location)) {
        throw new ShoppingListEntryOperationError(
          "INVALID_PURCHASE_DESTINATION",
          "The persisted association has an invalid location.",
        );
      }

      if (typeof association.isRegular !== "boolean") {
        throw new ShoppingListEntryOperationError(
          "INVALID_PURCHASE_STATE",
          "The persisted association has an invalid regular designation.",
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
      if (!isValidNextAddSequence(shoppingList.nextAddSequence)) {
        throw new ShoppingListEntryOperationError(
          "INVALID_ADD_SEQUENCE_COUNTER",
          "The list add-sequence counter is invalid.",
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
 * Purchases or re-purchases a shopping-list entry atomically.
 *
 * UI prompt resolution must occur before calling this operation. For an
 * Unassigned entry, pass either an explicit selected destination or dismissal;
 * for an already-assigned entry, omit resolution.
 * Already-purchased entries are validated and remain read-only no-ops.
 *
 * @param input Entry identifier and optional resolved Unassigned destination.
 * @param database Optional database instance; defaults to the singleton.
 * @returns Updated records and whether the entry was actually purchased.
 * @throws Typed errors for invalid identifiers, persisted relationships,
 * purchase state, route history, resolution, or sequence counters.
 */
export async function purchaseShoppingListEntry(
  input: PurchaseShoppingListEntryInput,
  database: GroceryListDatabase = db,
): Promise<PurchaseShoppingListEntryResult> {
  const entryIdValue = input?.entryId;
  if (!isValidId(entryIdValue)) {
    throw new ShoppingListEntryOperationError(
      "INVALID_SHOPPING_LIST_ENTRY_ID",
      "Shopping-list entry id must be a non-empty string.",
    );
  }
  const entryId = entryIdValue.trim();
  await getDatabaseReadiness(database);

  return database.transaction(
    "rw",
    [
      database.shoppingListEntries,
      database.shoppingLists,
      database.storeItemAssociations,
      database.storeBranches,
      database.groceryItems,
    ],
    async () => {
      const entry = await database.shoppingListEntries.get(entryId);
      if (!entry) {
        throw new ShoppingListEntryOperationError(
          "SHOPPING_LIST_ENTRY_NOT_FOUND",
          "The shopping-list entry could not be found.",
        );
      }
      const shoppingList = await database.shoppingLists.get(entry.shoppingListId);
      if (!shoppingList) {
        throw new ShoppingListEntryOperationError(
          "SHOPPING_LIST_NOT_FOUND",
          "The shopping list could not be found.",
        );
      }
      const branch = await database.storeBranches.get(
        shoppingList.storeBranchId,
      );
      if (!branch) {
        throw new ShoppingListEntryOperationError(
          "STORE_BRANCH_NOT_FOUND",
          "The store branch could not be found.",
        );
      }
      const item = await database.groceryItems.get(entry.groceryItemId);
      if (!item) {
        throw new ShoppingListEntryOperationError(
          "GROCERY_ITEM_NOT_FOUND",
          "The grocery item could not be found.",
        );
      }
      const association = await database.storeItemAssociations
        .where("[storeBranchId+groceryItemId]")
        .equals([shoppingList.storeBranchId, entry.groceryItemId])
        .first();
      if (!association) {
        throw new ShoppingListEntryOperationError(
          "STORE_ITEM_ASSOCIATION_NOT_FOUND",
          "The matching branch association could not be found.",
        );
      }
      if (association.storeBranchId !== shoppingList.storeBranchId ||
          entry.groceryItemId !== association.groceryItemId) {
        throw new ShoppingListEntryOperationError(
          "ASSOCIATION_LIST_INCOMPATIBLE",
          "The entry, list, and branch association are incompatible.",
        );
      }
      if (!isValidLocation(association.location)) {
        throw new ShoppingListEntryOperationError(
          "INVALID_PURCHASE_DESTINATION",
          "The persisted association has an invalid location.",
        );
      }
      if (typeof association.isRegular !== "boolean") {
        throw new ShoppingListEntryOperationError(
          "INVALID_PURCHASE_STATE",
          "The persisted association has an invalid regular designation.",
        );
      }

      if (entry.isPurchased) {
        if (!isValidPurchaseState(
          entry.isPurchased,
          entry.purchaseSequence,
          entry.purchasedAt,
        )) {
          throw new ShoppingListEntryOperationError(
            "INVALID_PURCHASE_STATE",
            "The purchased entry has invalid purchase metadata.",
          );
        }
        if (!isPositiveSafeInteger(entry.purchaseSequence) ||
            !isPositiveSafeInteger(shoppingList.nextPurchaseSequence) ||
            entry.purchaseSequence >= shoppingList.nextPurchaseSequence) {
          throw new ShoppingListEntryOperationError(
            "INVALID_PURCHASE_SEQUENCE_COUNTER",
            "The purchased entry or list has invalid purchase-sequence state.",
          );
        }
        if (!isValidRouteVisitHistory(
          shoppingList.routeVisits,
          shoppingList.nextPurchaseSequence,
        )) {
          throw new ShoppingListEntryOperationError(
            "INVALID_ROUTE_HISTORY",
            "The shopping list has invalid route history.",
          );
        }
        return {
          shoppingListEntry: entry,
          shoppingList,
          storeItemAssociation: association,
          storeBranch: branch,
          changed: false,
        };
      }
      if (!isValidPurchaseState(false, entry.purchaseSequence, entry.purchasedAt)) {
        throw new ShoppingListEntryOperationError(
          "INVALID_PURCHASE_STATE",
          "The unpurchased entry has invalid purchase metadata.",
        );
      }

      const resolution = input.unassignedResolution;
      if (association.location.type === "Unassigned") {
        if (resolution === undefined) {
          throw new ShoppingListEntryOperationError(
            "UNASSIGNED_DESTINATION_REQUIRED",
            "An Unassigned purchase requires an explicit prompt resolution.",
          );
        }
        if (!isValidUnassignedResolution(resolution)) {
          throw new ShoppingListEntryOperationError(
            "INVALID_UNASSIGNED_PURCHASE_RESOLUTION",
            "The Unassigned purchase resolution is malformed.",
          );
        }
      } else if (resolution !== undefined) {
        throw new ShoppingListEntryOperationError(
          "INVALID_UNASSIGNED_PURCHASE_RESOLUTION",
          "Resolution input is inconsistent with the persisted assigned location.",
        );
      }

      if (!isPositiveSafeInteger(shoppingList.nextPurchaseSequence)) {
        throw new ShoppingListEntryOperationError(
          "INVALID_PURCHASE_SEQUENCE_COUNTER",
          "The list purchase-sequence counter is invalid.",
        );
      }
      const purchaseSequence = shoppingList.nextPurchaseSequence;
      if (purchaseSequence >= Number.MAX_SAFE_INTEGER) {
        throw new ShoppingListEntryOperationError(
          "INVALID_PURCHASE_SEQUENCE_COUNTER",
          "The list purchase-sequence counter cannot be incremented safely.",
        );
      }
      const nextPurchaseSequence = purchaseSequence + 1;
      if (!isValidRouteVisitHistory(
        shoppingList.routeVisits,
        nextPurchaseSequence,
      )) {
        throw new ShoppingListEntryOperationError(
          "INVALID_ROUTE_HISTORY",
          "The shopping list has invalid route history.",
        );
      }

      const timestamp = createTimestamp();
      let updatedAssociation = association;
      let updatedBranch = branch;
      let effectiveLocation = association.location;

      if (association.location.type === "Unassigned" &&
          resolution?.kind === "selected") {
        if (!isValidLocation(resolution.location)) {
          throw new ShoppingListEntryOperationError(
            "INVALID_PURCHASE_DESTINATION",
            "The selected purchase destination is invalid.",
          );
        }
        effectiveLocation = resolution.location;
        updatedAssociation = {
          ...association,
          location: resolution.location,
          isRegular: resolution.makeRegular ? true : association.isRegular,
          updatedAt: timestamp,
        };
        await database.storeItemAssociations.put(updatedAssociation);

        if (resolution.location.type === "Aisle") {
          updatedBranch = {
            ...branch,
            lastUsedAisleNumber: resolution.location.aisleNumber,
            updatedAt: timestamp,
          };
          await database.storeBranches.put(updatedBranch);
        }
      }

      const routeVisits = addRouteVisit(
        shoppingList.routeVisits,
        effectiveLocation,
        purchaseSequence,
        nextPurchaseSequence,
      );
      if (routeVisits === null) {
        throw new ShoppingListEntryOperationError(
          "INVALID_ROUTE_HISTORY",
          "The purchase could not produce valid route history.",
        );
      }

      const purchasedEntry: ShoppingListEntry = {
        ...entry,
        isPurchased: true,
        purchaseSequence,
        purchasedAt: timestamp,
        updatedAt: timestamp,
      };
      const updatedShoppingList: ShoppingList = {
        ...shoppingList,
        nextPurchaseSequence,
        routeVisits,
        updatedAt: timestamp,
      };

      await database.shoppingListEntries.put(purchasedEntry);
      await database.shoppingLists.put(updatedShoppingList);

      return {
        shoppingListEntry: purchasedEntry,
        shoppingList: updatedShoppingList,
        storeItemAssociation: updatedAssociation,
        storeBranch: updatedBranch,
        changed: true,
      };
    },
  );
}

function isValidUnassignedResolution(
  resolution: unknown,
): resolution is UnassignedPurchaseResolution {
  if (typeof resolution !== "object" || resolution === null) return false;
  try {
    const candidate = resolution as {
      kind?: unknown;
      location?: unknown;
      makeRegular?: unknown;
    };
    const ownKeys = Reflect.ownKeys(resolution);
    if (candidate.kind === "dismissed") {
      return ownKeys.length === 1 &&
        ownKeys.every((key) => typeof key === "string" && key === "kind");
    }
    if (candidate.kind === "selected") {
      if (ownKeys.length !== 3 ||
          !ownKeys.every((key) =>
            typeof key === "string" &&
            (key === "kind" || key === "location" || key === "makeRegular"))) {
        return false;
      }
      return typeof candidate.makeRegular === "boolean" &&
        isValidLocation(candidate.location) &&
        candidate.location.type !== "Unassigned";
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Unpurchases a shopping-list entry without changing counters or route history.
 *
 * @param entryId Existing shopping-list entry identifier.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The updated entry and whether a real unpurchase occurred.
 * @throws Typed errors for invalid or missing entries and invalid purchase state.
 */
export async function unpurchaseShoppingListEntry(
  entryId: string,
  database: GroceryListDatabase = db,
): Promise<UnpurchaseShoppingListEntryResult> {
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

      if (!entry.isPurchased) {
        if (!isValidPurchaseState(false, entry.purchaseSequence, entry.purchasedAt)) {
          throw new ShoppingListEntryOperationError(
            "INVALID_PURCHASE_STATE",
            "The unpurchased entry has invalid purchase metadata.",
          );
        }
        return { shoppingListEntry: entry, changed: false };
      }

      if (!isValidPurchaseState(
        true,
        entry.purchaseSequence,
        entry.purchasedAt,
      )) {
        throw new ShoppingListEntryOperationError(
          "INVALID_PURCHASE_STATE",
          "The purchased entry has invalid purchase metadata.",
        );
      }

      const timestamp = createTimestamp();
      const unpurchasedEntry: ShoppingListEntry = {
        ...entry,
        isPurchased: false,
        purchaseSequence: null,
        purchasedAt: null,
        updatedAt: timestamp,
      };
      await database.shoppingListEntries.put(unpurchasedEntry);
      return { shoppingListEntry: unpurchasedEntry, changed: true };
    },
  );
}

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

