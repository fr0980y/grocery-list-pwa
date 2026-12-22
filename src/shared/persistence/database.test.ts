import "fake-indexeddb/auto";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  db,
  GroceryListDatabase,
  GroceryListDatabaseInitializationError,
  getDatabaseReadiness,
} from "./database";
import type {
  GroceryItemRecord,
  StoreBranchRecord,
  StoreRecord,
} from "./database";

const clearTables = async (database: GroceryListDatabase) => {
  await database.transaction(
    "rw",
    [
      database.stores,
      database.storeBranches,
      database.groceryItems,
      database.storeItemAssociations,
      database.shoppingLists,
      database.shoppingListEntries,
    ],
    async () => {
      await Promise.all([
        database.stores.clear(),
        database.storeBranches.clear(),
        database.groceryItems.clear(),
        database.storeItemAssociations.clear(),
        database.shoppingLists.clear(),
        database.shoppingListEntries.clear(),
      ]);
    },
  );
};

afterEach(() => {
  // Each test database is closed explicitly; no application fallback deletes data.
});

describe("GroceryListDatabase", () => {
  it("retries transient singleton open and migration initialization failures without deleting data", async () => {
    const seededDatabase = new GroceryListDatabase();
    await getDatabaseReadiness(seededDatabase);
    await seededDatabase.stores.put({
      id: "retained-store",
      name: "Retained Store",
      normalizedName: "retained store",
      createdAt: 1,
      updatedAt: 1,
    });
    seededDatabase.close();

    const originalOpen = db.open.bind(db);
    const isOpenSpy = vi.spyOn(db, "isOpen").mockReturnValue(false);
    const openSpy = vi
      .spyOn(db, "open")
      .mockRejectedValueOnce(new Error("transient open failure"))
      .mockRejectedValueOnce(new Error("migration initialization failure"))
      .mockImplementation(originalOpen);

    try {
      const firstAttempt = getDatabaseReadiness();
      await expect(firstAttempt).rejects.toBeInstanceOf(
        GroceryListDatabaseInitializationError,
      );

      const secondAttempt = getDatabaseReadiness();
      expect(secondAttempt).not.toBe(firstAttempt);
      await expect(secondAttempt).rejects.toBeInstanceOf(
        GroceryListDatabaseInitializationError,
      );

      const retriedReady = getDatabaseReadiness();
      expect(retriedReady).not.toBe(secondAttempt);
      await expect(retriedReady).resolves.toBe(db);
      await expect(db.stores.get("retained-store")).resolves.toMatchObject({
        name: "Retained Store",
      });
    } finally {
      openSpy.mockRestore();
      isOpenSpy.mockRestore();
      db.close();
    }
  });

  it("returns the singleton database readiness promise lazily", async () => {
    const firstReady = getDatabaseReadiness();
    const secondReady = getDatabaseReadiness();

    expect(secondReady).toBe(firstReady);
    await expect(firstReady).resolves.toBe(db);
  });

  it("creates and opens the six tables successfully", async () => {
    const database = new GroceryListDatabase("phase-2-table-test");
    const ready = await getDatabaseReadiness(database);

    expect(ready.tables.map((table) => table.name).sort()).toEqual([
      "groceryItems",
      "shoppingListEntries",
      "shoppingLists",
      "storeBranches",
      "storeItemAssociations",
      "stores",
    ]);

    database.close();
  });

  it("enforces primary keys and normalized unique indexes", async () => {
    const database = new GroceryListDatabase("phase-2-unique-test");
    await getDatabaseReadiness(database);
    await clearTables(database);

    const store: StoreRecord = {
      id: "store-1",
      name: "Fresh Market",
      normalizedName: "fresh market",
      createdAt: 1,
      updatedAt: 1,
    };
    await database.stores.add(store);
    await expect(
      database.stores.add({ ...store }),
    ).rejects.toMatchObject({ name: "ConstraintError" });
    await expect(
      database.stores.add({
        ...store,
        id: "store-2",
        name: "Fresh Market",
        normalizedName: "fresh market",
      }),
    ).rejects.toMatchObject({ name: "ConstraintError" });

    const branch: StoreBranchRecord = {
      id: "branch-1",
      storeId: "store-1",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    };
    await database.storeBranches.add(branch);
    await expect(
      database.storeBranches.add({ ...branch, id: "branch-2" }),
    ).rejects.toMatchObject({ name: "ConstraintError" });

    const item: GroceryItemRecord = {
      id: "item-1",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    };
    await database.groceryItems.add(item);
    await expect(
      database.groceryItems.add({ ...item, id: "item-2" }),
    ).rejects.toMatchObject({ name: "ConstraintError" });

    await expect(
      database.storeItemAssociations.add({
        id: "association-1",
        storeBranchId: "branch-1",
        groceryItemId: "item-1",
        location: { type: "Unassigned" },
        isRegular: false,
        createdAt: 1,
        updatedAt: 1,
      }),
    ).resolves.toBe("association-1");
    await expect(
      database.storeItemAssociations.add({
        id: "association-2",
        storeBranchId: "branch-1",
        groceryItemId: "item-1",
        location: { type: "Unassigned" },
        isRegular: false,
        createdAt: 1,
        updatedAt: 1,
      }),
    ).rejects.toMatchObject({ name: "ConstraintError" });

    await database.shoppingLists.add({
      id: "list-1",
      storeBranchId: "branch-1",
      nextAddSequence: 1,
      nextPurchaseSequence: 1,
      createdAt: 1,
      updatedAt: 1,
    });
    await expect(
      database.shoppingLists.add({
        id: "list-2",
        storeBranchId: "branch-1",
        nextAddSequence: 1,
        nextPurchaseSequence: 1,
        createdAt: 1,
        updatedAt: 1,
      }),
    ).rejects.toMatchObject({ name: "ConstraintError" });

    await database.shoppingListEntries.add({
      id: "entry-1",
      shoppingListId: "list-1",
      groceryItemId: "item-1",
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
      database.shoppingListEntries.add({
        id: "entry-2",
        shoppingListId: "list-1",
        groceryItemId: "item-1",
        quantity: null,
        unit: null,
        addSequence: 2,
        isPurchased: false,
        purchaseSequence: null,
        purchasedAt: null,
        createdAt: 1,
        updatedAt: 1,
      }),
    ).rejects.toMatchObject({ name: "ConstraintError" });

    database.close();
  });

  it("persists records across reopening and shares one readiness result", async () => {
    const database = new GroceryListDatabase("phase-2-persistence-test");
    const firstReady = getDatabaseReadiness(database);
    const secondReady = getDatabaseReadiness(database);
    expect(secondReady).not.toBe(firstReady);

    const ready = await firstReady;
    await ready.stores.put({
      id: "persistent-store",
      name: "Corner Store",
      normalizedName: "corner store",
      createdAt: 1,
      updatedAt: 1,
    });
    database.close();

    const reopened = new GroceryListDatabase("phase-2-persistence-test");
    await getDatabaseReadiness(reopened);
    await expect(reopened.stores.get("persistent-store")).resolves.toMatchObject({
      name: "Corner Store",
    });
    reopened.close();
  });

  it("reports unsupported IndexedDB initialization as a typed error", async () => {
    const original = globalThis.indexedDB;
    Object.defineProperty(globalThis, "indexedDB", {
      configurable: true,
      value: undefined,
    });

    const database = new GroceryListDatabase("phase-2-unsupported-test");
    try {
      await expect(getDatabaseReadiness(database)).rejects.toBeInstanceOf(
        GroceryListDatabaseInitializationError,
      );
    } finally {
      Object.defineProperty(globalThis, "indexedDB", {
        configurable: true,
        value: original,
      });
      database.close();
    }
  });
});
