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
  updateBranch,
  BranchOperationError,
} from "./index";
import type { UpdateBranchInput } from "./index";
import * as branchOperations from "./index";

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

  it("renames a branch and trims and normalizes the persisted name", async () => {
    const database = makeDatabase("branch-update-success-test");
    const store = await createStore({ name: "Fresh Market" }, database);
    const created = await createBranch(
      { storeId: store.id, name: "Downtown" },
      database,
    );
    vi.spyOn(Date, "now").mockReturnValue(200);

    const updated = await updateBranch(
      created.branch.id,
      { name: "  Uptown  " },
      database,
    );

    expect(updated).toEqual({
      id: created.branch.id,
      storeId: store.id,
      name: "Uptown",
      lastUsedAisleNumber: null,
      createdAt: created.branch.createdAt,
      updatedAt: 200,
    });
    expect(updated).not.toHaveProperty("normalizedName");
    await expect(database.storeBranches.get(created.branch.id)).resolves.toMatchObject({
      id: created.branch.id,
      storeId: store.id,
      name: "Uptown",
      normalizedName: "uptown",
      lastUsedAisleNumber: null,
      createdAt: created.branch.createdAt,
      updatedAt: 200,
    });
  });

  it("rejects a same-Store normalized-name conflict", async () => {
    const database = makeDatabase("branch-update-same-store-conflict-test");
    const store = await createStore({ name: "Fresh Market" }, database);
    await createBranch({ storeId: store.id, name: "Downtown" }, database);
    const target = await createBranch(
      { storeId: store.id, name: "Uptown" },
      database,
    );

    await expect(
      updateBranch(target.branch.id, { name: "  downtown  " }, database),
    ).rejects.toMatchObject({ code: "BRANCH_NAME_CONFLICT" });

    await expect(database.storeBranches.get(target.branch.id)).resolves.toMatchObject({
      name: "Uptown",
      normalizedName: "uptown",
    });
  });

  it("allows an existing normalized name in a different Store", async () => {
    const database = makeDatabase("branch-update-cross-store-test");
    const firstStore = await createStore({ name: "First Market" }, database);
    const secondStore = await createStore({ name: "Second Market" }, database);
    const target = await createBranch(
      { storeId: firstStore.id, name: "Uptown" },
      database,
    );
    await createBranch({ storeId: secondStore.id, name: "Downtown" }, database);

    await expect(
      updateBranch(target.branch.id, { name: " downtown " }, database),
    ).resolves.toMatchObject({ name: "downtown" });
  });

  it("excludes the current branch from the uniqueness check and persists capitalization-only changes", async () => {
    const database = makeDatabase("branch-update-capitalization-test");
    const store = await createStore({ name: "Fresh Market" }, database);
    const created = await createBranch(
      { storeId: store.id, name: "Downtown" },
      database,
    );
    vi.spyOn(Date, "now").mockReturnValue(200);
    const whereSpy = vi.spyOn(database.storeBranches, "where");

    const updated = await updateBranch(
      created.branch.id,
      { name: "downtown" },
      database,
    );

    expect(updated).toEqual({
      id: created.branch.id,
      storeId: store.id,
      name: "downtown",
      lastUsedAisleNumber: null,
      createdAt: created.branch.createdAt,
      updatedAt: 200,
    });
    expect(whereSpy).not.toHaveBeenCalled();
  });

  it("does not conflict when the compound lookup returns the current branch", async () => {
    const database = makeDatabase("branch-update-current-branch-exclusion-test");
    const store = await createStore({ name: "Fresh Market" }, database);
    const created = await createBranch(
      { storeId: store.id, name: "Downtown" },
      database,
    );
    const currentRecord = await database.storeBranches.get(created.branch.id);
    vi.spyOn(database.storeBranches, "where").mockImplementation(() => {
      return {
        equals: () => ({
          first: async () => currentRecord,
        }),
      } as never;
    });

    await expect(
      updateBranch(created.branch.id, { name: "Uptown" }, database),
    ).resolves.toMatchObject({ name: "Uptown" });
  });

  it("performs an exact trimmed-name no-op without a write or timestamp change", async () => {
    const database = makeDatabase("branch-update-noop-test");
    const store = await createStore({ name: "Fresh Market" }, database);
    const created = await createBranch(
      { storeId: store.id, name: "Downtown" },
      database,
    );
    const putSpy = vi.spyOn(database.storeBranches, "put");

    const result = await updateBranch(
      created.branch.id,
      { name: "  Downtown  " },
      database,
    );

    expect(result).toEqual(created.branch);
    expect(result.updatedAt).toBe(created.branch.updatedAt);
    expect(putSpy).not.toHaveBeenCalled();
  });

  it("rejects invalid branch IDs and names, and looks up padded IDs unchanged", async () => {
    const database = makeDatabase("branch-update-invalid-test");

    await expect(updateBranch("   ", { name: "Downtown" }, database)).rejects.toMatchObject({
      code: "INVALID_STORE_BRANCH_ID",
    });
    await expect(updateBranch("Branch-A", { name: "   " }, database)).rejects.toMatchObject({
      code: "INVALID_BRANCH_NAME",
    });
    await expect(updateBranch("  Branch-A  ", { name: "Downtown" }, database)).rejects.toMatchObject({
      code: "STORE_BRANCH_NOT_FOUND",
    });
  });

  it("rejects missing and malformed persisted branches", async () => {
    const database = makeDatabase("branch-update-missing-malformed-test");
    const store = await createStore({ name: "Fresh Market" }, database);

    await expect(updateBranch("missing", { name: "Downtown" }, database)).rejects.toMatchObject({
      code: "STORE_BRANCH_NOT_FOUND",
    });

    await database.storeBranches.add({
      id: "Branch-Malformed",
      storeId: store.id,
      name: "Downtown",
      normalizedName: "wrong-name",
      lastUsedAisleNumber: null,
      createdAt: 100,
      updatedAt: 100,
    });
    await expect(updateBranch("Branch-Malformed", { name: "Uptown" }, database)).rejects.toMatchObject({
      code: "INVALID_STORE_BRANCH",
    });
  });

  it("rejects missing and malformed owning Stores before an exact no-op", async () => {
    const database = makeDatabase("branch-update-store-integrity-test");
    const store = await createStore({ name: "Fresh Market" }, database);
    const branch = await createBranch(
      { storeId: store.id, name: "Downtown" },
      database,
    );

    await database.stores.delete(store.id);
    await expect(updateBranch(branch.branch.id, { name: "Downtown" }, database)).rejects.toMatchObject({
      code: "STORE_NOT_FOUND",
    });

    await database.stores.put({
      id: store.id,
      name: "Fresh Market",
      normalizedName: "wrong-store-name",
      createdAt: 100,
      updatedAt: 100,
    });
    await expect(updateBranch(branch.branch.id, { name: "Downtown" }, database)).rejects.toMatchObject({
      code: "INVALID_STORE",
    });
  });

  it("translates only a confirmed compound-name constraint conflict", async () => {
    const database = makeDatabase("branch-update-confirmed-constraint-test");
    const store = await createStore({ name: "Fresh Market" }, database);
    const target = await createBranch(
      { storeId: store.id, name: "First" },
      database,
    );
    const sibling = await createBranch(
      { storeId: store.id, name: "Second" },
      database,
    );
    const siblingRecord = await database.storeBranches.get(sibling.branch.id);
    const constraintError = Object.assign(
      new Error("injected compound constraint"),
      { name: "ConstraintError" },
    );
    const putSpy = vi
      .spyOn(database.storeBranches, "put")
      .mockRejectedValueOnce(constraintError);
    let lookupCount = 0;
    vi.spyOn(database.storeBranches, "where").mockImplementation(() => {
      return {
        equals: () => ({
          first: async () => {
            lookupCount += 1;
            return lookupCount === 1 ? undefined : siblingRecord;
          },
        }),
      } as never;
    });

    await expect(
      updateBranch(target.branch.id, { name: "Second" }, database),
    ).rejects.toMatchObject({
      code: "BRANCH_NAME_CONFLICT",
      cause: constraintError,
    });
    putSpy.mockRestore();
  });

  it("passes an unrelated constraint failure through unchanged", async () => {
    const database = makeDatabase("branch-update-unrelated-constraint-test");
    const store = await createStore({ name: "Fresh Market" }, database);
    const target = await createBranch(
      { storeId: store.id, name: "Downtown" },
      database,
    );
    const constraintError = Object.assign(
      new Error("injected unrelated update constraint"),
      { name: "ConstraintError" },
    );
    vi.spyOn(database.storeBranches, "put").mockRejectedValueOnce(constraintError);

    await expect(
      updateBranch(target.branch.id, { name: "Uptown" }, database),
    ).rejects.toMatchObject({ name: "ConstraintError" });
  });

  it("exports updateBranch and UpdateBranchInput through the operations entry point", () => {
    const input: UpdateBranchInput = { name: "Downtown" };
    expect(input.name).toBe("Downtown");
    expect(branchOperations.updateBranch).toBe(updateBranch);
  });

  it("preserves ShoppingLists, StoreItemAssociations, ShoppingListEntries, and sibling branches", async () => {
    const database = makeDatabase("branch-update-preservation-test");
    const store = await createStore({ name: "Fresh Market" }, database);
    const target = await createBranch(
      { storeId: store.id, name: "Downtown" },
      database,
    );
    const sibling = await createBranch(
      { storeId: store.id, name: "Uptown" },
      database,
    );

    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 100,
      updatedAt: 100,
    });
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: target.branch.id,
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: true,
      createdAt: 100,
      updatedAt: 100,
    });
    await database.shoppingListEntries.add({
      id: "Entry-A",
      shoppingListId: target.shoppingList.id,
      groceryItemId: "Item-A",
      quantity: 2,
      unit: "cartons",
      addSequence: 1,
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
      createdAt: 100,
      updatedAt: 100,
    });

    const listBefore = await database.shoppingLists.get(target.shoppingList.id);
    const associationBefore = await database.storeItemAssociations.get("Association-A");
    const entryBefore = await database.shoppingListEntries.get("Entry-A");
    const siblingBefore = await database.storeBranches.get(sibling.branch.id);

    await updateBranch(target.branch.id, { name: "  Central  " }, database);

    await expect(database.shoppingLists.get(target.shoppingList.id)).resolves.toEqual(listBefore);
    await expect(database.storeItemAssociations.get("Association-A")).resolves.toEqual(associationBefore);
    await expect(database.shoppingListEntries.get("Entry-A")).resolves.toEqual(entryBefore);
    await expect(database.storeBranches.get(sibling.branch.id)).resolves.toEqual(siblingBefore);
  });
});
