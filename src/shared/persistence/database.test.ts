/**
 * Vitest coverage for the Dexie grocery-list persistence schema and singleton
 * readiness lifecycle.
 *
 * Tests run against fake IndexedDB and assume a browser-like global indexedDB
 * exists for database access. Test databases are closed explicitly where
 * applicable and existing data is not deleted as a fallback.
 */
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

/**
 * Clears every table in a test database within one read/write transaction.
 *
 * @param database Open GroceryListDatabase instance to clear.
 * @returns A promise resolving when all table clears complete.
 * @throws Propagates Dexie transaction or table operation failures.
 * @remarks This helper assumes the supplied instance is open and the schema
 * contains all six application tables.
 * @lifecycle It performs only table deletion and does not close or recreate
 * the database.
 * @assumptions IndexedDB transaction support is available.
 * @limitations It does not reset database schema or IndexedDB-level metadata.
 */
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

/**
 * Closes the exported singleton database after each test.
 *
 * @returns Nothing; Dexie closes the singleton synchronously.
 * @remarks Closing invalidates cached singleton readiness and ensures tests
 * start without an open singleton database or resolved readiness state.
 * @lifecycle It closes only the exported db; custom test database instances
 * remain responsible for closing themselves.
 * @throws Propagates any synchronous error from Dexie close.
 * @limitations It does not delete IndexedDB data or reset the singleton schema.
 */
const cleanupSingletonDatabase = (): void => {
  db.close();
};

afterEach(cleanupSingletonDatabase);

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

  /**
   * Regression test for reopening the resolved singleton readiness lifecycle.
   *
   * @remarks Initializes and closes the exported db, then verifies that a later
   * readiness call reopens it and that persistence remains usable.
   * @throws Reports assertion or Dexie operation failures to Vitest.
   * @returns A promise resolving after the reopen and put/get assertions.
   * @lifecycle Closes db at the end of the test to avoid retaining open state.
   * @assumptions fake-indexeddb supplies an isolated browser-like IndexedDB.
   * @limitations It verifies one closed/reopened singleton cycle and does not
   * test all concurrent close/open timing.
   */
  it("reopens the singleton after a resolved readiness promise and close", async () => {
    await getDatabaseReadiness();
    expect(db.isOpen()).toBe(true);

    db.close();
    expect(db.isOpen()).toBe(false);

    await getDatabaseReadiness();
    expect(db.isOpen()).toBe(true);

    await db.stores.put({
      id: "reopened-store",
      name: "Reopened Store",
      normalizedName: "reopened store",
      createdAt: 1,
      updatedAt: 1,
    });
    await expect(db.stores.get("reopened-store")).resolves.toMatchObject({
      id: "reopened-store",
      name: "Reopened Store",
    });

    db.close();
  });

  /**
   * Regression test for closing the singleton while its open promise is pending.
   *
   * @remarks Uses a controllable rejected open promise, closes db, and verifies
   * that the next readiness call starts a fresh open.
   * @throws Reports assertion or Dexie operation failures to Vitest.
   * @returns A promise resolving after the pending rejection and fresh open checks.
   * @lifecycle Restores db.open and closes db after all assertions.
   * @assumptions fake-indexeddb can open db after the mocked pending open rejects.
   * @limitations It covers one close-during-open cycle and not unrelated close timing.
   */
  it("starts fresh singleton readiness after close while open is pending", async () => {
    const originalOpen = db.open.bind(db);
    let rejectPendingOpen!: (reason?: unknown) => void;
    const pendingOpen = new Promise<never>((_resolve, reject) => {
      rejectPendingOpen = reject;
    });
    const openSpy = vi
      .spyOn(db, "open")
      .mockImplementationOnce(() => pendingOpen as never)
      .mockImplementation(originalOpen);

    try {
      const pendingReadiness = getDatabaseReadiness();
      expect(pendingReadiness).not.toBeNull();

      db.close();
      expect(db.isOpen()).toBe(false);

      rejectPendingOpen(new Error("open rejected after close"));
      await expect(pendingReadiness).rejects.toBeInstanceOf(
        GroceryListDatabaseInitializationError,
      );

      const freshReadiness = getDatabaseReadiness();
      expect(freshReadiness).not.toBe(pendingReadiness);
      await expect(freshReadiness).resolves.toBe(db);
      expect(db.isOpen()).toBe(true);
    } finally {
      openSpy.mockRestore();
      db.close();
    }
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
