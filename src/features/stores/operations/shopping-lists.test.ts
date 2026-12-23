/** Focused tests for shopping-list retrieval by store branch. */
import "fake-indexeddb/auto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GroceryListDatabase } from "../../../shared/persistence";

const databases: GroceryListDatabase[] = [];

const makeDatabase = (name: string): GroceryListDatabase => {
  const database = new GroceryListDatabase(name);
  databases.push(database);
  return database;
};

/**
 * Creates a valid Store and StoreBranch fixture with no persisted ShoppingList.
 *
 * @param database Database instance used for the fixture.
 * @param name Display name for the StoreBranch.
 * @returns The newly created public StoreBranch fixture.
 */
const makeBranch = async (
  database: GroceryListDatabase,
  name = "Downtown",
) => {
  const store = await createStore(
    { name: `Store ${name}` },
    database,
  );
  const created = await createBranch(
    { storeId: store.id, name },
    database,
  );
  await database.shoppingLists
    .where("storeBranchId")
    .equals(created.branch.id)
    .delete();
  return created.branch;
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
  getShoppingListByBranch,
} from "./index";

describe("shopping-list retrieval", () => {
  it("returns the existing ShoppingList for an existing branch", async () => {
    const database = makeDatabase("shopping-list-get-success-test");
    const store = await createStore({ name: "Fresh Market" }, database);
    const created = await createBranch(
      { storeId: store.id, name: "Downtown" },
      database,
    );

    await expect(
      getShoppingListByBranch(created.branch.id, database),
    ).resolves.toEqual(created.shoppingList);
  });

  it("throws STORE_BRANCH_NOT_FOUND for a missing branch", async () => {
    const database = makeDatabase("shopping-list-get-missing-branch-test");

    await expect(
      getShoppingListByBranch("missing-branch", database),
    ).rejects.toMatchObject({ code: "STORE_BRANCH_NOT_FOUND" });
  });

  it("returns undefined for an existing branch with no ShoppingList", async () => {
    const database = makeDatabase("shopping-list-get-no-list-test");
    const branch = await makeBranch(database);
    await database.shoppingLists
      .where("storeBranchId")
      .equals(branch.id)
      .delete();

    await expect(
      getShoppingListByBranch(branch.id, database),
    ).resolves.toBeUndefined();
  });

  it("rejects invalid branch IDs", async () => {
    const database = makeDatabase("shopping-list-get-invalid-id-test");

    await expect(
      getShoppingListByBranch("   ", database),
    ).rejects.toMatchObject({ code: "INVALID_STORE_BRANCH_ID" });
  });

  it("rejects malformed add-sequence counters", async () => {
    const database = makeDatabase("shopping-list-get-invalid-add-test");
    const branch = await makeBranch(database);
    await database.shoppingLists.put({
      id: "List-A",
      storeBranchId: branch.id,
      nextAddSequence: 0,
      nextPurchaseSequence: 1,
      routeVisits: [],
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      getShoppingListByBranch(branch.id, database),
    ).rejects.toMatchObject({ code: "INVALID_ADD_SEQUENCE_COUNTER" });
  });

  it("rejects malformed purchase-sequence counters", async () => {
    const database = makeDatabase("shopping-list-get-invalid-purchase-test");
    const branch = await makeBranch(database);
    await database.shoppingLists.put({
      id: "List-A",
      storeBranchId: branch.id,
      nextAddSequence: 1,
      nextPurchaseSequence: 0,
      routeVisits: [],
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      getShoppingListByBranch(branch.id, database),
    ).rejects.toMatchObject({
      code: "INVALID_PURCHASE_SEQUENCE_COUNTER",
    });
  });

  it("rejects a purchase-sequence counter at the maximum safe boundary", async () => {
    const database = makeDatabase("shopping-list-get-max-purchase-test");
    const branch = await makeBranch(database);
    await database.shoppingLists.put({
      id: "List-A",
      storeBranchId: branch.id,
      nextAddSequence: 1,
      nextPurchaseSequence: Number.MAX_SAFE_INTEGER,
      routeVisits: [],
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      getShoppingListByBranch(branch.id, database),
    ).rejects.toMatchObject({
      code: "INVALID_PURCHASE_SEQUENCE_COUNTER",
    });
  });

  it("rejects malformed route history", async () => {
    const database = makeDatabase("shopping-list-get-invalid-route-test");
    const branch = await makeBranch(database);
    await database.shoppingLists.put({
      id: "List-A",
      storeBranchId: branch.id,
      nextAddSequence: 1,
      nextPurchaseSequence: 4,
      routeVisits: [
        {
          location: { type: "Aisle", aisleNumber: 7 },
          firstPurchaseSequence: 4,
        },
      ],
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      getShoppingListByBranch(branch.id, database),
    ).rejects.toMatchObject({ code: "INVALID_ROUTE_HISTORY" });
  });

  it("rejects an invalid persisted ShoppingList ID", async () => {
    const database = makeDatabase("shopping-list-get-invalid-list-id-test");
    const branch = await makeBranch(database);
    await database.shoppingLists
      .where("storeBranchId")
      .equals(branch.id)
      .delete();
    await database.shoppingLists.add({
      id: "",
      storeBranchId: branch.id,
      nextAddSequence: 1,
      nextPurchaseSequence: 1,
      routeVisits: [],
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      getShoppingListByBranch(branch.id, database),
    ).rejects.toMatchObject({ code: "INVALID_SHOPPING_LIST" });
  });

  it("rejects invalid persisted ShoppingList timestamps", async () => {
    const database = makeDatabase("shopping-list-get-invalid-list-timestamp-test");
    const branch = await makeBranch(database);
    await database.shoppingLists.put({
      id: "List-A",
      storeBranchId: branch.id,
      nextAddSequence: 1,
      nextPurchaseSequence: 1,
      routeVisits: [],
      createdAt: -1,
      updatedAt: 1,
    });

    await expect(
      getShoppingListByBranch(branch.id, database),
    ).rejects.toMatchObject({ code: "INVALID_SHOPPING_LIST" });
  });

  it("rejects branch/list ownership mismatch", async () => {
    const database = makeDatabase("shopping-list-get-ownership-test");
    const branch = await makeBranch(database);
    const mismatchedRecord = {
      id: "List-A",
      storeBranchId: "Branch-Other",
      nextAddSequence: 1,
      nextPurchaseSequence: 1,
      routeVisits: [],
      createdAt: 1,
      updatedAt: 1,
    };
    vi.spyOn(database.shoppingLists, "where").mockReturnValue({
      equals: () => ({
        first: () => Promise.resolve(mismatchedRecord),
      }),
    } as never);

    await expect(
      getShoppingListByBranch(branch.id, database),
    ).rejects.toMatchObject({ code: "INVALID_SHOPPING_LIST" });
  });

  it("does not reconstruct or modify route history", async () => {
    const database = makeDatabase("shopping-list-get-route-preserved-test");
    const branch = await makeBranch(database);
    const routeVisits = [
      {
        location: {
          type: "Department" as const,
          departmentId: "produce" as const,
        },
        firstPurchaseSequence: 2,
      },
    ];
    await database.shoppingLists.put({
      id: "List-A",
      storeBranchId: branch.id,
      nextAddSequence: 1,
      nextPurchaseSequence: 3,
      routeVisits,
      createdAt: 1,
      updatedAt: 1,
    });

    const result = await getShoppingListByBranch(branch.id, database);
    expect(result?.routeVisits).toEqual(routeVisits);

    await expect(
      database.shoppingLists.get("List-A"),
    ).resolves.toMatchObject({
      routeVisits,
    });
  });

  it("performs no writes while retrieving a ShoppingList", async () => {
    const database = makeDatabase("shopping-list-get-no-write-test");
    const branch = await makeBranch(database);
    await database.shoppingLists.put({
      id: "List-A",
      storeBranchId: branch.id,
      nextAddSequence: 1,
      nextPurchaseSequence: 1,
      routeVisits: [],
      createdAt: 1,
      updatedAt: 1,
    });
    const addSpy = vi.spyOn(database.shoppingLists, "add");
    const putSpy = vi.spyOn(database.shoppingLists, "put");
    const deleteSpy = vi.spyOn(database.shoppingLists, "delete");

    await getShoppingListByBranch(branch.id, database);

    expect(addSpy).not.toHaveBeenCalled();
    expect(putSpy).not.toHaveBeenCalled();
    expect(deleteSpy).not.toHaveBeenCalled();
  });
});
