/**
 * Focused integration tests for shopping-list entry creation, purchase,
 * unpurchase, removal, and retrieval.
 */
import "fake-indexeddb/auto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GroceryListDatabase } from "../../../shared/persistence";
import type { RouteVisitSnapshot } from "../../../shared/domain";

const databases: GroceryListDatabase[] = [];

const makeDatabase = (name: string): GroceryListDatabase => {
  const database = new GroceryListDatabase(name);
  databases.push(database);
  return database;
};

afterEach(() => {
  for (const database of databases.splice(0)) {
    database.close();
  }
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

import Dexie from "dexie";
import {
  createShoppingListEntry,
  listShoppingListEntries,
  purchaseShoppingListEntry,
  removeShoppingListEntry,
  ShoppingListEntryOperationError,
  unpurchaseShoppingListEntry,
  updateShoppingListEntry,
} from "./index";

describe("shopping-list entry creation", () => {
  const seedEntryDependencies = async (
    database: GroceryListDatabase,
    options: {
      nextAddSequence?: number;
      branchId?: string;
      itemId?: string;
    } = {},
  ) => {
    const branchId = options.branchId ?? "Branch-A";
    const itemId = options.itemId ?? "Item-A";

    await database.storeBranches.add({
      id: branchId,
      storeId: "Store-A",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.groceryItems.add({
      id: itemId,
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: 2.5,
      defaultUnit: "bottle",
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: branchId,
      groceryItemId: itemId,
      location: { type: "Aisle", aisleNumber: 7 },
      isRegular: true,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.shoppingLists.add({
      id: "List-A",
      storeBranchId: branchId,
      nextAddSequence: options.nextAddSequence ?? 1,
      nextPurchaseSequence: 4,
      routeVisits: [],
      createdAt: 1,
      updatedAt: 1,
    });
  };

  it.each([
    ["zero", 0],
    ["negative", -1],
    ["fractional", 1.5],
    ["NaN", NaN],
    ["positive infinity", Infinity],
    ["negative infinity", -Infinity],
    ["boundary that cannot be incremented safely", Number.MAX_SAFE_INTEGER - 1],
    ["maximum safe integer", Number.MAX_SAFE_INTEGER],
    ["outside safe range", Number.MAX_SAFE_INTEGER + 1],
  ])("rejects invalid nextAddSequence: %s", async (_description, nextAddSequence) => {
    const database = makeDatabase(`entry-create-invalid-add-${String(nextAddSequence)}`);
    await seedEntryDependencies(database, { nextAddSequence });
    const associationBefore =
      await database.storeItemAssociations.get("Association-A");
    const listBefore = await database.shoppingLists.get("List-A");

    await expect(
      createShoppingListEntry(
        { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_ADD_SEQUENCE_COUNTER" });
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
    await expect(
      database.storeItemAssociations.get("Association-A"),
    ).resolves.toEqual(associationBefore);
  });

  it("rejects a null persisted association location without creating an entry", async () => {
    const database = makeDatabase("entry-create-null-association-location");
    await seedEntryDependencies(database);
    await database.storeItemAssociations.put({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: null,
      isRegular: true,
      createdAt: 1,
      updatedAt: 1,
    } as never);
    const listBefore = await database.shoppingLists.get("List-A");

    await expect(
      createShoppingListEntry(
        { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_PURCHASE_DESTINATION" });
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
  });

  it("rejects an invalid persisted association location shape", async () => {
    const database = makeDatabase("entry-create-invalid-association-location");
    await seedEntryDependencies(database);
    await database.storeItemAssociations.put({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Aisle", aisleNumber: 0 },
      isRegular: true,
      createdAt: 1,
      updatedAt: 1,
    });
    const listBefore = await database.shoppingLists.get("List-A");

    await expect(
      createShoppingListEntry(
        { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_PURCHASE_DESTINATION" });
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
  });

  it("rejects a non-boolean persisted regular designation", async () => {
    const database = makeDatabase("entry-create-invalid-association-regular");
    await seedEntryDependencies(database);
    await database.storeItemAssociations.put({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Aisle", aisleNumber: 7 },
      isRegular: "yes",
      createdAt: 1,
      updatedAt: 1,
    } as never);
    const listBefore = await database.shoppingLists.get("List-A");

    await expect(
      createShoppingListEntry(
        { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_PURCHASE_STATE" });
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
  });

  it("accepts the highest safe allocation boundary", async () => {
    const database = makeDatabase("entry-create-add-safe-boundary");
    await seedEntryDependencies(database, {
      nextAddSequence: Number.MAX_SAFE_INTEGER - 2,
    });

    const created = await createShoppingListEntry(
      { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
      database,
    );

    expect(created.addSequence).toBe(Number.MAX_SAFE_INTEGER - 2);
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextAddSequence: Number.MAX_SAFE_INTEGER - 1,
    });
  });

  it("rejects an add counter that cannot be incremented safely", async () => {
    const database = makeDatabase("entry-create-add-unsafe-boundary");
    await seedEntryDependencies(database, {
      nextAddSequence: Number.MAX_SAFE_INTEGER - 1,
    });
    const listBefore = await database.shoppingLists.get("List-A");

    await expect(
      createShoppingListEntry(
        { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_ADD_SEQUENCE_COUNTER" });
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
  });

  it("creates and returns an entry from a non-default sequence with independent defaults", async () => {
    const database = makeDatabase("entry-create-success-test");
    await seedEntryDependencies(database, { nextAddSequence: 9 });
    vi.spyOn(Date, "now").mockReturnValue(500);

    const created = await createShoppingListEntry(
      {
        shoppingListId: "  List-A  ",
        storeItemAssociationId: "  Association-A ",
      },
      database,
    );

    expect(created).toEqual({
      id: expect.any(String),
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: 2.5,
      unit: "bottle",
      addSequence: 9,
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
      createdAt: 500,
      updatedAt: 500,
    });
    await expect(
      database.shoppingListEntries.get(created.id),
    ).resolves.toEqual(created);
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual({
      id: "List-A",
      storeBranchId: "Branch-A",
      nextAddSequence: 10,
      nextPurchaseSequence: 4,
      routeVisits: [],
      createdAt: 1,
      updatedAt: 500,
    });
  });

  it("supports quantity and unit independently defaulting to null", async () => {
    const database = makeDatabase("entry-create-null-defaults-test");
    await seedEntryDependencies(database);
    await database.storeItemAssociations.add({
      id: "Association-B",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-B",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.groceryItems.add({
      id: "Item-B",
      name: "Bread",
      normalizedName: "bread",
      categoryId: null,
      defaultQuantity: 3,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.groceryItems.update("Item-A", {
      defaultQuantity: null,
      defaultUnit: "bottle",
    });

    const nullQuantity = await createShoppingListEntry(
      { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
      database,
    );
    const nullUnit = await createShoppingListEntry(
      { shoppingListId: "List-A", storeItemAssociationId: "Association-B" },
      database,
    );

    expect(nullQuantity.quantity).toBeNull();
    expect(nullQuantity.unit).toBe("bottle");
    expect(nullUnit.quantity).toBe(3);
    expect(nullUnit.unit).toBeNull();
  });

  it("allocates monotonic sequences across sequential entries", async () => {
    const database = makeDatabase("entry-create-monotonic-test");
    await seedEntryDependencies(database, { nextAddSequence: 14 });
    await database.storeItemAssociations.add({
      id: "Association-B",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-B",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.groceryItems.add({
      id: "Item-B",
      name: "Bread",
      normalizedName: "bread",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });

    const first = await createShoppingListEntry(
      { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
      database,
    );
    const second = await createShoppingListEntry(
      { shoppingListId: "List-A", storeItemAssociationId: "Association-B" },
      database,
    );

    expect(first.addSequence).toBe(14);
    expect(second.addSequence).toBe(15);
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextAddSequence: 16,
      nextPurchaseSequence: 4,
    });
  });

  it("rejects invalid IDs and missing or incompatible references", async () => {
    const database = makeDatabase("entry-create-validation-test");

    await expect(
      createShoppingListEntry(
        {
          shoppingListId: " ",
          storeItemAssociationId: "Association-A",
        },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_SHOPPING_LIST_ID" });
    await expect(
      createShoppingListEntry(
        {
          shoppingListId: "List-A",
          storeItemAssociationId: null as unknown as string,
        },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_STORE_ITEM_ASSOCIATION_ID" });

    await expect(
      createShoppingListEntry(
        { shoppingListId: "missing", storeItemAssociationId: "missing" },
        database,
      ),
    ).rejects.toMatchObject({ code: "SHOPPING_LIST_NOT_FOUND" });

    await seedEntryDependencies(database);
    await expect(
      createShoppingListEntry(
        { shoppingListId: "List-A", storeItemAssociationId: "missing" },
        database,
      ),
    ).rejects.toMatchObject({ code: "STORE_ITEM_ASSOCIATION_NOT_FOUND" });

    await database.storeBranches.add({
      id: "Branch-B",
      storeId: "Store-A",
      name: "Other",
      normalizedName: "other",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.add({
      id: "Association-B",
      storeBranchId: "Branch-B",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    });
    await expect(
      createShoppingListEntry(
        { shoppingListId: "List-A", storeItemAssociationId: "Association-B" },
        database,
      ),
    ).rejects.toMatchObject({ code: "ASSOCIATION_LIST_INCOMPATIBLE" });

    await database.storeItemAssociations.add({
      id: "Association-Orphan",
      storeBranchId: "Branch-A",
      groceryItemId: "Missing-Item",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    });
    await expect(
      createShoppingListEntry(
        {
          shoppingListId: "List-A",
          storeItemAssociationId: "Association-Orphan",
        },
        database,
      ),
    ).rejects.toMatchObject({ code: "GROCERY_ITEM_NOT_FOUND" });
  });

  it("rejects duplicate entries regardless of purchase state", async () => {
    const database = makeDatabase("entry-create-duplicate-test");
    await seedEntryDependencies(database);
    await database.shoppingListEntries.add({
      id: "Purchased-Entry",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: null,
      unit: null,
      addSequence: 1,
      isPurchased: true,
      purchaseSequence: 3,
      purchasedAt: 100,
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      createShoppingListEntry(
        { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
        database,
      ),
    ).rejects.toBeInstanceOf(ShoppingListEntryOperationError);
    await expect(
      createShoppingListEntry(
        { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "SHOPPING_LIST_ENTRY_ALREADY_EXISTS" });

    await expect(database.shoppingListEntries.count()).resolves.toBe(1);
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextAddSequence: 1,
    });
  });

  it("rejects an existing unchecked entry as a duplicate", async () => {
    const database = makeDatabase("entry-create-unchecked-duplicate-test");
    await seedEntryDependencies(database);
    await database.shoppingListEntries.add({
      id: "Unchecked-Entry",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: null,
      unit: null,
      addSequence: 1,
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      createShoppingListEntry(
        { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "SHOPPING_LIST_ENTRY_ALREADY_EXISTS" });
    await expect(database.shoppingListEntries.count()).resolves.toBe(1);
  });

  it("falls back to the compound index after an add-time race constraint", async () => {
    const database = makeDatabase("entry-create-add-race-test");
    await seedEntryDependencies(database);
    const competingEntry = {
      id: "Competing-Entry",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: null,
      unit: null,
      addSequence: 1,
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
      createdAt: 1,
      updatedAt: 1,
    };
    const constraintError = new Dexie.ConstraintError(
      "injected entry race constraint",
    );
    const originalWhere = database.shoppingListEntries.where.bind(
      database.shoppingListEntries,
    );
    let compoundLookupCount = 0;

    vi.spyOn(database.shoppingListEntries, "where").mockImplementation(
      (index) => {
        if (
          typeof index === "string" &&
          index === "[shoppingListId+groceryItemId]"
        ) {
          compoundLookupCount += 1;
          const lookupResult =
            compoundLookupCount === 1 ? undefined : competingEntry;
          return {
            equals: () => ({
              first: () => Promise.resolve(lookupResult),
            }),
          } as never;
        }
        return originalWhere(index);
      },
    );
    vi.spyOn(database.shoppingListEntries, "add").mockRejectedValueOnce(
      constraintError,
    );

    const error = await createShoppingListEntry(
      { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
      database,
    ).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ShoppingListEntryOperationError);
    expect(error).toMatchObject({ code: "SHOPPING_LIST_ENTRY_ALREADY_EXISTS" });
    expect((error as ShoppingListEntryOperationError).cause).toBe(
      constraintError,
    );
    expect(compoundLookupCount).toBe(2);
  });

  it("preserves the original insertion constraint when duplicate lookup fails", async () => {
    const database = makeDatabase("entry-create-lookup-failure-test");
    await seedEntryDependencies(database);
    const insertionConstraint = new Dexie.ConstraintError(
      "specific entry insertion constraint",
    );
    const lookupError = new ShoppingListEntryOperationError(
      "SHOPPING_LIST_ENTRY_ALREADY_EXISTS",
      "injected lookup failure",
    );
    const originalWhere = database.shoppingListEntries.where.bind(
      database.shoppingListEntries,
    );
    let compoundLookupCount = 0;

    vi.spyOn(database.shoppingListEntries, "where").mockImplementation(
      (index) => {
        if (
          typeof index === "string" &&
          index === "[shoppingListId+groceryItemId]"
        ) {
          compoundLookupCount += 1;
          if (compoundLookupCount === 2) {
            return {
              equals: () => ({
                first: () => Promise.reject(lookupError),
              }),
            } as never;
          }
        }
        return originalWhere(index);
      },
    );
    vi.spyOn(database.shoppingListEntries, "add").mockRejectedValueOnce(
      insertionConstraint,
    );

    await expect(
      createShoppingListEntry(
        { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
        database,
      ),
    ).rejects.toBe(insertionConstraint);
    expect(compoundLookupCount).toBe(2);
  });

  it("passes an unrelated entry constraint error through unchanged", async () => {
    const database = makeDatabase("entry-create-unrelated-constraint-test");
    await seedEntryDependencies(database);
    const constraintError = Object.assign(
      new Error("injected unrelated entry constraint"),
      { name: "ConstraintError" },
    );
    vi.spyOn(database.shoppingListEntries, "add").mockRejectedValueOnce(
      constraintError,
    );

    await expect(
      createShoppingListEntry(
        { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
        database,
      ),
    ).rejects.toMatchObject({ name: "ConstraintError" });
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextAddSequence: 1,
    });
  });

  it("does not translate a list-counter ConstraintError when an entry exists independently", async () => {
    const database = makeDatabase("entry-create-counter-constraint-test");
    await seedEntryDependencies(database);
    const constraintError = new Dexie.ConstraintError(
      "injected list counter constraint",
    );
    const competingEntry = {
      id: "Independent-Entry",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: null,
      unit: null,
      addSequence: 1,
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
      createdAt: 1,
      updatedAt: 1,
    };
    const originalWhere = database.shoppingListEntries.where.bind(
      database.shoppingListEntries,
    );
    let compoundLookupCount = 0;

    vi.spyOn(database.shoppingListEntries, "where").mockImplementation(
      (index) => {
        if (
          typeof index === "string" &&
          index === "[shoppingListId+groceryItemId]"
        ) {
          compoundLookupCount += 1;
          const lookupResult =
            compoundLookupCount === 1 ? undefined : competingEntry;
          return {
            equals: () => ({
              first: () => Promise.resolve(lookupResult),
            }),
          } as never;
        }
        return originalWhere(index);
      },
    );
    vi.spyOn(database.shoppingLists, "put").mockRejectedValueOnce(
      constraintError,
    );

    await expect(
      createShoppingListEntry(
        { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
        database,
      ),
    ).rejects.toBe(constraintError);
    expect(compoundLookupCount).toBe(1);
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextAddSequence: 1,
    });
  });

  it("rolls back entry insertion failure and remains usable", async () => {
    const database = makeDatabase("entry-create-add-failure-test");
    await seedEntryDependencies(database);
    const injected = new Error("injected entry add failure");
    const addSpy = vi
      .spyOn(database.shoppingListEntries, "add")
      .mockRejectedValueOnce(injected);

    await expect(
      createShoppingListEntry(
        { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
        database,
      ),
    ).rejects.toBe(injected);
    addSpy.mockRestore();
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextAddSequence: 1,
    });

    await expect(
      createShoppingListEntry(
        { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
        database,
      ),
    ).resolves.toMatchObject({ addSequence: 1 });
  });

  it("rolls back counter-update failure and remains usable", async () => {
    const database = makeDatabase("entry-create-counter-failure-test");
    await seedEntryDependencies(database, { nextAddSequence: 12 });
    const injected = new Error("injected list counter update failure");
    const putSpy = vi
      .spyOn(database.shoppingLists, "put")
      .mockRejectedValueOnce(injected);

    await expect(
      createShoppingListEntry(
        { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
        database,
      ),
    ).rejects.toBe(injected);
    putSpy.mockRestore();
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextAddSequence: 12,
      nextPurchaseSequence: 4,
      updatedAt: 1,
    });
    await expect(
      database.storeItemAssociations.get("Association-A"),
    ).resolves.toMatchObject({
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Aisle", aisleNumber: 7 },
      isRegular: true,
    });

    await expect(
      createShoppingListEntry(
        { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
        database,
      ),
    ).resolves.toMatchObject({ addSequence: 12 });
  });

  it("preserves association, item, purchase counter, and unrelated list fields", async () => {
    const database = makeDatabase("entry-create-preservation-test");
    await seedEntryDependencies(database, { nextAddSequence: 6 });
    const associationBefore =
      await database.storeItemAssociations.get("Association-A");
    const itemBefore = await database.groceryItems.get("Item-A");

    await createShoppingListEntry(
      { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
      database,
    );

    await expect(
      database.storeItemAssociations.get("Association-A"),
    ).resolves.toEqual(associationBefore);
    await expect(database.groceryItems.get("Item-A")).resolves.toEqual(
      itemBefore,
    );
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      id: "List-A",
      storeBranchId: "Branch-A",
      nextAddSequence: 7,
      nextPurchaseSequence: 4,
      createdAt: 1,
    });
  });
});

/** Focused integration tests for shopping-list entry purchase and unpurchase. */
describe("shopping-list entry purchase and unpurchase", () => {
  const seedPurchaseRecords = async (
    database: GroceryListDatabase,
    options: {
      location?: { type: "Aisle"; aisleNumber: number } |
        { type: "Department"; departmentId: "produce" | "dairy" } |
        { type: "Unassigned" };
      isRegular?: boolean;
      nextPurchaseSequence?: number;
      routeVisits?: RouteVisitSnapshot[];
    } = {},
  ) => {
    await database.storeBranches.add({
      id: "Branch-A",
      storeId: "Store-A",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: options.location ?? { type: "Aisle", aisleNumber: 7 },
      isRegular: options.isRegular ?? false,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.shoppingLists.add({
      id: "List-A",
      storeBranchId: "Branch-A",
      nextAddSequence: 2,
      nextPurchaseSequence: options.nextPurchaseSequence ?? 4,
      routeVisits: options.routeVisits ?? [],
      createdAt: 1,
      updatedAt: 1,
    });
    await database.shoppingListEntries.add({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: null,
      unit: null,
      addSequence: 1,
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
      createdAt: 1,
      updatedAt: 1,
    });
  };

  it("purchases an assigned Aisle and creates its first visit", async () => {
    const database = makeDatabase("purchase-assigned-aisle-test");
    await seedPurchaseRecords(database);
    vi.spyOn(Date, "now").mockReturnValue(500);

    const result = await purchaseShoppingListEntry(
      { entryId: "  Entry-A  " },
      database,
    );

    expect(result.changed).toBe(true);
    expect(result.shoppingListEntry).toMatchObject({
      isPurchased: true,
      purchaseSequence: 4,
      purchasedAt: 500,
    });
    expect(result.shoppingList).toMatchObject({
      nextPurchaseSequence: 5,
      routeVisits: [
        {
          location: { type: "Aisle", aisleNumber: 7 },
          firstPurchaseSequence: 4,
        },
      ],
    });
  });

  it("purchases an assigned Department and preserves an existing visit", async () => {
    const database = makeDatabase("purchase-assigned-department-test");
    await seedPurchaseRecords(database, {
      location: { type: "Department", departmentId: "produce" },
      nextPurchaseSequence: 6,
      routeVisits: [
        {
          location: { type: "Department", departmentId: "produce" },
          firstPurchaseSequence: 2,
        },
      ],
    });

    const result = await purchaseShoppingListEntry(
      { entryId: "Entry-A" },
      database,
    );

    expect(result.shoppingListEntry.purchaseSequence).toBe(6);
    expect(result.shoppingList.nextPurchaseSequence).toBe(7);
    expect(result.shoppingList.routeVisits).toEqual([
      {
        location: { type: "Department", departmentId: "produce" },
        firstPurchaseSequence: 2,
      },
    ]);
  });

  it("treats repeated purchase as a read-only no-op", async () => {
    const database = makeDatabase("purchase-repeat-no-op-test");
    await seedPurchaseRecords(database);
    await database.shoppingListEntries.put({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: null,
      unit: null,
      addSequence: 1,
      isPurchased: true,
      purchaseSequence: 3,
      purchasedAt: 200,
      createdAt: 1,
      updatedAt: 1,
    });

    const before = await database.shoppingListEntries.get("Entry-A");
    const listBefore = await database.shoppingLists.get("List-A");
    const result = await purchaseShoppingListEntry(
      {
        entryId: "Entry-A",
        unassignedResolution: {
          kind: "selected",
          location: { type: "Aisle", aisleNumber: 3 },
          makeRegular: true,
        },
      },
      database,
    );

    expect(result.changed).toBe(false);
    await expect(database.shoppingListEntries.get("Entry-A")).resolves.toEqual(
      before,
    );
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
  });

  it("rejects an invalid nextPurchaseSequence before a purchased no-op", async () => {
    const database = makeDatabase("purchase-no-op-invalid-next-sequence");
    await seedPurchaseRecords(database, { nextPurchaseSequence: 0 });
    await database.shoppingListEntries.put({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: null,
      unit: null,
      addSequence: 1,
      isPurchased: true,
      purchaseSequence: 3,
      purchasedAt: 200,
      createdAt: 1,
      updatedAt: 1,
    });
    const entryBefore = await database.shoppingListEntries.get("Entry-A");
    const listBefore = await database.shoppingLists.get("List-A");
    const associationBefore =
      await database.storeItemAssociations.get("Association-A");
    const branchBefore = await database.storeBranches.get("Branch-A");

    await expect(
      purchaseShoppingListEntry({ entryId: "Entry-A" }, database),
    ).rejects.toMatchObject({ code: "INVALID_PURCHASE_SEQUENCE_COUNTER" });
    await expect(database.shoppingListEntries.get("Entry-A")).resolves.toEqual(
      entryBefore,
    );
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
    await expect(
      database.storeItemAssociations.get("Association-A"),
    ).resolves.toEqual(associationBefore);
    await expect(database.storeBranches.get("Branch-A")).resolves.toEqual(
      branchBefore,
    );
  });

  it("rejects a purchaseSequence greater than or equal to nextPurchaseSequence", async () => {
    const database = makeDatabase("purchase-no-op-sequence-order");
    await seedPurchaseRecords(database, { nextPurchaseSequence: 4 });
    await database.shoppingListEntries.put({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: null,
      unit: null,
      addSequence: 1,
      isPurchased: true,
      purchaseSequence: 4,
      purchasedAt: 200,
      createdAt: 1,
      updatedAt: 1,
    });
    const entryBefore = await database.shoppingListEntries.get("Entry-A");
    const listBefore = await database.shoppingLists.get("List-A");
    const associationBefore =
      await database.storeItemAssociations.get("Association-A");
    const branchBefore = await database.storeBranches.get("Branch-A");

    await expect(
      purchaseShoppingListEntry({ entryId: "Entry-A" }, database),
    ).rejects.toMatchObject({ code: "INVALID_PURCHASE_SEQUENCE_COUNTER" });
    await expect(database.shoppingListEntries.get("Entry-A")).resolves.toEqual(
      entryBefore,
    );
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
    await expect(
      database.storeItemAssociations.get("Association-A"),
    ).resolves.toEqual(associationBefore);
    await expect(database.storeBranches.get("Branch-A")).resolves.toEqual(
      branchBefore,
    );
  });

  it.each([0, "", null])(
    "rejects malformed falsy isPurchased=%j in purchase operation",
    async (isPurchased) => {
      const database = makeDatabase(`purchase-invalid-is-purchased-${String(isPurchased)}`);
      await seedPurchaseRecords(database);
      await database.shoppingListEntries.put({
        id: "Entry-A",
        shoppingListId: "List-A",
        groceryItemId: "Item-A",
        quantity: null,
        unit: null,
        addSequence: 1,
        isPurchased,
        purchaseSequence: null,
        purchasedAt: null,
        createdAt: 1,
        updatedAt: 1,
      } as never);
      const entryBefore =
        await database.shoppingListEntries.get("Entry-A");
      const listBefore = await database.shoppingLists.get("List-A");
      const associationBefore =
        await database.storeItemAssociations.get("Association-A");
      const branchBefore =
        await database.storeBranches.get("Branch-A");

      await expect(
        purchaseShoppingListEntry({ entryId: "Entry-A" }, database),
      ).rejects.toMatchObject({ code: "INVALID_PURCHASE_STATE" });
      await expect(
        database.shoppingListEntries.get("Entry-A"),
      ).resolves.toEqual(entryBefore);
      await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
        listBefore,
      );
      await expect(
        database.storeItemAssociations.get("Association-A"),
      ).resolves.toEqual(associationBefore);
      await expect(database.storeBranches.get("Branch-A")).resolves.toEqual(
        branchBefore,
      );
    },
  );

  it("rejects current route history containing the same Aisle at the current counter", async () => {
    const database = makeDatabase("purchase-same-location-current-counter");
    await seedPurchaseRecords(database, {
      location: { type: "Aisle", aisleNumber: 7 },
      nextPurchaseSequence: 5,
      routeVisits: [
        {
          location: { type: "Aisle", aisleNumber: 7 },
          firstPurchaseSequence: 5,
        },
      ],
    });
    const entryBefore =
      await database.shoppingListEntries.get("Entry-A");
    const listBefore = await database.shoppingLists.get("List-A");
    const associationBefore =
      await database.storeItemAssociations.get("Association-A");
    const branchBefore =
      await database.storeBranches.get("Branch-A");

    await expect(
      purchaseShoppingListEntry({ entryId: "Entry-A" }, database),
    ).rejects.toMatchObject({ code: "INVALID_ROUTE_HISTORY" });
    await expect(
      database.shoppingListEntries.get("Entry-A"),
    ).resolves.toEqual(entryBefore);
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
    await expect(
      database.storeItemAssociations.get("Association-A"),
    ).resolves.toEqual(associationBefore);
    await expect(database.storeBranches.get("Branch-A")).resolves.toEqual(
      branchBefore,
    );
  });

  it("rejects malformed routeVisits before a purchased no-op", async () => {
    const database = makeDatabase("purchase-no-op-malformed-route");
    await seedPurchaseRecords(database, {
      nextPurchaseSequence: 6,
      routeVisits: [
        {
          location: { type: "Department", departmentId: "unknown" },
          firstPurchaseSequence: 2,
        },
      ] as never,
    });
    await database.shoppingListEntries.put({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: null,
      unit: null,
      addSequence: 1,
      isPurchased: true,
      purchaseSequence: 3,
      purchasedAt: 200,
      createdAt: 1,
      updatedAt: 1,
    });
    const entryBefore = await database.shoppingListEntries.get("Entry-A");
    const listBefore = await database.shoppingLists.get("List-A");
    const associationBefore =
      await database.storeItemAssociations.get("Association-A");
    const branchBefore = await database.storeBranches.get("Branch-A");

    await expect(
      purchaseShoppingListEntry({ entryId: "Entry-A" }, database),
    ).rejects.toMatchObject({ code: "INVALID_ROUTE_HISTORY" });
    await expect(database.shoppingListEntries.get("Entry-A")).resolves.toEqual(
      entryBefore,
    );
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
    await expect(
      database.storeItemAssociations.get("Association-A"),
    ).resolves.toEqual(associationBefore);
    await expect(database.storeBranches.get("Branch-A")).resolves.toEqual(
      branchBefore,
    );
  });

  it("purchases Unassigned with an Aisle destination and updates aisle preference", async () => {
    const database = makeDatabase("purchase-unassigned-aisle-test");
    await seedPurchaseRecords(database, {
      location: { type: "Unassigned" },
      isRegular: false,
      nextPurchaseSequence: 4,
    });

    const result = await purchaseShoppingListEntry(
      {
        entryId: "Entry-A",
        unassignedResolution: {
          kind: "selected",
          location: { type: "Aisle", aisleNumber: 9 },
          makeRegular: true,
        },
      },
      database,
    );

    expect(result.storeItemAssociation.location).toEqual({
      type: "Aisle",
      aisleNumber: 9,
    });
    expect(result.storeItemAssociation.isRegular).toBe(true);
    expect(result.storeBranch.lastUsedAisleNumber).toBe(9);
  });

  it("purchases Unassigned with a Department and preserves aisle preference", async () => {
    const database = makeDatabase("purchase-unassigned-department-test");
    await seedPurchaseRecords(database, {
      location: { type: "Unassigned" },
      isRegular: true,
      nextPurchaseSequence: 4,
    });
    await database.storeBranches.put({
      id: "Branch-A",
      storeId: "Store-A",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: 12,
      createdAt: 1,
      updatedAt: 1,
    });

    const result = await purchaseShoppingListEntry(
      {
        entryId: "Entry-A",
        unassignedResolution: {
          kind: "selected",
          location: { type: "Department", departmentId: "dairy" },
          makeRegular: false,
        },
      },
      database,
    );

    expect(result.storeItemAssociation.location).toEqual({
      type: "Department",
      departmentId: "dairy",
    });
    expect(result.storeItemAssociation.isRegular).toBe(true);
    expect(result.storeBranch.lastUsedAisleNumber).toBe(12);
  });

  it("purchases Unassigned after dismissal without changing location or regular designation", async () => {
    const database = makeDatabase("purchase-unassigned-dismissed-test");
    await seedPurchaseRecords(database, {
      location: { type: "Unassigned" },
      isRegular: true,
      nextPurchaseSequence: 4,
      routeVisits: [
        {
          location: { type: "Aisle", aisleNumber: 7 },
          firstPurchaseSequence: 2,
        },
      ],
    });

    const result = await purchaseShoppingListEntry(
      {
        entryId: "Entry-A",
        unassignedResolution: { kind: "dismissed" },
      },
      database,
    );

    expect(result.storeItemAssociation.location).toEqual({
      type: "Unassigned",
    });
    expect(result.storeItemAssociation.isRegular).toBe(true);
    expect(result.shoppingList.routeVisits).toEqual([
      {
        location: { type: "Aisle", aisleNumber: 7 },
        firstPurchaseSequence: 2,
      },
    ]);
  });

  it("rejects missing, malformed, and mismatched Unassigned resolutions", async () => {
    const database = makeDatabase("purchase-resolution-validation-test");
    await seedPurchaseRecords(database, {
      location: { type: "Unassigned" },
    });

    await expect(
      purchaseShoppingListEntry({ entryId: "Entry-A" }, database),
    ).rejects.toMatchObject({ code: "UNASSIGNED_DESTINATION_REQUIRED" });
    await expect(
      purchaseShoppingListEntry(
        {
          entryId: "Entry-A",
          unassignedResolution: {
            kind: "selected",
            location: { type: "Department", departmentId: "unknown" },
            makeRegular: true,
          } as never,
        },
        database,
      ),
    ).rejects.toMatchObject({
      code: "INVALID_UNASSIGNED_PURCHASE_RESOLUTION",
    });

    await database.storeItemAssociations.put({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Aisle", aisleNumber: 7 },
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    });
    await expect(
      purchaseShoppingListEntry(
        {
          entryId: "Entry-A",
          unassignedResolution: { kind: "dismissed" },
        },
        database,
      ),
    ).rejects.toMatchObject({
      code: "INVALID_UNASSIGNED_PURCHASE_RESOLUTION",
    });
  });

  it("rejects a persisted association with null location without changing records", async () => {
    const database = makeDatabase("purchase-null-association-location-test");
    await seedPurchaseRecords(database);
    const associationBefore = await database.storeItemAssociations.get(
      "Association-A",
    );
    const malformedAssociation = {
      ...associationBefore!,
      location: null,
    };
    await database.storeItemAssociations.put(
      malformedAssociation as never,
    );
    const entryBefore = await database.shoppingListEntries.get("Entry-A");
    const listBefore = await database.shoppingLists.get("List-A");
    const branchBefore = await database.storeBranches.get("Branch-A");

    await expect(
      purchaseShoppingListEntry({ entryId: "Entry-A" }, database),
    ).rejects.toMatchObject({ code: "INVALID_PURCHASE_DESTINATION" });
    await expect(database.shoppingListEntries.get("Entry-A")).resolves.toEqual(
      entryBefore,
    );
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
    await expect(
      database.storeItemAssociations.get("Association-A"),
    ).resolves.toEqual(malformedAssociation);
    await expect(database.storeBranches.get("Branch-A")).resolves.toEqual(
      branchBefore,
    );
  });

  it("rejects a persisted association with invalid location shape", async () => {
    const database = makeDatabase("purchase-invalid-association-location-test");
    await seedPurchaseRecords(database);
    const malformedAssociation = {
      ...(await database.storeItemAssociations.get("Association-A"))!,
      location: { type: "Aisle", aisleNumber: 0 },
    };
    await database.storeItemAssociations.put(
      malformedAssociation as never,
    );
    const entryBefore = await database.shoppingListEntries.get("Entry-A");
    const listBefore = await database.shoppingLists.get("List-A");
    const branchBefore = await database.storeBranches.get("Branch-A");

    await expect(
      purchaseShoppingListEntry({ entryId: "Entry-A" }, database),
    ).rejects.toMatchObject({ code: "INVALID_PURCHASE_DESTINATION" });
    await expect(database.shoppingListEntries.get("Entry-A")).resolves.toEqual(
      entryBefore,
    );
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
    await expect(
      database.storeItemAssociations.get("Association-A"),
    ).resolves.toEqual(malformedAssociation);
    await expect(database.storeBranches.get("Branch-A")).resolves.toEqual(
      branchBefore,
    );
  });

  it("rejects a persisted association with non-boolean isRegular", async () => {
    const database = makeDatabase("purchase-invalid-regular-state-test");
    await seedPurchaseRecords(database);
    const malformedAssociation = {
      ...(await database.storeItemAssociations.get("Association-A"))!,
      isRegular: "yes",
    };
    await database.storeItemAssociations.put(
      malformedAssociation as never,
    );
    const entryBefore = await database.shoppingListEntries.get("Entry-A");
    const listBefore = await database.shoppingLists.get("List-A");
    const branchBefore = await database.storeBranches.get("Branch-A");

    await expect(
      purchaseShoppingListEntry({ entryId: "Entry-A" }, database),
    ).rejects.toMatchObject({ code: "INVALID_PURCHASE_STATE" });
    await expect(database.shoppingListEntries.get("Entry-A")).resolves.toEqual(
      entryBefore,
    );
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
    await expect(
      database.storeItemAssociations.get("Association-A"),
    ).resolves.toEqual(malformedAssociation);
    await expect(database.storeBranches.get("Branch-A")).resolves.toEqual(
      branchBefore,
    );
  });

  it("rejects malformed route history and unsafe purchase counters", async () => {
    const database = makeDatabase("purchase-invalid-state-test");
    await seedPurchaseRecords(database, {
      nextPurchaseSequence: Number.MAX_SAFE_INTEGER,
      routeVisits: [],
    });
    await expect(
      purchaseShoppingListEntry({ entryId: "Entry-A" }, database),
    ).rejects.toMatchObject({ code: "INVALID_PURCHASE_SEQUENCE_COUNTER" });

    await database.shoppingLists.put({
      id: "List-A",
      storeBranchId: "Branch-A",
      nextAddSequence: 2,
      nextPurchaseSequence: 4,
      routeVisits: [
        {
          location: { type: "Aisle", aisleNumber: 7 },
          firstPurchaseSequence: 5,
        },
      ],
      createdAt: 1,
      updatedAt: 1,
    });
    await expect(
      purchaseShoppingListEntry({ entryId: "Entry-A" }, database),
    ).rejects.toMatchObject({ code: "INVALID_ROUTE_HISTORY" });
  });

  it("rejects a purchase counter that cannot be incremented safely", async () => {
    const database = makeDatabase("purchase-unsafe-counter-boundary");
    await seedPurchaseRecords(database, {
      nextPurchaseSequence: Number.MAX_SAFE_INTEGER - 1,
    });
    const entryBefore = await database.shoppingListEntries.get("Entry-A");
    const listBefore = await database.shoppingLists.get("List-A");

    vi.spyOn(Date, "now").mockReturnValue(500);
    await expect(
      purchaseShoppingListEntry(
        { entryId: "Entry-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_PURCHASE_SEQUENCE_COUNTER" });
    await expect(database.shoppingListEntries.get("Entry-A")).resolves.toEqual(
      entryBefore,
    );
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
  });

  it("accepts the highest safe purchase allocation boundary", async () => {
    const database = makeDatabase("purchase-safe-counter-boundary");
    await seedPurchaseRecords(database, {
      nextPurchaseSequence: Number.MAX_SAFE_INTEGER - 2,
    });

    vi.spyOn(Date, "now").mockReturnValue(500);
    const result = await purchaseShoppingListEntry(
      { entryId: "Entry-A" },
      database,
    );

    expect(result.shoppingListEntry.purchaseSequence).toBe(
      Number.MAX_SAFE_INTEGER - 2,
    );
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextPurchaseSequence: Number.MAX_SAFE_INTEGER - 1,
    });
  });

  it("rejects missing persisted purchase records", async () => {
    const database = makeDatabase("purchase-missing-record-test");
    await seedPurchaseRecords(database);

    await database.storeItemAssociations.delete("Association-A");
    await expect(
      purchaseShoppingListEntry({ entryId: "Entry-A" }, database),
    ).rejects.toMatchObject({ code: "STORE_ITEM_ASSOCIATION_NOT_FOUND" });

    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Aisle", aisleNumber: 7 },
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.groceryItems.delete("Item-A");
    await expect(
      purchaseShoppingListEntry({ entryId: "Entry-A" }, database),
    ).rejects.toMatchObject({ code: "GROCERY_ITEM_NOT_FOUND" });

    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeBranches.delete("Branch-A");
    await expect(
      purchaseShoppingListEntry({ entryId: "Entry-A" }, database),
    ).rejects.toMatchObject({ code: "STORE_BRANCH_NOT_FOUND" });

    await database.storeBranches.add({
      id: "Branch-A",
      storeId: "Store-A",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.shoppingLists.delete("List-A");
    await expect(
      purchaseShoppingListEntry({ entryId: "Entry-A" }, database),
    ).rejects.toMatchObject({ code: "SHOPPING_LIST_NOT_FOUND" });
  });

  it("rolls back a failed list write and does not consume the purchase sequence", async () => {
    const database = makeDatabase("purchase-rollback-test");
    await seedPurchaseRecords(database, {
      location: { type: "Unassigned" },
    });
    vi.spyOn(Date, "now").mockReturnValue(500);
    const entryBefore =
      await database.shoppingListEntries.get("Entry-A");
    const listBefore = await database.shoppingLists.get("List-A");
    const associationBefore =
      await database.storeItemAssociations.get("Association-A");
    const injected = new Error("injected shopping-list purchase write failure");

    vi.spyOn(database.shoppingLists, "put").mockRejectedValueOnce(injected);

    await expect(
      purchaseShoppingListEntry(
        {
          entryId: "Entry-A",
          unassignedResolution: {
            kind: "selected",
            location: { type: "Aisle", aisleNumber: 9 },
            makeRegular: true,
          },
        },
        database,
      ),
    ).rejects.toBe(injected);
    await expect(
      database.shoppingListEntries.get("Entry-A"),
    ).resolves.toEqual(entryBefore);
    await expect(
      database.shoppingLists.get("List-A"),
    ).resolves.toEqual(listBefore);
    await expect(
      database.storeItemAssociations.get("Association-A"),
    ).resolves.toEqual(associationBefore);
    await expect(
      database.storeBranches.get("Branch-A"),
    ).resolves.toMatchObject({ lastUsedAisleNumber: null });
  });

  it.each([0, "", null])(
    "rejects malformed falsy isPurchased=%j in unpurchase operation",
    async (isPurchased) => {
      const database = makeDatabase(`unpurchase-invalid-is-purchased-${String(isPurchased)}`);
      await seedPurchaseRecords(database);
      await database.shoppingListEntries.put({
        id: "Entry-A",
        shoppingListId: "List-A",
        groceryItemId: "Item-A",
        quantity: null,
        unit: null,
        addSequence: 1,
        isPurchased,
        purchaseSequence: null,
        purchasedAt: null,
        createdAt: 1,
        updatedAt: 1,
      } as never);
      const entryBefore =
        await database.shoppingListEntries.get("Entry-A");
      const listBefore =
        await database.shoppingLists.get("List-A");
      const associationBefore =
        await database.storeItemAssociations.get("Association-A");
      const branchBefore =
        await database.storeBranches.get("Branch-A");

      await expect(
        unpurchaseShoppingListEntry("Entry-A", database),
      ).rejects.toMatchObject({ code: "INVALID_PURCHASE_STATE" });
      await expect(
        database.shoppingListEntries.get("Entry-A"),
      ).resolves.toEqual(entryBefore);
      await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
        listBefore,
      );
      await expect(
        database.storeItemAssociations.get("Association-A"),
      ).resolves.toEqual(associationBefore);
      await expect(database.storeBranches.get("Branch-A")).resolves.toEqual(
        branchBefore,
      );
    },
  );

  it("unpurchase clears purchase metadata and repeated unpurchase is a no-op", async () => {
    const database = makeDatabase("unpurchase-test");
    await seedPurchaseRecords(database, {
      routeVisits: [
        {
          location: { type: "Aisle", aisleNumber: 7 },
          firstPurchaseSequence: 2,
        },
      ],
    });
    await database.shoppingListEntries.put({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: null,
      unit: null,
      addSequence: 1,
      isPurchased: true,
      purchaseSequence: 3,
      purchasedAt: 200,
      createdAt: 1,
      updatedAt: 1,
    });
    vi.spyOn(Date, "now").mockReturnValue(600);

    const result = await unpurchaseShoppingListEntry("Entry-A", database);

    expect(result.changed).toBe(true);
    expect(result.shoppingListEntry).toMatchObject({
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
      updatedAt: 600,
    });
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextPurchaseSequence: 4,
      routeVisits: [
        {
          location: { type: "Aisle", aisleNumber: 7 },
          firstPurchaseSequence: 2,
        },
      ],
    });

    const before = await database.shoppingListEntries.get("Entry-A");
    const repeated = await unpurchaseShoppingListEntry("Entry-A", database);
    expect(repeated.changed).toBe(false);
    await expect(database.shoppingListEntries.get("Entry-A")).resolves.toEqual(
      before,
    );
  });

  it("repurchase after unpurchase allocates a new sequence", async () => {
    const database = makeDatabase("purchase-repurchase-test");
    await seedPurchaseRecords(database);
    vi.spyOn(Date, "now").mockReturnValue(700);

    await purchaseShoppingListEntry({ entryId: "Entry-A" }, database);
    await unpurchaseShoppingListEntry("Entry-A", database);
    const repurchased = await purchaseShoppingListEntry(
      { entryId: "Entry-A" },
      database,
    );

    expect(repurchased.shoppingListEntry.purchaseSequence).toBe(5);
    expect(repurchased.shoppingList.nextPurchaseSequence).toBe(6);
  });

  it("rolls back unpurchase entry write failures", async () => {
    const database = makeDatabase("unpurchase-rollback-test");
    await seedPurchaseRecords(database);
    await database.shoppingListEntries.put({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: null,
      unit: null,
      addSequence: 1,
      isPurchased: true,
      purchaseSequence: 3,
      purchasedAt: 200,
      createdAt: 1,
      updatedAt: 1,
    });
    const before = await database.shoppingListEntries.get("Entry-A");
    const injected = new Error("injected unpurchase write failure");
    vi.spyOn(database.shoppingListEntries, "put").mockRejectedValueOnce(
      injected,
    );

    await expect(
      unpurchaseShoppingListEntry("Entry-A", database),
    ).rejects.toBe(injected);
    await expect(database.shoppingListEntries.get("Entry-A")).resolves.toEqual(
      before,
    );
  });
});

/** Focused integration tests for shopping-list entry quantity and unit updates. */
describe("shopping-list entry quantity and unit updates", () => {
  const seedEntry = async (
    database: GroceryListDatabase,
  ): Promise<void> => {
    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: 2,
      defaultUnit: "carton",
      createdAt: 10,
      updatedAt: 10,
    });
    await database.shoppingLists.add({
      id: "List-A",
      storeBranchId: "Branch-A",
      nextAddSequence: 5,
      nextPurchaseSequence: 7,
      routeVisits: [],
      createdAt: 10,
      updatedAt: 10,
    });
    await database.shoppingListEntries.add({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: 1.5,
      unit: "bottle",
      addSequence: 2,
      isPurchased: true,
      purchaseSequence: 3,
      purchasedAt: 100,
      createdAt: 20,
      updatedAt: 30,
    });
  };

  it("validates entry ID before empty or invalid update fields", async () => {
    const database = makeDatabase("entry-update-precedence");
    const transaction = vi.spyOn(database, "transaction");

    await expect(
      updateShoppingListEntry(
        { entryId: " ", quantity: 0 },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_SHOPPING_LIST_ENTRY_ID" });
    await expect(
      updateShoppingListEntry(
        { entryId: "Entry-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "NO_SHOPPING_LIST_ENTRY_UPDATE_FIELDS" });
    await expect(
      updateShoppingListEntry(
        { entryId: "Entry-A", quantity: 0, unit: 7 as unknown as string },
        database,
      ),
    ).rejects.toMatchObject({
      code: "INVALID_SHOPPING_LIST_ENTRY_QUANTITY",
    });
    expect(transaction).not.toHaveBeenCalled();
  });

  it("updates quantity only and preserves all unrelated fields", async () => {
    const database = makeDatabase("entry-update-quantity");
    await seedEntry(database);
    vi.spyOn(Date, "now").mockReturnValue(500);

    const result = await updateShoppingListEntry(
      { entryId: "  Entry-A  ", quantity: 2.25 },
      database,
    );

    expect(result.changed).toBe(true);
    expect(result.shoppingListEntry).toEqual({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: 2.25,
      unit: "bottle",
      addSequence: 2,
      isPurchased: true,
      purchaseSequence: 3,
      purchasedAt: 100,
      createdAt: 20,
      updatedAt: 500,
    });
    await expect(database.groceryItems.get("Item-A")).resolves.toMatchObject({
      defaultQuantity: 2,
      defaultUnit: "carton",
    });
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextAddSequence: 5,
      nextPurchaseSequence: 7,
    });
  });

  it("updates unit only and normalizes whitespace to null", async () => {
    const database = makeDatabase("entry-update-unit");
    await seedEntry(database);
    vi.spyOn(Date, "now").mockReturnValue(600);

    const unitOnly = await updateShoppingListEntry(
      { entryId: "Entry-A", unit: "  bag  " },
      database,
    );
    expect(unitOnly.shoppingListEntry.unit).toBe("bag");
    expect(unitOnly.shoppingListEntry.quantity).toBe(1.5);

    const cleared = await updateShoppingListEntry(
      { entryId: "Entry-A", unit: " \t " },
      database,
    );
    expect(cleared.shoppingListEntry.unit).toBeNull();
  });

  it("clears quantity independently and can update quantity and unit together", async () => {
    const database = makeDatabase("entry-update-clearing");
    await seedEntry(database);

    const quantityCleared = await updateShoppingListEntry(
      { entryId: "Entry-A", quantity: null },
      database,
    );
    expect(quantityCleared.shoppingListEntry.quantity).toBeNull();
    expect(quantityCleared.shoppingListEntry.unit).toBe("bottle");

    const combined = await updateShoppingListEntry(
      { entryId: "Entry-A", quantity: 3, unit: null },
      database,
    );
    expect(combined.shoppingListEntry.quantity).toBe(3);
    expect(combined.shoppingListEntry.unit).toBeNull();
  });

  it("does not write or change updatedAt for combined normalized no-op values", async () => {
    const database = makeDatabase("entry-update-no-op");
    await seedEntry(database);
    const before = await database.shoppingListEntries.get("Entry-A");
    const put = vi.spyOn(database.shoppingListEntries, "put");
    vi.spyOn(Date, "now").mockReturnValue(999);

    const result = await updateShoppingListEntry(
      { entryId: "Entry-A", quantity: 1.5, unit: "  bottle  " },
      database,
    );

    expect(result.changed).toBe(false);
    expect(result.shoppingListEntry).toEqual(before);
    expect(result.shoppingListEntry.updatedAt).toBe(before?.updatedAt);
    expect(put).not.toHaveBeenCalled();
  });

  it("does not write or change updatedAt for a quantity-only no-op", async () => {
    const database = makeDatabase("entry-update-quantity-no-op");
    await seedEntry(database);
    const before = await database.shoppingListEntries.get("Entry-A");
    const put = vi.spyOn(database.shoppingListEntries, "put");
    vi.spyOn(Date, "now").mockReturnValue(999);

    const result = await updateShoppingListEntry(
      { entryId: "Entry-A", quantity: 1.5 },
      database,
    );

    expect(result.changed).toBe(false);
    expect(result.shoppingListEntry).toEqual(before);
    expect(result.shoppingListEntry.updatedAt).toBe(before?.updatedAt);
    expect(put).not.toHaveBeenCalled();
  });

  it("does not write or change updatedAt for a unit-only normalized whitespace no-op", async () => {
    const database = makeDatabase("entry-update-unit-no-op");
    await seedEntry(database);
    const before = await database.shoppingListEntries.get("Entry-A");
    const put = vi.spyOn(database.shoppingListEntries, "put");
    vi.spyOn(Date, "now").mockReturnValue(999);

    const normalized = await updateShoppingListEntry(
      { entryId: "Entry-A", unit: "  bottle  " },
      database,
    );

    expect(normalized.changed).toBe(false);
    expect(normalized.shoppingListEntry).toEqual(before);
    expect(normalized.shoppingListEntry.updatedAt).toBe(before?.updatedAt);
    expect(put).not.toHaveBeenCalled();

    await database.shoppingListEntries.put({
      ...before!,
      unit: null,
    });
    put.mockClear();
    vi.spyOn(Date, "now").mockReturnValue(1000);
    const clearedNormalization = await updateShoppingListEntry(
      { entryId: "Entry-A", unit: " \t " },
      database,
    );

    expect(clearedNormalization.changed).toBe(false);
    expect(clearedNormalization.shoppingListEntry.unit).toBeNull();
    expect(clearedNormalization.shoppingListEntry.updatedAt).toBe(30);
    expect(put).not.toHaveBeenCalled();
  });

  it("rejects invalid quantity and unit and a missing entry", async () => {
    const database = makeDatabase("entry-update-errors");

    await expect(
      updateShoppingListEntry(
        { entryId: "Entry-A", quantity: -1 },
        database,
      ),
    ).rejects.toMatchObject({
      code: "INVALID_SHOPPING_LIST_ENTRY_QUANTITY",
    });
    await expect(
      updateShoppingListEntry(
        { entryId: "Entry-A", unit: 1 as unknown as string },
        database,
      ),
    ).rejects.toMatchObject({
      code: "INVALID_SHOPPING_LIST_ENTRY_UNIT",
    });
    await expect(
      updateShoppingListEntry(
        { entryId: "Missing-Entry", quantity: 1 },
        database,
      ),
    ).rejects.toMatchObject({
      code: "SHOPPING_LIST_ENTRY_NOT_FOUND",
    });
  });

  it("passes persistence write failures through unchanged", async () => {
    const database = makeDatabase("entry-update-write-failure");
    await seedEntry(database);
    const failure = new Error("injected update write failure");
    vi.spyOn(database.shoppingListEntries, "put").mockRejectedValueOnce(failure);

    await expect(
      updateShoppingListEntry(
        { entryId: "Entry-A", quantity: 4 },
        database,
      ),
    ).rejects.toBe(failure);
  });
});

describe("shopping-list entry removal", () => {
  const seedRemovalRecords = async (
    database: GroceryListDatabase,
    options: { nextAddSequence?: number; nextPurchaseSequence?: number } = {},
  ) => {
    await database.storeBranches.add({
      id: "Branch-A",
      storeId: "Store-A",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: 2,
      defaultUnit: "carton",
      createdAt: 10,
      updatedAt: 11,
    });
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Aisle", aisleNumber: 7 },
      isRegular: true,
      createdAt: 12,
      updatedAt: 13,
    });
    await database.shoppingLists.add({
      id: "List-A",
      storeBranchId: "Branch-A",
      nextAddSequence: options.nextAddSequence ?? 8,
      nextPurchaseSequence: options.nextPurchaseSequence ?? 5,
      routeVisits: [],
      createdAt: 14,
      updatedAt: 15,
    });
  };

  it("rejects invalid IDs and missing entries", async () => {
    const database = makeDatabase("entry-remove-validation-test");

    await expect(
      removeShoppingListEntry("   ", database),
    ).rejects.toMatchObject({ code: "INVALID_SHOPPING_LIST_ENTRY_ID" });
    await expect(
      removeShoppingListEntry(null as unknown as string, database),
    ).rejects.toMatchObject({ code: "INVALID_SHOPPING_LIST_ENTRY_ID" });
    await expect(
      removeShoppingListEntry("Missing-Entry", database),
    ).rejects.toMatchObject({ code: "SHOPPING_LIST_ENTRY_NOT_FOUND" });
  });

  it("removes only the specified entry and preserves related records", async () => {
    const database = makeDatabase("entry-remove-preservation-test");
    await seedRemovalRecords(database, {
      nextAddSequence: 8,
      nextPurchaseSequence: 5,
    });

    const targetEntry = {
      id: "Target-Entry",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: 3,
      unit: "carton",
      addSequence: 3,
      isPurchased: true,
      purchaseSequence: 4,
      purchasedAt: 100,
      createdAt: 20,
      updatedAt: 21,
    };
    await database.shoppingListEntries.add(targetEntry);
    await database.groceryItems.add({
      id: "Item-B",
      name: "Bread",
      normalizedName: "bread",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 22,
      updatedAt: 23,
    });
    await database.storeItemAssociations.add({
      id: "Association-B",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-B",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 24,
      updatedAt: 25,
    });
    const otherEntry = {
      id: "Other-Entry",
      shoppingListId: "List-A",
      groceryItemId: "Item-B",
      quantity: null,
      unit: "loaf",
      addSequence: 6,
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
      createdAt: 26,
      updatedAt: 27,
    };
    await database.shoppingListEntries.add(otherEntry);

    const itemBefore = await database.groceryItems.get("Item-A");
    const associationBefore =
      await database.storeItemAssociations.get("Association-A");
    const listBefore = await database.shoppingLists.get("List-A");

    const removed = await removeShoppingListEntry(
      "  Target-Entry  ",
      database,
    );

    expect(removed).toEqual(targetEntry);
    await expect(
      database.shoppingListEntries.get("Target-Entry"),
    ).resolves.toBeUndefined();
    await expect(database.groceryItems.get("Item-A")).resolves.toEqual(
      itemBefore,
    );
    await expect(
      database.storeItemAssociations.get("Association-A"),
    ).resolves.toEqual(associationBefore);
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
    await expect(
      database.shoppingListEntries.get("Other-Entry"),
    ).resolves.toEqual(otherEntry);
  });

  it("preserves all other entries including purchase state and sequence values", async () => {
    const database = makeDatabase("entry-remove-other-entries-test");
    await seedRemovalRecords(database);
    await database.groceryItems.bulkAdd([
      {
        id: "Item-B",
        name: "Bread",
        normalizedName: "bread",
        categoryId: null,
        defaultQuantity: null,
        defaultUnit: null,
        createdAt: 28,
        updatedAt: 29,
      },
      {
        id: "Item-C",
        name: "Eggs",
        normalizedName: "eggs",
        categoryId: null,
        defaultQuantity: null,
        defaultUnit: null,
        createdAt: 28,
        updatedAt: 29,
      },
    ]);
    await database.storeItemAssociations.bulkAdd([
      {
        id: "Association-B",
        storeBranchId: "Branch-A",
        groceryItemId: "Item-B",
        location: { type: "Unassigned" },
        isRegular: false,
        createdAt: 28,
        updatedAt: 29,
      },
      {
        id: "Association-C",
        storeBranchId: "Branch-A",
        groceryItemId: "Item-C",
        location: { type: "Unassigned" },
        isRegular: true,
        createdAt: 28,
        updatedAt: 29,
      },
    ]);
    await database.shoppingListEntries.bulkAdd([
      {
        id: "Target-Entry",
        shoppingListId: "List-A",
        groceryItemId: "Item-A",
        quantity: 2,
        unit: "carton",
        addSequence: 2,
        isPurchased: false,
        purchaseSequence: null,
        purchasedAt: null,
        createdAt: 30,
        updatedAt: 31,
      },
      {
        id: "Purchased-Entry",
        shoppingListId: "List-A",
        groceryItemId: "Item-B",
        quantity: 1,
        unit: "bottle",
        addSequence: 7,
        isPurchased: true,
        purchaseSequence: 3,
        purchasedAt: 200,
        createdAt: 32,
        updatedAt: 33,
      },
      {
        id: "Unchecked-Entry",
        shoppingListId: "List-A",
        groceryItemId: "Item-C",
        quantity: null,
        unit: null,
        addSequence: 4,
        isPurchased: false,
        purchaseSequence: null,
        purchasedAt: null,
        createdAt: 34,
        updatedAt: 35,
      },
    ]);
    const purchasedBefore = await database.shoppingListEntries.get(
      "Purchased-Entry",
    );
    const uncheckedBefore = await database.shoppingListEntries.get(
      "Unchecked-Entry",
    );

    await removeShoppingListEntry("Target-Entry", database);

    await expect(
      database.shoppingListEntries.get("Purchased-Entry"),
    ).resolves.toEqual(purchasedBefore);
    await expect(
      database.shoppingListEntries.get("Unchecked-Entry"),
    ).resolves.toEqual(uncheckedBefore);
  });

  it("does not decrement counters or reuse a removed add sequence", async () => {
    const database = makeDatabase("entry-remove-sequence-test");
    await seedRemovalRecords(database, {
      nextAddSequence: 8,
      nextPurchaseSequence: 5,
    });
    await database.shoppingListEntries.add({
      id: "Removed-Entry",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: 2,
      unit: "carton",
      addSequence: 3,
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
      createdAt: 40,
      updatedAt: 41,
    });

    await removeShoppingListEntry("Removed-Entry", database);

    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextAddSequence: 8,
      nextPurchaseSequence: 5,
      createdAt: 14,
      updatedAt: 15,
    });

    const added = await createShoppingListEntry(
      {
        shoppingListId: "List-A",
        storeItemAssociationId: "Association-A",
      },
      database,
    );

    expect(added.addSequence).toBe(8);
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextAddSequence: 9,
      nextPurchaseSequence: 5,
    });
  });

  it("passes through deletion failure and leaves the entry intact", async () => {
    const database = makeDatabase("entry-remove-failure-test");
    await seedRemovalRecords(database);
    await database.shoppingListEntries.add({
      id: "Target-Entry",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: 2,
      unit: "carton",
      addSequence: 3,
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
      createdAt: 50,
      updatedAt: 51,
    });
    const entryBefore =
      await database.shoppingListEntries.get("Target-Entry");
    const injected = new Error("injected shopping-list entry delete failure");

    vi.spyOn(database.shoppingListEntries, "delete").mockRejectedValueOnce(
      injected,
    );

    await expect(
      removeShoppingListEntry("Target-Entry", database),
    ).rejects.toBe(injected);
    await expect(
      database.shoppingListEntries.get("Target-Entry"),
    ).resolves.toEqual(entryBefore);
  });
});

describe("shopping-list entry retrieval", () => {
  const seedRetrievalRecords = async (
    database: GroceryListDatabase,
    options: {
      nextAddSequence?: number;
      nextPurchaseSequence?: number;
      branchId?: string;
    } = {},
  ) => {
    await database.storeBranches.add({
      id: options.branchId ?? "Branch-A",
      storeId: "Store-A",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: 1,
      defaultUnit: "carton",
      createdAt: 2,
      updatedAt: 2,
    });
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: options.branchId ?? "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 3,
      updatedAt: 3,
    });
    await database.shoppingLists.add({
      id: "List-A",
      storeBranchId: options.branchId ?? "Branch-A",
      nextAddSequence: options.nextAddSequence ?? 10,
      nextPurchaseSequence: options.nextPurchaseSequence ?? 6,
      routeVisits: [],
      createdAt: 4,
      updatedAt: 4,
    });
  };

  it("retrieves only entries for the requested list in add-sequence order", async () => {
    const database = makeDatabase("entry-list-success-test");
    await seedRetrievalRecords(database);
    await database.groceryItems.add({
      id: "Item-B",
      name: "Bread",
      normalizedName: "bread",
      categoryId: null,
      defaultQuantity: 1,
      defaultUnit: "loaf",
      createdAt: 6,
      updatedAt: 6,
    });
    await database.storeItemAssociations.add({
      id: "Association-B",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-B",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 7,
      updatedAt: 7,
    });
    await database.shoppingListEntries.bulkAdd([
      {
        id: "Entry-Later",
        shoppingListId: "List-A",
        groceryItemId: "Item-B",
        quantity: 2,
        unit: "carton",
        addSequence: 7,
        isPurchased: false,
        purchaseSequence: null,
        purchasedAt: null,
        createdAt: 10,
        updatedAt: 11,
      },
      {
        id: "Entry-Earlier",
        shoppingListId: "List-A",
        groceryItemId: "Item-A",
        quantity: 1,
        unit: null,
        addSequence: 2,
        isPurchased: true,
        purchaseSequence: 3,
        purchasedAt: 20,
        createdAt: 12,
        updatedAt: 13,
      },
      {
        id: "Entry-Other-List",
        shoppingListId: "List-B",
        groceryItemId: "Item-A",
        quantity: 1,
        unit: "carton",
        addSequence: 1,
        isPurchased: false,
        purchaseSequence: null,
        purchasedAt: null,
        createdAt: 14,
        updatedAt: 15,
      },
    ]);

    await expect(
      listShoppingListEntries("  List-A  ", database),
    ).resolves.toMatchObject([
      { id: "Entry-Earlier", addSequence: 2 },
      { id: "Entry-Later", addSequence: 7 },
    ]);
  });

  it("returns an empty collection for a valid list without entries", async () => {
    const database = makeDatabase("entry-list-empty-test");
    await seedRetrievalRecords(database);

    await expect(
      listShoppingListEntries("List-A", database),
    ).resolves.toEqual([]);
  });

  it("rejects invalid and missing parent lists", async () => {
    const database = makeDatabase("entry-list-parent-validation-test");

    await expect(
      listShoppingListEntries("   ", database),
    ).rejects.toMatchObject({ code: "INVALID_SHOPPING_LIST_ID" });
    await expect(
      listShoppingListEntries(null as unknown as string, database),
    ).rejects.toMatchObject({ code: "INVALID_SHOPPING_LIST_ID" });
    await expect(
      listShoppingListEntries("Missing-List", database),
    ).rejects.toMatchObject({ code: "SHOPPING_LIST_NOT_FOUND" });
  });

  it("validates parent identity, counters, route history, and branch existence", async () => {
    const database = makeDatabase("entry-list-malformed-parent-test");
    await seedRetrievalRecords(database);

    const validList = await database.shoppingLists.get("List-A");
    if (!validList) throw new Error("Expected seeded shopping list");

    await database.shoppingLists.put({
      ...validList,
      storeBranchId: " Branch-A ",
    });
    await expect(
      listShoppingListEntries("List-A", database),
    ).rejects.toMatchObject({ code: "INVALID_SHOPPING_LIST" });

    await database.shoppingLists.put(validList);
    await database.shoppingLists.put({
      ...validList,
      nextAddSequence: Number.MAX_SAFE_INTEGER,
    });
    await expect(
      listShoppingListEntries("List-A", database),
    ).rejects.toMatchObject({ code: "INVALID_ADD_SEQUENCE_COUNTER" });

    await database.shoppingLists.put(validList);
    await database.shoppingLists.put({
      ...validList,
      nextPurchaseSequence: Number.MAX_SAFE_INTEGER,
    });
    await expect(
      listShoppingListEntries("List-A", database),
    ).rejects.toMatchObject({ code: "INVALID_PURCHASE_SEQUENCE_COUNTER" });

    await database.shoppingLists.put(validList);
    await database.storeBranches.delete("Branch-A");
    await expect(
      listShoppingListEntries("List-A", database),
    ).rejects.toMatchObject({ code: "STORE_BRANCH_NOT_FOUND" });
  });

  it("rejects malformed route history and a StoreBranch record-ID mismatch", async () => {
    const database = makeDatabase("entry-list-malformed-route-and-branch-id");
    await seedRetrievalRecords(database);
    const validList = await database.shoppingLists.get("List-A");
    if (!validList) throw new Error("Expected seeded shopping list");

    await database.shoppingLists.put({
      ...validList,
      routeVisits: [
        {
          location: { type: "Aisle", aisleNumber: 7 },
          firstPurchaseSequence: 6,
        },
      ],
    } as never);
    await expect(
      listShoppingListEntries("List-A", database),
    ).rejects.toMatchObject({ code: "INVALID_ROUTE_HISTORY" });

    await database.shoppingLists.put(validList);
    vi.spyOn(database.storeBranches, "get").mockResolvedValueOnce({
      id: "Branch-Mismatch",
      storeId: "Store-A",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await expect(
      listShoppingListEntries("List-A", database),
    ).rejects.toMatchObject({ code: "STORE_BRANCH_NOT_FOUND" });
  });

  it("accepts add and purchase counter boundaries immediately below the safe-integer maximum", async () => {
    const database = makeDatabase("entry-list-safe-counter-boundaries");
    await seedRetrievalRecords(database, {
      nextAddSequence: Number.MAX_SAFE_INTEGER - 1,
      nextPurchaseSequence: Number.MAX_SAFE_INTEGER - 1,
    });
    await database.shoppingListEntries.add({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: 1,
      unit: "carton",
      addSequence: Number.MAX_SAFE_INTEGER - 2,
      isPurchased: true,
      purchaseSequence: Number.MAX_SAFE_INTEGER - 2,
      purchasedAt: 20,
      createdAt: 10,
      updatedAt: 11,
    });

    await expect(
      listShoppingListEntries("List-A", database),
    ).resolves.toHaveLength(1);
  });

  it("rejects malformed entry fields and inconsistent purchase state", async () => {
    const database = makeDatabase("entry-list-malformed-entry-test");
    await seedRetrievalRecords(database);

    await database.shoppingListEntries.add({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: 0,
      unit: "carton",
      addSequence: 1,
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
      createdAt: 10,
      updatedAt: 11,
    });
    await expect(
      listShoppingListEntries("List-A", database),
    ).rejects.toMatchObject({ code: "INVALID_SHOPPING_LIST_ENTRY" });

    await database.shoppingListEntries.put({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: 1,
      unit: "carton",
      addSequence: 1,
      isPurchased: true,
      purchaseSequence: null,
      purchasedAt: null,
      createdAt: 10,
      updatedAt: 11,
    });
    await expect(
      listShoppingListEntries("List-A", database),
    ).rejects.toMatchObject({ code: "INVALID_PURCHASE_STATE" });
  });

  it.each([
    ["entry id", { id: " Entry-A " }],
    ["grocery item id", { groceryItemId: " Item-A " }],
    ["unit", { unit: " " }],
    ["created timestamp", { createdAt: -1 }],
    ["updated timestamp", { updatedAt: Number.NaN }],
  ])("rejects malformed entry %s", async (_description, mutation) => {
    const database = makeDatabase(`entry-list-malformed-${_description}`);
    await seedRetrievalRecords(database);
    await database.shoppingListEntries.add({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: 1,
      unit: "carton",
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
      createdAt: 10,
      updatedAt: 11,
      ...mutation,
    } as never);

    await expect(
      listShoppingListEntries("List-A", database),
    ).rejects.toMatchObject({ code: "INVALID_SHOPPING_LIST_ENTRY" });
  });

  it.each([
    ["purchased with null sequence", true, null, 20],
    ["purchased with zero sequence", true, 0, 20],
    ["purchased with null timestamp", true, 1, null],
    ["purchased with negative timestamp", true, 1, -1],
    ["purchased with fractional timestamp", true, 1, 1.5],
    ["purchased with infinite timestamp", true, 1, Number.POSITIVE_INFINITY],
    ["unpurchased with purchase sequence", false, 1, null],
    ["unpurchased with purchased timestamp", false, null, 20],
  ])(
    "rejects invalid purchased/unpurchased metadata: %s",
    async (_description, isPurchased, purchaseSequence, purchasedAt) => {
      const database = makeDatabase(`entry-list-invalid-purchase-${_description}`);
      await seedRetrievalRecords(database);
      await database.shoppingListEntries.add({
        id: "Entry-A",
        shoppingListId: "List-A",
        groceryItemId: "Item-A",
        quantity: 1,
        unit: "carton",
        addSequence: 1,
        isPurchased,
        purchaseSequence,
        purchasedAt,
        createdAt: 10,
        updatedAt: 11,
      } as never);

      await expect(
        listShoppingListEntries("List-A", database),
      ).rejects.toMatchObject({ code: "INVALID_PURCHASE_STATE" });
    },
  );

  it.each([
    ["zero add sequence", { addSequence: 0 }],
    ["unsafe add sequence", { addSequence: Number.MAX_SAFE_INTEGER + 1 }],
    ["add sequence at counter", { addSequence: 10 }],
  ])("rejects entry sequence bound: %s", async (_description, mutation) => {
    const database = makeDatabase(`entry-list-invalid-add-${_description}`);
    await seedRetrievalRecords(database);
    await database.shoppingListEntries.add({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: 1,
      unit: "carton",
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
      createdAt: 10,
      updatedAt: 11,
      ...mutation,
    } as never);

    await expect(
      listShoppingListEntries("List-A", database),
    ).rejects.toMatchObject({ code: "INVALID_SHOPPING_LIST_ENTRY" });
  });

  it.each([
    ["zero purchase sequence", 0, "INVALID_PURCHASE_STATE"],
    ["purchase sequence at counter", 6, "INVALID_SHOPPING_LIST_ENTRY"],
    ["unsafe purchase sequence", Number.MAX_SAFE_INTEGER + 1, "INVALID_PURCHASE_STATE"],
  ])("rejects malformed purchased entry %s", async (_description, purchaseSequence, code) => {
    const database = makeDatabase(`entry-list-invalid-purchase-seq-${_description}`);
    await seedRetrievalRecords(database);
    await database.shoppingListEntries.add({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: 1,
      unit: "carton",
      addSequence: 1,
      isPurchased: true,
      purchaseSequence,
      purchasedAt: 20,
      createdAt: 10,
      updatedAt: 11,
    } as never);

    await expect(
      listShoppingListEntries("List-A", database),
    ).rejects.toMatchObject({ code });
  });

  it("rejects duplicate add sequences, purchase sequences, and grocery items", async () => {
    const database = makeDatabase("entry-list-duplicates-test");
    await seedRetrievalRecords(database);
    await database.groceryItems.add({
      id: "Item-B",
      name: "Bread",
      normalizedName: "bread",
      categoryId: null,
      defaultQuantity: 1,
      defaultUnit: "loaf",
      createdAt: 6,
      updatedAt: 6,
    });
    await database.storeItemAssociations.add({
      id: "Association-B",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-B",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 7,
      updatedAt: 7,
    });
    await database.shoppingListEntries.bulkAdd([
      {
        id: "Entry-A",
        shoppingListId: "List-A",
        groceryItemId: "Item-A",
        quantity: 1,
        unit: "carton",
        addSequence: 1,
        isPurchased: false,
        purchaseSequence: null,
        purchasedAt: null,
        createdAt: 10,
        updatedAt: 11,
      },
      {
        id: "Entry-B",
        shoppingListId: "List-A",
        groceryItemId: "Item-B",
        quantity: 1,
        unit: "carton",
        addSequence: 1,
        isPurchased: true,
        purchaseSequence: 2,
        purchasedAt: 20,
        createdAt: 12,
        updatedAt: 13,
      },
    ]);

    await expect(
      listShoppingListEntries("List-A", database),
    ).rejects.toMatchObject({
      code: "DUPLICATE_SHOPPING_LIST_ENTRY_ADD_SEQUENCE",
    });
  });

  it("rejects duplicate purchased purchaseSequences before reference checks", async () => {
    const database = makeDatabase("entry-list-duplicate-purchase-sequence");
    await seedRetrievalRecords(database);
    await database.groceryItems.delete("Item-A");
    await database.shoppingListEntries.bulkAdd([
      {
        id: "Entry-A",
        shoppingListId: "List-A",
        groceryItemId: "Item-A",
        quantity: 1,
        unit: "carton",
        addSequence: 1,
        isPurchased: true,
        purchaseSequence: 2,
        purchasedAt: 20,
        createdAt: 10,
        updatedAt: 11,
      },
      {
        id: "Entry-B",
        shoppingListId: "List-A",
        groceryItemId: "Item-B",
        quantity: 1,
        unit: "carton",
        addSequence: 2,
        isPurchased: true,
        purchaseSequence: 2,
        purchasedAt: 21,
        createdAt: 12,
        updatedAt: 13,
      },
    ]);

    await expect(
      listShoppingListEntries("List-A", database),
    ).rejects.toMatchObject({
      code: "DUPLICATE_SHOPPING_LIST_ENTRY_PURCHASE_SEQUENCE",
    });
  });

  it("rejects duplicate grocery-item entries before missing-reference checks", async () => {
    const database = makeDatabase("entry-list-duplicate-grocery-item");
    await seedRetrievalRecords(database);
    await database.groceryItems.delete("Item-A");
    const duplicateRecords = [
      {
        id: "Entry-A",
        shoppingListId: "List-A",
        groceryItemId: "Item-A",
        quantity: 1,
        unit: "carton",
        addSequence: 1,
        isPurchased: false,
        purchaseSequence: null,
        purchasedAt: null,
        createdAt: 10,
        updatedAt: 11,
      },
      {
        id: "Entry-B",
        shoppingListId: "List-A",
        groceryItemId: "Item-A",
        quantity: 1,
        unit: "carton",
        addSequence: 2,
        isPurchased: false,
        purchaseSequence: null,
        purchasedAt: null,
        createdAt: 12,
        updatedAt: 13,
      },
    ];
    vi.spyOn(database.shoppingListEntries, "where").mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockResolvedValue(duplicateRecords),
      }),
    } as never);

    await expect(
      listShoppingListEntries("List-A", database),
    ).rejects.toMatchObject({
      code: "DUPLICATE_SHOPPING_LIST_ENTRY_GROCERY_ITEM",
    });
  });

  it("checks GroceryItem references before StoreItemAssociation references", async () => {
    const database = makeDatabase("entry-list-reference-precedence-test");
    await seedRetrievalRecords(database);
    await database.groceryItems.delete("Item-A");
    await database.shoppingListEntries.add({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: 1,
      unit: "carton",
      addSequence: 1,
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
      createdAt: 10,
      updatedAt: 11,
    });

    await expect(
      listShoppingListEntries("List-A", database),
    ).rejects.toMatchObject({ code: "GROCERY_ITEM_NOT_FOUND" });
  });

  it("rejects missing and incompatible StoreItemAssociation records", async () => {
    const database = makeDatabase("entry-list-association-test");
    await seedRetrievalRecords(database);
    await database.shoppingListEntries.add({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: 1,
      unit: "carton",
      addSequence: 1,
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
      createdAt: 10,
      updatedAt: 11,
    });
    await database.storeItemAssociations.delete("Association-A");

    await expect(
      listShoppingListEntries("List-A", database),
    ).rejects.toMatchObject({ code: "STORE_ITEM_ASSOCIATION_NOT_FOUND" });

    await database.storeItemAssociations.add({
      id: "Association-B",
      storeBranchId: "Branch-B",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 12,
      updatedAt: 12,
    });
    await expect(
      listShoppingListEntries("List-A", database),
    ).rejects.toMatchObject({ code: "ASSOCIATION_LIST_INCOMPATIBLE" });
  });

  it("reopens through database readiness and propagates read failures unchanged", async () => {
    const database = makeDatabase("entry-list-readiness-and-failure");
    await seedRetrievalRecords(database);
    database.close();

    await expect(
      listShoppingListEntries("List-A", database),
    ).resolves.toEqual([]);

    const injected = new Error("injected shopping-list entry read failure");
    vi.spyOn(database.shoppingListEntries, "where").mockReturnValue({
      equals: vi.fn().mockReturnValue({
        toArray: vi.fn().mockRejectedValue(injected),
      }),
    } as never);

    await expect(
      listShoppingListEntries("List-A", database),
    ).rejects.toBe(injected);
  });

  it("is read-only and leaves entries and counters unchanged", async () => {
    const database = makeDatabase("entry-list-read-only-test");
    await seedRetrievalRecords(database);
    await database.shoppingListEntries.add({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: 1,
      unit: "carton",
      addSequence: 1,
      isPurchased: true,
      purchaseSequence: 2,
      purchasedAt: 20,
      createdAt: 10,
      updatedAt: 11,
    });
    const entryBefore =
      await database.shoppingListEntries.get("Entry-A");
    const listBefore = await database.shoppingLists.get("List-A");
    const putSpy = vi.spyOn(database.shoppingListEntries, "put");
    const deleteSpy = vi.spyOn(database.shoppingListEntries, "delete");
    const clearSpy = vi.spyOn(database.shoppingListEntries, "clear");

    await listShoppingListEntries("List-A", database);

    expect(putSpy).not.toHaveBeenCalled();
    expect(deleteSpy).not.toHaveBeenCalled();
    expect(clearSpy).not.toHaveBeenCalled();
    await expect(
      database.shoppingListEntries.get("Entry-A"),
    ).resolves.toEqual(entryBefore);
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
  });
});

