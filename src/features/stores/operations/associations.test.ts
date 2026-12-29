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
  getStoreItemAssociation,
  listStoreItemAssociations,
  updateStoreItemAssociation,
  AssociationOperationError,
  GroceryCatalogRetrievalError,
} from "./index";
import {
  type GroceryItemRecord,
  type StoreRecord,
} from "../../../shared/persistence";
import type { StoreItemAssociation } from "../../../shared/domain";

describe("store-item association operations", () => {
  const seedBranchAndItem = async (
    database: GroceryListDatabase,
    branchId = "Branch-A",
    itemId = "Item-A",
  ) => {
    await database.stores.add({
      id: "store-1",
      name: "Fresh Market",
      normalizedName: "fresh market",
      createdAt: 1,
      updatedAt: 1,
    });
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
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);

    await database.stores.add({
      id: "store-1",
      name: "Fresh Market",
      normalizedName: "fresh market",
      createdAt: 1,
      updatedAt: 1,
    });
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
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
  });

  it("rejects malformed StoreBranch parents before writing", async () => {
    const database = makeDatabase("association-create-malformed-branch-test");
    await seedBranchAndItem(database);
    await database.storeBranches.put({
      id: "Branch-A",
      storeId: "store-1",
      name: "  Downtown  ",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      createStoreItemAssociation(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_STORE_BRANCH" });
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
  });

  it("rejects a persisted StoreBranch identity mismatch before writing", async () => {
    const database = makeDatabase(
      "association-create-store-branch-identity-mismatch-test",
    );
    await seedBranchAndItem(database);
    vi.spyOn(database.storeBranches, "get").mockResolvedValueOnce({
      id: "Different-Branch",
      storeId: "store-1",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      createStoreItemAssociation(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_STORE_BRANCH" });
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
  });

  it("rejects a missing owning Store before writing", async () => {
    const database = makeDatabase("association-create-missing-store-test");
    await seedBranchAndItem(database);
    await database.stores.delete("store-1");

    await expect(
      createStoreItemAssociation(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "STORE_NOT_FOUND" });
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
  });

  it.each([
    ["id", " store-1 "],
    ["name", "  Fresh Market  "],
    ["normalizedName", "wrong-normalized-name"],
    ["createdAt", -1],
    ["updatedAt", -1],
  ])(
    "rejects a Store with malformed %s before writing",
    async (field, value) => {
      const database = makeDatabase(
        `association-create-malformed-store-${field}-test`,
      );
      await seedBranchAndItem(database);
      const store: StoreRecord = {
        id: "store-1",
        name: "Fresh Market",
        normalizedName: "fresh market",
        createdAt: 1,
        updatedAt: 1,
      };
      if (field === "id") store.id = value as string;
      if (field === "name") store.name = value as string;
      if (field === "normalizedName") {
        store.normalizedName = value as string;
      }
      if (field === "createdAt") store.createdAt = value as number;
      if (field === "updatedAt") store.updatedAt = value as number;
      if (field === "id") {
        vi.spyOn(database.stores, "get").mockResolvedValueOnce(store);
      } else {
        await database.stores.put(store, "store-1");
      }

      await expect(
        createStoreItemAssociation(
          { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
          database,
        ),
      ).rejects.toMatchObject({ code: "INVALID_STORE" });
      await expect(database.storeItemAssociations.count()).resolves.toBe(0);
    },
  );

  it("rejects a StoreBranch and Store mismatch before writing", async () => {
    const database = makeDatabase("association-create-store-mismatch-test");
    await seedBranchAndItem(database);
    vi.spyOn(database.stores, "get").mockResolvedValueOnce({
      id: "different-store",
      name: "Fresh Market",
      normalizedName: "fresh market",
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      createStoreItemAssociation(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_STORE" });
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
  });

  it("rejects malformed GroceryItems with the exact catalog error and no write", async () => {
    const database = makeDatabase(
      "association-create-malformed-grocery-item-test",
    );
    await seedBranchAndItem(database);
    await database.groceryItems.put({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: "not-approved",
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });

    const error = await createStoreItemAssociation(
      { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
      database,
    ).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(GroceryCatalogRetrievalError);
    expect(error).toMatchObject({ code: "INVALID_GROCERY_ITEM" });
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
  });

  it("rejects a persisted GroceryItem identity mismatch before writing", async () => {
    const database = makeDatabase(
      "association-create-grocery-item-identity-mismatch-test",
    );
    await seedBranchAndItem(database);
    vi.spyOn(database.groceryItems, "get").mockResolvedValueOnce({
      id: "Different-Item",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });

    const error = await createStoreItemAssociation(
      { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
      database,
    ).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(GroceryCatalogRetrievalError);
    expect(error).toMatchObject({ code: "INVALID_GROCERY_ITEM" });
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
  });

  it("validates a malformed branch before duplicate detection", async () => {
    const database = makeDatabase(
      "association-create-branch-before-duplicate-test",
    );
    await seedBranchAndItem(database);
    await database.storeBranches.put({
      id: "Branch-A",
      storeId: "store-1",
      name: "  Downtown  ",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.add({
      id: "Association-Existing",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      createStoreItemAssociation(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_STORE_BRANCH" });
    await expect(database.storeItemAssociations.count()).resolves.toBe(1);
  });

  it("validates a malformed Store before duplicate detection", async () => {
    const database = makeDatabase(
      "association-create-store-before-duplicate-test",
    );
    await seedBranchAndItem(database);
    await database.stores.put({
      id: "store-1",
      name: "  Fresh Market  ",
      normalizedName: "fresh market",
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.add({
      id: "Association-Existing",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      createStoreItemAssociation(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_STORE" });
    await expect(database.storeItemAssociations.count()).resolves.toBe(1);
  });

  it("validates a malformed GroceryItem before duplicate detection", async () => {
    const database = makeDatabase(
      "association-create-item-before-duplicate-test",
    );
    await seedBranchAndItem(database);
    await database.groceryItems.put({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: "not-approved",
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.add({
      id: "Association-Existing",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    });

    const error = await createStoreItemAssociation(
      { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
      database,
    ).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(GroceryCatalogRetrievalError);
    expect(error).toMatchObject({ code: "INVALID_GROCERY_ITEM" });
    await expect(database.storeItemAssociations.count()).resolves.toBe(1);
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

  it("lists associations for only one branch in grocery-item name order", async () => {
    const database = makeDatabase("association-list-sort-filter-test");
    await database.stores.add({
      id: "store-1",
      name: "Fresh Market",
      normalizedName: "fresh market",
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeBranches.add({
      id: "Branch-A",
      storeId: "store-1",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeBranches.add({
      id: "Branch-B",
      storeId: "store-1",
      name: "Suburbs",
      normalizedName: "suburbs",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.groceryItems.bulkAdd([
      {
        id: "Item-Z",
        name: "Zebra",
        normalizedName: "zebra",
        categoryId: null,
        defaultQuantity: null,
        defaultUnit: null,
        createdAt: 1,
        updatedAt: 1,
      },
      {
        id: "Item-A",
        name: "alpha",
        normalizedName: "alpha",
        categoryId: null,
        defaultQuantity: null,
        defaultUnit: null,
        createdAt: 1,
        updatedAt: 1,
      },
      {
        id: "Item-B",
        name: "Beta",
        normalizedName: "beta",
        categoryId: null,
        defaultQuantity: null,
        defaultUnit: null,
        createdAt: 1,
        updatedAt: 1,
      },
    ]);
    await database.storeItemAssociations.bulkAdd([
      {
        id: "Association-Z",
        storeBranchId: "Branch-A",
        groceryItemId: "Item-Z",
        location: { type: "Unassigned" },
        isRegular: false,
        createdAt: 1,
        updatedAt: 1,
      },
      {
        id: "Association-A",
        storeBranchId: "Branch-A",
        groceryItemId: "Item-A",
        location: { type: "Aisle", aisleNumber: 3 },
        isRegular: true,
        createdAt: 1,
        updatedAt: 1,
      },
      {
        id: "Association-B",
        storeBranchId: "Branch-A",
        groceryItemId: "Item-B",
        location: { type: "Department", departmentId: "dairy" },
        isRegular: false,
        createdAt: 1,
        updatedAt: 1,
      },
      {
        id: "Association-Other",
        storeBranchId: "Branch-B",
        groceryItemId: "Item-A",
        location: { type: "Unassigned" },
        isRegular: false,
        createdAt: 1,
        updatedAt: 1,
      },
    ]);

    const associations = await listStoreItemAssociations(
      "  Branch-A  ",
      database,
    );

    expect(associations.map((association) => association.groceryItemId)).toEqual([
      "Item-A",
      "Item-B",
      "Item-Z",
    ]);
    expect(
      associations.every(
        (association) => association.storeBranchId === "Branch-A",
      ),
    ).toBe(true);
  });

  it("returns an empty association list for a branch with no associations", async () => {
    const database = makeDatabase("association-list-empty-test");
    await seedBranchAndItem(database);
    await expect(
      listStoreItemAssociations("Branch-A", database),
    ).resolves.toEqual([]);
  });

  it("throws STORE_BRANCH_NOT_FOUND for list with a missing branch", async () => {
    const database = makeDatabase("association-list-missing-branch-test");
    await expect(
      listStoreItemAssociations("missing", database),
    ).rejects.toMatchObject({ code: "STORE_BRANCH_NOT_FOUND" });
  });

  it("rejects invalid branch and item IDs for association retrieval", async () => {
    const database = makeDatabase("association-retrieval-invalid-id-test");

    await expect(
      listStoreItemAssociations("   ", database),
    ).rejects.toMatchObject({ code: "INVALID_STORE_BRANCH_ID" });
    await expect(
      getStoreItemAssociation("", "Item-A", database),
    ).rejects.toMatchObject({ code: "INVALID_STORE_BRANCH_ID" });
    await expect(
      getStoreItemAssociation("Branch-A", "  ", database),
    ).rejects.toMatchObject({ code: "INVALID_GROCERY_ITEM_ID" });
  });

  it("gets an existing association and public shape", async () => {
    const database = makeDatabase("association-get-success-test");
    await seedBranchAndItem(database);
    const created = await createStoreItemAssociation(
      { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
      database,
    );

    await expect(
      getStoreItemAssociation("  Branch-A  ", " Item-A ", database),
    ).resolves.toEqual(created);
  });

  it("returns undefined for a missing association when both parents exist", async () => {
    const database = makeDatabase("association-get-missing-association-test");
    await seedBranchAndItem(database);
    await expect(
      getStoreItemAssociation("Branch-A", "Item-A", database),
    ).resolves.toBeUndefined();
  });

  it("requires existing branch and item parents for association get", async () => {
    const database = makeDatabase("association-get-missing-parent-test");

    await expect(
      getStoreItemAssociation("missing", "Item-A", database),
    ).rejects.toMatchObject({ code: "STORE_BRANCH_NOT_FOUND" });

    await database.stores.add({
      id: "store-1",
      name: "Fresh Market",
      normalizedName: "fresh market",
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeBranches.add({
      id: "Branch-A",
      storeId: "store-1",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await expect(
      getStoreItemAssociation("Branch-A", "missing", database),
    ).rejects.toMatchObject({ code: "GROCERY_ITEM_NOT_FOUND" });
  });

  it("rejects missing grocery items referenced by association lists", async () => {
    const database = makeDatabase("association-list-missing-item-test");
    await database.stores.add({
      id: "store-1",
      name: "Fresh Market",
      normalizedName: "fresh market",
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeBranches.add({
      id: "Branch-A",
      storeId: "store-1",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });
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
      listStoreItemAssociations("Branch-A", database),
    ).rejects.toMatchObject({ code: "GROCERY_ITEM_NOT_FOUND" });
  });

  it("uses complete GroceryItem validation when listing associations", async () => {
    const database = makeDatabase("association-list-malformed-item-test");
    await seedBranchAndItem(database);
    await database.groceryItems.put({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: "not-approved",
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      listStoreItemAssociations("Branch-A", database),
    ).rejects.toBeInstanceOf(GroceryCatalogRetrievalError);
    await expect(
      listStoreItemAssociations("Branch-A", database),
    ).rejects.toMatchObject({ code: "INVALID_GROCERY_ITEM" });
  });

  it("uses complete GroceryItem validation when getting associations", async () => {
    const database = makeDatabase("association-get-malformed-item-test");
    await seedBranchAndItem(database);
    await database.groceryItems.put({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: 1.25,
      defaultUnit: " carton ",
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      getStoreItemAssociation("Branch-A", "Item-A", database),
    ).rejects.toBeInstanceOf(GroceryCatalogRetrievalError);
    await expect(
      getStoreItemAssociation("Branch-A", "Item-A", database),
    ).rejects.toMatchObject({ code: "INVALID_GROCERY_ITEM" });
  });

  it("rejects malformed StoreBranch parents for association retrieval", async () => {
    const database = makeDatabase("association-malformed-parent-test");
    await database.stores.add({
      id: "store-1",
      name: "Fresh Market",
      normalizedName: "fresh market",
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeBranches.add({
      id: "Branch-A",
      storeId: "store-1",
      name: "  Downtown  ",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      listStoreItemAssociations("Branch-A", database),
    ).rejects.toMatchObject({ code: "INVALID_STORE_BRANCH" });
    await expect(
      getStoreItemAssociation("Branch-A", "Item-A", database),
    ).rejects.toMatchObject({ code: "INVALID_STORE_BRANCH" });
  });

  it("rejects a StoreBranch whose owning Store is missing", async () => {
    const database = makeDatabase("association-missing-store-parent-test");
    await database.storeBranches.add({
      id: "Branch-A",
      storeId: "missing-store",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      listStoreItemAssociations("Branch-A", database),
    ).rejects.toMatchObject({ code: "STORE_NOT_FOUND" });
  });

  it("rejects malformed persisted association locations", async () => {
    const database = makeDatabase("association-malformed-location-test");
    await seedBranchAndItem(database);
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Aisle", aisleNumber: 0 },
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      getStoreItemAssociation("Branch-A", "Item-A", database),
    ).rejects.toMatchObject({
      code: "INVALID_STORE_ITEM_ASSOCIATION_LOCATION",
    });
  });

  it("rejects malformed persisted regular designations", async () => {
    const database = makeDatabase("association-malformed-regular-test");
    await seedBranchAndItem(database);
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: "yes" as unknown as boolean,
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      getStoreItemAssociation("Branch-A", "Item-A", database),
    ).rejects.toMatchObject({
      code: "INVALID_STORE_ITEM_ASSOCIATION_REGULAR",
    });
  });

  it("rejects malformed persisted association relationships", async () => {
    const database = makeDatabase("association-malformed-record-test");
    await seedBranchAndItem(database);
    await database.storeItemAssociations.add({
      id: "",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: -1,
      updatedAt: 1,
    });

    await expect(
      getStoreItemAssociation("Branch-A", "Item-A", database),
    ).rejects.toMatchObject({
      code: "INVALID_STORE_ITEM_ASSOCIATION",
    });
  });

  it("performs no writes while listing or getting associations", async () => {
    const database = makeDatabase("association-retrieval-no-write-test");
    await seedBranchAndItem(database);
    await createStoreItemAssociation(
      { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
      database,
    );
    const addSpy = vi.spyOn(database.storeItemAssociations, "add");
    const putSpy = vi.spyOn(database.storeItemAssociations, "put");
    const deleteSpy = vi.spyOn(database.storeItemAssociations, "delete");

    await listStoreItemAssociations("Branch-A", database);
    await getStoreItemAssociation("Branch-A", "Item-A", database);

    expect(addSpy).not.toHaveBeenCalled();
    expect(putSpy).not.toHaveBeenCalled();
    expect(deleteSpy).not.toHaveBeenCalled();
  });

  it("rejects omitted, invalid, and non-boolean update inputs", async () => {
    const database = makeDatabase("association-update-validation-test");
    await seedBranchAndItem(database);

    await expect(
      updateStoreItemAssociation(
        { associationId: "   " },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_STORE_ITEM_ASSOCIATION_ID" });
    await expect(
      updateStoreItemAssociation(
        { associationId: "Association-A", location: undefined, isRegular: undefined },
        database,
      ),
    ).rejects.toMatchObject({ code: "NO_STORE_ITEM_ASSOCIATION_UPDATE_FIELDS" });
    await expect(
      updateStoreItemAssociation(
        {
          associationId: "Association-A",
          location: { type: "Aisle", aisleNumber: 0 },
        },
        database,
      ),
    ).rejects.toMatchObject({
      code: "INVALID_STORE_ITEM_ASSOCIATION_LOCATION",
    });
    await expect(
      updateStoreItemAssociation(
        {
          associationId: "Association-A",
          isRegular: "yes" as unknown as boolean,
        },
        database,
      ),
    ).rejects.toMatchObject({
      code: "INVALID_STORE_ITEM_ASSOCIATION_REGULAR",
    });
  });

  it("updates location independently and preserves identity and creation time", async () => {
    const database = makeDatabase("association-update-location-test");
    await seedBranchAndItem(database);
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 25,
      updatedAt: 30,
    });
    vi.spyOn(Date, "now").mockReturnValue(300);

    const result = await updateStoreItemAssociation(
      {
        associationId: "  Association-A ",
        location: { type: "Department", departmentId: "dairy" },
      },
      database,
    );

    expect(result.changed).toBe(true);
    expect(result.storeItemAssociation).toEqual({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Department", departmentId: "dairy" },
      isRegular: false,
      createdAt: 25,
      updatedAt: 300,
    });
    await expect(database.storeBranches.get("Branch-A")).resolves.toMatchObject({
      lastUsedAisleNumber: null,
      updatedAt: 1,
    });
  });

  it("updates isRegular independently without changing branch or location", async () => {
    const database = makeDatabase("association-update-regular-test");
    await seedBranchAndItem(database);
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Aisle", aisleNumber: 4 },
      isRegular: false,
      createdAt: 20,
      updatedAt: 30,
    });
    vi.spyOn(Date, "now").mockReturnValue(400);

    const result = await updateStoreItemAssociation(
      { associationId: "Association-A", isRegular: true },
      database,
    );

    expect(result).toEqual({
      storeItemAssociation: {
        id: "Association-A",
        storeBranchId: "Branch-A",
        groceryItemId: "Item-A",
        location: { type: "Aisle", aisleNumber: 4 },
        isRegular: true,
        createdAt: 20,
        updatedAt: 400,
      },
      changed: true,
    });
    await expect(database.storeBranches.get("Branch-A")).resolves.toMatchObject({
      lastUsedAisleNumber: null,
      updatedAt: 1,
    });
  });

  it("updates location and regular designation together", async () => {
    const database = makeDatabase("association-update-combined-test");
    await seedBranchAndItem(database);
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 10,
      updatedAt: 20,
    });
    vi.spyOn(Date, "now").mockReturnValue(500);

    const result = await updateStoreItemAssociation(
      {
        associationId: "Association-A",
        location: { type: "Aisle", aisleNumber: 6 },
        isRegular: true,
      },
      database,
    );

    expect(result).toEqual({
      storeItemAssociation: {
        id: "Association-A",
        storeBranchId: "Branch-A",
        groceryItemId: "Item-A",
        location: { type: "Aisle", aisleNumber: 6 },
        isRegular: true,
        createdAt: 10,
        updatedAt: 500,
      },
      changed: true,
    });
    await expect(database.storeBranches.get("Branch-A")).resolves.toMatchObject({
      lastUsedAisleNumber: 6,
      updatedAt: 500,
    });
  });

  it.each([
    ["Aisle", { type: "Aisle", aisleNumber: 7 }],
    ["Department", { type: "Department", departmentId: "produce" }],
    ["Unassigned", { type: "Unassigned" }],
  ])("accepts valid %s locations", async (_name, location) => {
    const database = makeDatabase(`association-update-${String(_name)}-test`);
    await seedBranchAndItem(database);
    const existingLocation =
      _name === "Aisle"
        ? { type: "Department", departmentId: "dairy" } as const
        : _name === "Department"
          ? { type: "Aisle", aisleNumber: 3 } as const
          : { type: "Aisle", aisleNumber: 3 } as const;
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: existingLocation,
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      updateStoreItemAssociation(
        {
          associationId: "Association-A",
          location: location as never,
        },
        database,
      ),
    ).resolves.toMatchObject({
      changed: true,
      storeItemAssociation: { location },
    });
  });

  it("returns no-op unchanged for an equal aisle despite a differing branch preference", async () => {
    const database = makeDatabase("association-update-equal-aisle-no-op-test");
    await seedBranchAndItem(database);
    await database.storeBranches.put({
      id: "Branch-A",
      storeId: "store-1",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: 9,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Aisle", aisleNumber: 4 },
      isRegular: false,
      createdAt: 25,
      updatedAt: 30,
    });
    vi.spyOn(Date, "now").mockReturnValue(600);
    const putAssociation = vi.spyOn(database.storeItemAssociations, "put");
    const putBranch = vi.spyOn(database.storeBranches, "put");

    const result = await updateStoreItemAssociation(
      {
        associationId: "Association-A",
        location: { type: "Aisle", aisleNumber: 4 },
        isRegular: false,
      },
      database,
    );

    expect(result).toEqual({
      storeItemAssociation: {
        id: "Association-A",
        storeBranchId: "Branch-A",
        groceryItemId: "Item-A",
        location: { type: "Aisle", aisleNumber: 4 },
        isRegular: false,
        createdAt: 25,
        updatedAt: 30,
      },
      changed: false,
    });
    expect(putAssociation).not.toHaveBeenCalled();
    expect(putBranch).not.toHaveBeenCalled();
  });

  it("writes an association only when equal aisle is combined with a regular change", async () => {
    const database = makeDatabase("association-update-equal-aisle-regular-test");
    await seedBranchAndItem(database);
    await database.storeBranches.put({
      id: "Branch-A",
      storeId: "store-1",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: 9,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Aisle", aisleNumber: 4 },
      isRegular: false,
      createdAt: 25,
      updatedAt: 30,
    });
    vi.spyOn(Date, "now").mockReturnValue(700);
    const putBranch = vi.spyOn(database.storeBranches, "put");

    const result = await updateStoreItemAssociation(
      {
        associationId: "Association-A",
        location: { type: "Aisle", aisleNumber: 4 },
        isRegular: true,
      },
      database,
    );

    expect(result.changed).toBe(true);
    expect(result.storeItemAssociation.updatedAt).toBe(700);
    expect(result.storeItemAssociation.isRegular).toBe(true);
    expect(putBranch).not.toHaveBeenCalled();
  });

  it("updates the branch preference only for a genuinely changed aisle assignment", async () => {
    const database = makeDatabase("association-update-changed-aisle-test");
    await seedBranchAndItem(database);
    await database.storeBranches.put({
      id: "Branch-A",
      storeId: "store-1",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: 2,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Aisle", aisleNumber: 4 },
      isRegular: false,
      createdAt: 25,
      updatedAt: 30,
    });
    vi.spyOn(Date, "now").mockReturnValue(800);

    const result = await updateStoreItemAssociation(
      {
        associationId: "Association-A",
        location: { type: "Aisle", aisleNumber: 7 },
      },
      database,
    );

    expect(result.changed).toBe(true);
    await expect(database.storeBranches.get("Branch-A")).resolves.toMatchObject({
      lastUsedAisleNumber: 7,
      updatedAt: 800,
    });
    await expect(database.storeItemAssociations.get("Association-A"))
      .resolves.toMatchObject({
        location: { type: "Aisle", aisleNumber: 7 },
        updatedAt: 800,
      });
  });

  it("does not update the branch preference when it already matches a changed aisle", async () => {
    const database = makeDatabase("association-update-matching-aisle-test");
    await seedBranchAndItem(database);
    await database.storeBranches.put({
      id: "Branch-A",
      storeId: "store-1",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: 7,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Aisle", aisleNumber: 4 },
      isRegular: false,
      createdAt: 25,
      updatedAt: 30,
    });
    vi.spyOn(Date, "now").mockReturnValue(900);
    const putBranch = vi.spyOn(database.storeBranches, "put");

    const result = await updateStoreItemAssociation(
      {
        associationId: "Association-A",
        location: { type: "Aisle", aisleNumber: 7 },
      },
      database,
    );

    expect(result.changed).toBe(true);
    expect(putBranch).not.toHaveBeenCalled();
    await expect(database.storeBranches.get("Branch-A")).resolves.toMatchObject({
      updatedAt: 1,
    });
  });

  it("rejects missing associations and malformed persisted parents", async () => {
    const database = makeDatabase("association-update-missing-test");
    await seedBranchAndItem(database);

    await expect(
      updateStoreItemAssociation(
        { associationId: "Missing-Association", isRegular: true },
        database,
      ),
    ).rejects.toMatchObject({ code: "STORE_ITEM_ASSOCIATION_NOT_FOUND" });

    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeBranches.put({
      id: "Branch-A",
      storeId: "store-1",
      name: "  Downtown ",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      updateStoreItemAssociation(
        { associationId: "Association-A", isRegular: true },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_STORE_BRANCH" });
  });

  it("preserves grocery items, entries, route history, and unrelated associations", async () => {
    const database = makeDatabase("association-update-preservation-test");
    await seedBranchAndItem(database);
    await database.groceryItems.put({
      id: "Item-B",
      name: "Bread",
      normalizedName: "bread",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.bulkAdd([
      {
        id: "Association-A",
        storeBranchId: "Branch-A",
        groceryItemId: "Item-A",
        location: { type: "Unassigned" },
        isRegular: false,
        createdAt: 1,
        updatedAt: 1,
      },
      {
        id: "Association-B",
        storeBranchId: "Branch-A",
        groceryItemId: "Item-B",
        location: { type: "Department", departmentId: "bakery" },
        isRegular: true,
        createdAt: 2,
        updatedAt: 2,
      },
    ]);
    await database.shoppingLists.add({
      id: "List-A",
      storeBranchId: "Branch-A",
      nextAddSequence: 2,
      nextPurchaseSequence: 3,
      routeVisits: [{
        location: { type: "Department", departmentId: "dairy" },
        firstPurchaseSequence: 1,
      }],
      createdAt: 1,
      updatedAt: 1,
    });
    await database.shoppingListEntries.add({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: 1,
      unit: " carton ",
      addSequence: 1,
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
      createdAt: 1,
      updatedAt: 1,
    });
    vi.spyOn(Date, "now").mockReturnValue(1000);

    await updateStoreItemAssociation(
      { associationId: "Association-A", isRegular: true },
      database,
    );

    await expect(database.groceryItems.get("Item-A")).resolves.toMatchObject({
      name: "Milk",
      updatedAt: 1,
    });
    await expect(database.shoppingListEntries.get("Entry-A")).resolves.toMatchObject({
      quantity: 1,
      unit: " carton ",
      isPurchased: false,
      updatedAt: 1,
    });
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextPurchaseSequence: 3,
      routeVisits: [{
        location: { type: "Department", departmentId: "dairy" },
        firstPurchaseSequence: 1,
      }],
      updatedAt: 1,
    });
    await expect(database.storeItemAssociations.get("Association-B"))
      .resolves.toMatchObject({
        location: { type: "Department", departmentId: "bakery" },
        isRegular: true,
        updatedAt: 2,
      });
  });

  it("rolls back an association write failure and remains usable", async () => {
    const database = makeDatabase("association-update-association-rollback-test");
    await seedBranchAndItem(database);
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 25,
      updatedAt: 30,
    });
    vi.spyOn(Date, "now").mockReturnValue(1050);
    const injected = new Error("injected association put failure");
    vi.spyOn(database.storeItemAssociations, "put")
      .mockRejectedValueOnce(injected);

    await expect(
      updateStoreItemAssociation(
        { associationId: "Association-A", isRegular: true },
        database,
      ),
    ).rejects.toBe(injected);

    await expect(database.storeItemAssociations.get("Association-A"))
      .resolves.toMatchObject({
        location: { type: "Unassigned" },
        isRegular: false,
        updatedAt: 30,
      });
    await expect(
      updateStoreItemAssociation(
        { associationId: "Association-A", isRegular: true },
        database,
      ),
    ).resolves.toMatchObject({
      changed: true,
      storeItemAssociation: { isRegular: true, updatedAt: 1050 },
    });
  });

  it("rolls back association and branch writes on branch write failure", async () => {
    const database = makeDatabase("association-update-branch-rollback-test");
    await seedBranchAndItem(database);
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 25,
      updatedAt: 30,
    });
    vi.spyOn(Date, "now").mockReturnValue(1100);
    const injected = new Error("injected branch put failure");
    vi.spyOn(database.storeBranches, "put").mockRejectedValueOnce(injected);

    await expect(
      updateStoreItemAssociation(
        {
          associationId: "Association-A",
          location: { type: "Aisle", aisleNumber: 8 },
          isRegular: true,
        },
        database,
      ),
    ).rejects.toBe(injected);

    await expect(database.storeItemAssociations.get("Association-A"))
      .resolves.toMatchObject({
        location: { type: "Unassigned" },
        isRegular: false,
        updatedAt: 30,
      });
    await expect(database.storeBranches.get("Branch-A")).resolves.toMatchObject({
      lastUsedAisleNumber: null,
      updatedAt: 1,
    });
  });
});

