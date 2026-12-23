/** Focused integration tests for store branch operations. */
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

import {
  createStore,
  createBranch,
  listStoreBranches,
  BranchOperationError,
} from "./index";

describe("branch operations", () => {
  it("lists multiple branches for the requested store in deterministic case-insensitive name order", async () => {
    const database = makeDatabase("branch-list-sort-test");
    const firstStore = await createStore({ name: "First Market" }, database);
    const secondStore = await createStore({ name: "Second Market" }, database);
    await createBranch({ storeId: firstStore.id, name: "zebra" }, database);
    await createBranch({ storeId: firstStore.id, name: "Alpha" }, database);
    await createBranch({ storeId: firstStore.id, name: "beta" }, database);
    await createBranch({ storeId: secondStore.id, name: "aardvark" }, database);

    const branches = await listStoreBranches(firstStore.id, database);

    expect(branches.map((branch) => branch.name)).toEqual([
      "Alpha",
      "beta",
      "zebra",
    ]);
    expect(branches.every((branch) => branch.storeId === firstStore.id)).toBe(
      true,
    );
    expect(branches.every((branch) => !("normalizedName" in branch))).toBe(
      true,
    );
  });

  it("filters branches to the requested store and handles an existing store with no branches", async () => {
    const database = makeDatabase("branch-list-filter-test");
    const firstStore = await createStore({ name: "First Market" }, database);
    const secondStore = await createStore({ name: "Second Market" }, database);
    await createBranch({ storeId: firstStore.id, name: "Downtown" }, database);

    await expect(
      listStoreBranches(secondStore.id, database),
    ).resolves.toEqual([]);
  });

  it("throws STORE_NOT_FOUND for a missing store", async () => {
    const database = makeDatabase("branch-list-missing-store-test");

    await expect(
      listStoreBranches("missing-store", database),
    ).rejects.toMatchObject({ code: "STORE_NOT_FOUND" });
  });

  it("rejects invalid store IDs", async () => {
    const database = makeDatabase("branch-list-invalid-store-test");

    await expect(
      listStoreBranches("   ", database),
    ).rejects.toMatchObject({ code: "INVALID_STORE_ID" });
  });

  it("rejects malformed persisted branches", async () => {
    const database = makeDatabase("branch-list-malformed-test");
    const store = await createStore({ name: "Fresh Market" }, database);
    await database.storeBranches.add({
      id: "Branch-Malformed",
      storeId: store.id,
      name: "Downtown",
      normalizedName: "wrong-normalized-name",
      lastUsedAisleNumber: 0,
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      listStoreBranches(store.id, database),
    ).rejects.toMatchObject({
      code: "INVALID_STORE_BRANCH",
    });
  });

  it("rejects persisted branches with untrimmed names", async () => {
    const database = makeDatabase("branch-list-untrimmed-name-test");
    const store = await createStore({ name: "Fresh Market" }, database);
    await database.storeBranches.add({
      id: "Branch-Untrimmed",
      storeId: store.id,
      name: "  Downtown  ",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      listStoreBranches(store.id, database),
    ).rejects.toMatchObject({
      code: "INVALID_STORE_BRANCH",
    });
  });

  it("performs no writes while listing branches", async () => {
    const database = makeDatabase("branch-list-no-write-test");
    const store = await createStore({ name: "Fresh Market" }, database);
    await createBranch({ storeId: store.id, name: "Downtown" }, database);
    const addSpy = vi.spyOn(database.storeBranches, "add");
    const putSpy = vi.spyOn(database.storeBranches, "put");
    const deleteSpy = vi.spyOn(database.storeBranches, "delete");

    await listStoreBranches(store.id, database);

    expect(addSpy).not.toHaveBeenCalled();
    expect(putSpy).not.toHaveBeenCalled();
    expect(deleteSpy).not.toHaveBeenCalled();
  });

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
      routeVisits: [],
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

});
