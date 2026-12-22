/**
 * Focused integration tests for store, branch, and association operations.
 *
 * Tests use isolated Dexie database instances and fake IndexedDB to verify
 * public values, normalized-name uniqueness, transaction behavior, rollback,
 * association defaults, and typed errors.
 */
import "fake-indexeddb/auto";
import Dexie from "dexie";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createBranch,
  createStore,
  createStoreItemAssociation,
  createShoppingListEntry,
  getStore,
  listStores,
  BranchOperationError,
  AssociationOperationError,
  ShoppingListEntryOperationError,
  StoreOperationError,
  updateStore,
} from "./operations";
import {
  GroceryListDatabase,
  GroceryListDatabaseInitializationError,
  type GroceryItemRecord,
} from "../../shared/persistence";
import type { StoreItemAssociation } from "../../shared/domain";

const databases: GroceryListDatabase[] = [];

/**
 * Creates and registers an isolated database for test cleanup.
 *
 * @param name Unique fake-IndexedDB database name.
 * @returns An unopened GroceryListDatabase instance.
 */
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

describe("store operations", () => {
  it("creates a branch and empty shopping list atomically", async () => {
    const database = makeDatabase("branch-create-test");
    const store = await createStore({ name: "Fresh Market" }, database);

    const created = await createBranch(
      { storeId: store.id, name: "  Downtown  " },
      database,
    );

    expect(created.branch).toMatchObject({
      storeId: store.id,
      name: "Downtown",
      lastUsedAisleNumber: null,
      createdAt: expect.any(Number),
      updatedAt: expect.any(Number),
    });
    expect(created.branch).not.toHaveProperty("normalizedName");
    expect(created.shoppingList).toEqual({
      id: expect.any(String),
      storeBranchId: created.branch.id,
      nextAddSequence: 1,
      nextPurchaseSequence: 1,
      createdAt: created.branch.createdAt,
      updatedAt: created.branch.updatedAt,
    });

    await expect(
      database.storeBranches.get(created.branch.id),
    ).resolves.toMatchObject({
      normalizedName: "downtown",
      storeId: store.id,
    });
    await expect(
      database.shoppingLists.get(created.shoppingList.id),
    ).resolves.toMatchObject({
      storeBranchId: created.branch.id,
      nextAddSequence: 1,
      nextPurchaseSequence: 1,
    });
  });

  it("rejects invalid branch input and missing stores", async () => {
    const database = makeDatabase("branch-invalid-test");

    await expect(
      createBranch({ storeId: "", name: "Downtown" }, database),
    ).rejects.toMatchObject({ code: "INVALID_STORE_ID" });
    await expect(
      createBranch({ storeId: "missing-store", name: "   " }, database),
    ).rejects.toMatchObject({ code: "INVALID_BRANCH_NAME" });
    await expect(
      createBranch({ storeId: "missing-store", name: "Downtown" }, database),
    ).rejects.toMatchObject({ code: "STORE_NOT_FOUND" });
  });

  it("rejects duplicate branch names within a store", async () => {
    const database = makeDatabase("branch-duplicate-test");
    const store = await createStore({ name: "Fresh Market" }, database);
    await createBranch(
      { storeId: store.id, name: "  Downtown  " },
      database,
    );

    await expect(
      createBranch(
        { storeId: store.id, name: " downtown " },
        database,
      ),
    ).rejects.toBeInstanceOf(BranchOperationError);
    await expect(
      createBranch(
        { storeId: store.id, name: "Downtown" },
        database,
      ),
    ).rejects.toMatchObject({ code: "BRANCH_NAME_CONFLICT" });

    await expect(database.storeBranches.count()).resolves.toBe(1);
    await expect(database.shoppingLists.count()).resolves.toBe(1);
  });

  it("allows the same branch name in different stores", async () => {
    const database = makeDatabase("branch-store-scope-test");
    const firstStore = await createStore({ name: "First Market" }, database);
    const secondStore = await createStore({ name: "Second Market" }, database);

    await expect(
      createBranch({ storeId: firstStore.id, name: "Downtown" }, database),
    ).resolves.toBeDefined();
    await expect(
      createBranch({ storeId: secondStore.id, name: "Downtown" }, database),
    ).resolves.toBeDefined();

    await expect(database.storeBranches.count()).resolves.toBe(2);
  });

  it("rolls back the branch when shopping-list insertion fails", async () => {
    const database = makeDatabase("branch-rollback-test");
    const store = await createStore({ name: "Fresh Market" }, database);
    const listWriteSpy = vi
      .spyOn(database.shoppingLists, "add")
      .mockRejectedValueOnce(new Error("injected shopping-list write failure"));

    await expect(
      createBranch(
        { storeId: store.id, name: "Downtown" },
        database,
      ),
    ).rejects.toThrow("injected shopping-list write failure");

    listWriteSpy.mockRestore();
    await expect(database.storeBranches.count()).resolves.toBe(0);
    await expect(database.shoppingLists.count()).resolves.toBe(0);

    const recovered = await createBranch(
      { storeId: store.id, name: "Downtown" },
      database,
    );
    await expect(database.storeBranches.count()).resolves.toBe(1);
    await expect(database.shoppingLists.count()).resolves.toBe(1);
    await expect(
      database.shoppingLists.get(recovered.shoppingList.id),
    ).resolves.toMatchObject({
      nextAddSequence: 1,
      nextPurchaseSequence: 1,
    });
  });

  it("does not translate unrelated constraint failures into name conflicts", async () => {
    const database = makeDatabase("branch-unrelated-constraint-test");
    const store = await createStore({ name: "Fresh Market" }, database);
    const constraintError = Object.assign(
      new Error("injected unrelated constraint"),
      { name: "ConstraintError" },
    );
    const listWriteSpy = vi
      .spyOn(database.shoppingLists, "add")
      .mockRejectedValueOnce(constraintError);

    await expect(
      createBranch(
        { storeId: store.id, name: "Downtown" },
        database,
      ),
    ).rejects.toMatchObject({ name: "ConstraintError" });

    listWriteSpy.mockRestore();
    await expect(database.storeBranches.count()).resolves.toBe(0);
    await expect(database.shoppingLists.count()).resolves.toBe(0);
  });

  it("creates and retrieves a trimmed store without exposing normalizedName", async () => {
    const database = makeDatabase("store-create-test");

    const created = await createStore({ name: "  Fresh Market  " }, database);

    expect(created).toMatchObject({
      name: "Fresh Market",
      createdAt: expect.any(Number),
      updatedAt: expect.any(Number),
    });
    expect(created).not.toHaveProperty("normalizedName");
    await expect(getStore(created.id, database)).resolves.toEqual(created);
  });

  it("rejects invalid names and IDs", async () => {
    const database = makeDatabase("store-invalid-test");

    await expect(createStore({ name: "   " }, database)).rejects.toMatchObject({
      code: "INVALID_STORE_NAME",
    });
    await expect(getStore("   ", database)).rejects.toMatchObject({
      code: "INVALID_STORE_ID",
    });
    await expect(
      updateStore("store-1", { name: "" }, database),
    ).rejects.toMatchObject({ code: "INVALID_STORE_NAME" });
    await expect(
      updateStore("   ", { name: "Name" }, database),
    ).rejects.toMatchObject({ code: "INVALID_STORE_ID" });
  });

  it("lists stores alphabetically as public Store values", async () => {
    const database = makeDatabase("store-list-test");
    await createStore({ name: "Zebra" }, database);
    await createStore({ name: "alpha" }, database);

    const stores = await listStores(database);

    expect(stores.map((store) => store.name)).toEqual(["alpha", "Zebra"]);
    expect(stores.every((store) => !("normalizedName" in store))).toBe(true);
  });

  it("rejects duplicate store names at create", async () => {
    const database = makeDatabase("store-create-conflict-test");
    await createStore({ name: "Fresh Market" }, database);

    await expect(
      createStore({ name: "  fresh market " }, database),
    ).rejects.toBeInstanceOf(StoreOperationError);
    await expect(
      createStore({ name: "fresh market" }, database),
    ).rejects.toMatchObject({ code: "STORE_NAME_CONFLICT" });
  });

  it("returns undefined for an unknown store id", async () => {
    const database = makeDatabase("store-missing-get-test");
    await expect(getStore("missing", database)).resolves.toBeUndefined();
  });

  it("updates a store while preserving id and createdAt", async () => {
    const database = makeDatabase("store-update-test");
    // 100 seeds create timestamps; 200 is the subsequent rename timestamp.
    vi.spyOn(Date, "now").mockReturnValueOnce(100).mockReturnValue(200);
    const created = await createStore({ name: "Fresh" }, database);

    const updated = await updateStore(
      created.id,
      { name: "  New Name  " },
      database,
    );

    expect(updated).toEqual({
      id: created.id,
      name: "New Name",
      createdAt: created.createdAt,
      updatedAt: 200,
    });
  });

  it("does no table write for a trimmed no-op name update", async () => {
    const database = makeDatabase("store-noop-test");
    const created = await createStore({ name: "Fresh Market" }, database);
    const putSpy = vi.spyOn(database.stores, "put");

    const result = await updateStore(
      created.id,
      { name: "  Fresh Market  " },
      database,
    );

    expect(result).toEqual(created);
    expect(putSpy).not.toHaveBeenCalled();
  });

  it("persists a capitalization-only rename", async () => {
    const database = makeDatabase("store-capitalization-update-test");
    // Mock distinct create and rename timestamps to verify the write occurs.
    vi.spyOn(Date, "now").mockReturnValueOnce(100).mockReturnValue(200);
    const created = await createStore({ name: "Fresh Market" }, database);

    const updated = await updateStore(
      created.id,
      { name: "fresh market" },
      database,
    );

    expect(updated).toEqual({
      id: created.id,
      name: "fresh market",
      createdAt: created.createdAt,
      updatedAt: 200,
    });
    await expect(database.stores.get(created.id)).resolves.toMatchObject({
      id: created.id,
      name: "fresh market",
      normalizedName: "fresh market",
      createdAt: created.createdAt,
      updatedAt: 200,
    });
  });

  it("rejects duplicate updates without changing the record", async () => {
    const database = makeDatabase("store-update-conflict-test");
    const first = await createStore({ name: "First" }, database);
    await createStore({ name: "Second" }, database);

    await expect(
      updateStore(first.id, { name: " second " }, database),
    ).rejects.toMatchObject({ code: "STORE_NAME_CONFLICT" });

    await expect(getStore(first.id, database)).resolves.toEqual(first);
  });

  it("throws STORE_NOT_FOUND when updating a missing store", async () => {
    const database = makeDatabase("store-update-missing-test");
    await expect(
      updateStore("missing", { name: "Name" }, database),
    ).rejects.toMatchObject({ code: "STORE_NOT_FOUND" });
  });

  it("passes database initialization failures through", async () => {
    vi.stubGlobal("indexedDB", undefined);

    await expect(
      createStore({ name: "Name" }, new GroceryListDatabase("init-pass-test")),
    ).rejects.toBeInstanceOf(GroceryListDatabaseInitializationError);
  });

});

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
      createdAt: 1,
      updatedAt: 1,
    });
  };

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
