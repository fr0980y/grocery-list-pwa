/**
 * Focused integration tests for store and branch persistence operations.
 *
 * Tests use isolated Dexie database instances and fake IndexedDB to verify
 * public Store and branch values, normalized-name uniqueness, transactions,
 * renames, rollback behavior, and typed errors.
 */
import "fake-indexeddb/auto";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createBranch,
  createStore,
  getStore,
  listStores,
  BranchOperationError,
  StoreOperationError,
  updateStore,
} from "./operations";
import {
  GroceryListDatabase,
  GroceryListDatabaseInitializationError,
} from "../../shared/persistence";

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
