/**
 * Focused integration tests for store persistence operations.
 *
 * Tests use isolated Dexie database instances and fake IndexedDB to verify
 * public Store values, normalized-name uniqueness, renames, and typed errors.
 */
import "fake-indexeddb/auto";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createStore,
  getStore,
  listStores,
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
