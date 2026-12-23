/** Focused integration tests for shopping-list entry creation and removal. */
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
  purchaseShoppingListEntry,
  removeShoppingListEntry,
  ShoppingListEntryOperationError,
  unpurchaseShoppingListEntry,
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

  it("accepts a valid counter immediately below the safe-integer maximum", async () => {
    const database = makeDatabase("entry-create-add-safe-boundary");
    await seedEntryDependencies(database, {
      nextAddSequence: Number.MAX_SAFE_INTEGER - 1,
    });

    const created = await createShoppingListEntry(
      { shoppingListId: "List-A", storeItemAssociationId: "Association-A" },
      database,
    );

    expect(created.addSequence).toBe(Number.MAX_SAFE_INTEGER - 1);
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextAddSequence: Number.MAX_SAFE_INTEGER,
    });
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

/** Focused integration tests for shopping-list entry removal. */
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

