/** Focused integration tests for store-item association operations. */
import "fake-indexeddb/auto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GroceryListDatabase } from "../../../shared/persistence";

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
  createStoreItemAssociation,
  AssociationOperationError,
} from "./index";
import { type GroceryItemRecord } from "../../../shared/persistence";
import type { StoreItemAssociation } from "../../../shared/domain";

describe("store-item association operations", () => {
  const seedBranchAndItem = async (
    database: GroceryListDatabase,
    branchId = "Branch-A",
    itemId = "Item-A",
  ) => {
    await database.storeBranches.add({
      id: branchId,
      storeId: "store-1",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });

    const item: GroceryItemRecord = {
      id: itemId,
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    };
    await database.groceryItems.add(item);
  };

  it("creates and returns a public association with persisted default fields", async () => {
    const database = makeDatabase("association-success-test");
    await seedBranchAndItem(database);
    vi.spyOn(Date, "now").mockReturnValue(300);

    const created = await createStoreItemAssociation(
      { storeBranchId: "  Branch-A  ", groceryItemId: "  Item-A  " },
      database,
    );

    expect(created).toEqual({
      id: expect.any(String),
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 300,
      updatedAt: 300,
    });
    await expect(
      database.storeItemAssociations.get(created.id),
    ).resolves.toEqual(created);
  });

  it("trims IDs without changing ID case", async () => {
    const database = makeDatabase("association-whitespace-test");
    await seedBranchAndItem(database, "MixedCase-Branch", "MixedCase-Item");

    const created = await createStoreItemAssociation(
      {
        storeBranchId: "  MixedCase-Branch ",
        groceryItemId: "\tMixedCase-Item  ",
      },
      database,
    );

    expect(created.storeBranchId).toBe("MixedCase-Branch");
    expect(created.groceryItemId).toBe("MixedCase-Item");
  });

  it("rejects blank and non-string IDs", async () => {
    const database = makeDatabase("association-invalid-test");

    await expect(
      createStoreItemAssociation(
        { storeBranchId: "   ", groceryItemId: "item" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_STORE_BRANCH_ID" });
    await expect(
      createStoreItemAssociation(
        {
          storeBranchId: 123 as unknown as string,
          groceryItemId: "item",
        },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_STORE_BRANCH_ID" });
    await expect(
      createStoreItemAssociation(
        { storeBranchId: "branch", groceryItemId: "" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_GROCERY_ITEM_ID" });
    await expect(
      createStoreItemAssociation(
        {
          storeBranchId: "branch",
          groceryItemId: null as unknown as string,
        },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_GROCERY_ITEM_ID" });
  });

  it("rejects missing branch and item references", async () => {
    const database = makeDatabase("association-missing-test");

    await expect(
      createStoreItemAssociation(
        { storeBranchId: "missing", groceryItemId: "item" },
        database,
      ),
    ).rejects.toMatchObject({ code: "STORE_BRANCH_NOT_FOUND" });

    await database.storeBranches.add({
      id: "branch-1",
      storeId: "store-1",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await expect(
      createStoreItemAssociation(
        { storeBranchId: "branch-1", groceryItemId: "missing" },
        database,
      ),
    ).rejects.toMatchObject({ code: "GROCERY_ITEM_NOT_FOUND" });
  });

  it("rejects duplicate associations by compound key", async () => {
    const database = makeDatabase("association-duplicate-test");
    await seedBranchAndItem(database);

    await createStoreItemAssociation(
      { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
      database,
    );

    await expect(
      createStoreItemAssociation(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ),
    ).rejects.toBeInstanceOf(AssociationOperationError);
    await expect(
      createStoreItemAssociation(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "ASSOCIATION_ALREADY_EXISTS" });
    await expect(database.storeItemAssociations.count()).resolves.toBe(1);
  });

  it("falls back to the compound index after an add-time race constraint", async () => {
    const database = makeDatabase("association-add-race-test");
    await seedBranchAndItem(database);
    const competingAssociation: StoreItemAssociation = {
      id: "Association-Competing",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    };
    const constraintError = new Dexie.ConstraintError(
      "injected association race constraint",
    );
    const originalWhere = database.storeItemAssociations.where.bind(
      database.storeItemAssociations,
    );
    let compoundLookupCount = 0;

    vi.spyOn(database.storeItemAssociations, "where").mockImplementation(
      (index) => {
        if (
          typeof index === "string" &&
          index === "[storeBranchId+groceryItemId]"
        ) {
          compoundLookupCount += 1;
          const lookupResult =
            compoundLookupCount === 1 ? undefined : competingAssociation;
          return {
            equals: () => ({
              first: () => Promise.resolve(lookupResult),
            }),
          } as never;
        }
        return originalWhere(index);
      },
    );
    vi.spyOn(database.storeItemAssociations, "add").mockRejectedValueOnce(
      constraintError,
    );

    const error = await createStoreItemAssociation(
      { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
      database,
    ).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(AssociationOperationError);
    expect(error).toMatchObject({ code: "ASSOCIATION_ALREADY_EXISTS" });
    expect((error as AssociationOperationError).cause).toBe(constraintError);
    expect(compoundLookupCount).toBe(2);
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
  });

  it("rolls back an injected add failure and recovers on the same DB", async () => {
    const database = makeDatabase("association-add-failure-test");
    await seedBranchAndItem(database);
    const injected = new Error("injected association add failure");
    const addSpy = vi
      .spyOn(database.storeItemAssociations, "add")
      .mockRejectedValueOnce(injected);

    await expect(
      createStoreItemAssociation(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ),
    ).rejects.toBe(injected);
    addSpy.mockRestore();
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);

    await expect(
      createStoreItemAssociation(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ),
    ).resolves.toMatchObject({
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
    });
    await expect(database.storeItemAssociations.count()).resolves.toBe(1);
  });

  it("passes an unrelated ConstraintError through unchanged", async () => {
    const database = makeDatabase("association-unrelated-constraint-test");
    await seedBranchAndItem(database);
    const constraintError = Object.assign(
      new Error("injected unrelated constraint"),
      { name: "ConstraintError" },
    );
    vi.spyOn(database.storeItemAssociations, "add").mockRejectedValueOnce(
      constraintError,
    );

    await expect(
      createStoreItemAssociation(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ),
    ).rejects.toMatchObject({ name: "ConstraintError" });
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
  });

  it("passes a generic persistence error through unchanged", async () => {
    const database = makeDatabase("association-generic-error-test");
    await seedBranchAndItem(database);
    const genericError = new Error("injected generic failure");
    vi.spyOn(database.storeItemAssociations, "add").mockRejectedValueOnce(
      genericError,
    );

    await expect(
      createStoreItemAssociation(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ),
    ).rejects.toBe(genericError);
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
  });

  it("does not change shopping lists or shopping-list entries", async () => {
    const database = makeDatabase("association-no-list-change-test");
    await seedBranchAndItem(database);

    await createStoreItemAssociation(
      { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
      database,
    );

    await expect(database.shoppingLists.count()).resolves.toBe(0);
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
  });
});

