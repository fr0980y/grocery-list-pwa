/** Focused integration tests for global grocery-catalog retrieval operations. */
import "fake-indexeddb/auto";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  GroceryListDatabase,
  type GroceryItemRecord,
} from "../../../shared/persistence";
import {
  getGroceryItem,
  GroceryCatalogRetrievalError,
  listGroceryItems,
} from "./index";

const databases: GroceryListDatabase[] = [];

/**
 * Creates an isolated Fake IndexedDB database for one test.
 *
 * @param name Unique Dexie database name.
 * @returns The isolated database instance.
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

/**
 * Creates a valid persisted grocery-item fixture.
 *
 * @param id Stable grocery-item identifier.
 * @param name Public display name.
 * @returns A valid persisted grocery-item record.
 */
const makeItem = (id: string, name: string): GroceryItemRecord => ({
  id,
  name,
  normalizedName: name.trim().toLocaleLowerCase("en-US"),
  categoryId: null,
  defaultQuantity: null,
  defaultUnit: null,
  createdAt: 1,
  updatedAt: 1,
});

describe("grocery-item retrieval", () => {
  it("lists all catalog items in deterministic case-insensitive name order", async () => {
    const database = makeDatabase("grocery-item-list-sort-test");
    await database.groceryItems.add(makeItem("Item-Z", "Zebra"));
    await database.groceryItems.add(makeItem("Item-A", "alpha"));
    await database.groceryItems.add(makeItem("Item-B", "Beta"));

    const items = await listGroceryItems(database);

    expect(items.map((item) => item.name)).toEqual(["alpha", "Beta", "Zebra"]);
    expect(items.every((item) => !("normalizedName" in item))).toBe(true);
  });

  it("returns an empty list for an empty catalog", async () => {
    const database = makeDatabase("grocery-item-list-empty-test");
    await expect(listGroceryItems(database)).resolves.toEqual([]);
  });

  it("gets a public grocery item and strips normalizedName", async () => {
    const database = makeDatabase("grocery-item-get-success-test");
    await database.groceryItems.add({
      ...makeItem("Item-A", "Milk"),
      categoryId: "dairy-eggs",
      defaultQuantity: 2.5,
      defaultUnit: "carton",
    });

    await expect(getGroceryItem("  Item-A  ", database)).resolves.toEqual({
      id: "Item-A",
      name: "Milk",
      categoryId: "dairy-eggs",
      defaultQuantity: 2.5,
      defaultUnit: "carton",
      createdAt: 1,
      updatedAt: 1,
    });
  });

  it("returns undefined for a missing grocery item", async () => {
    const database = makeDatabase("grocery-item-get-missing-test");
    await expect(getGroceryItem("missing", database)).resolves.toBeUndefined();
  });

  it("rejects invalid grocery-item IDs", async () => {
    const database = makeDatabase("grocery-item-get-invalid-test");

    await expect(getGroceryItem("   ", database)).rejects.toBeInstanceOf(
      GroceryCatalogRetrievalError,
    );
    await expect(getGroceryItem("   ", database)).rejects.toMatchObject({
      code: "INVALID_GROCERY_ITEM_ID",
    });
  });

  it("rejects a malformed normalizedName", async () => {
    const database = makeDatabase("grocery-item-malformed-normalized-test");
    await database.groceryItems.add({
      ...makeItem("Item-A", "Milk"),
      normalizedName: "wrong",
    });

    await expect(getGroceryItem("Item-A", database)).rejects.toMatchObject({
      code: "INVALID_GROCERY_ITEM",
    });
  });

  it.each([
    ["untrimmed name", { name: "  Milk  " }],
    ["invalid category", { categoryId: "not-approved" }],
    ["invalid default quantity", { defaultQuantity: 0 }],
    ["untrimmed default unit", { defaultUnit: " carton " }],
    ["invalid timestamp", { createdAt: -1 }],
  ])("rejects malformed persisted fields: %s", async (_description, patch) => {
    const database = makeDatabase(
      `grocery-item-malformed-${String(_description).replaceAll(" ", "-")}`,
    );
    await database.groceryItems.add({
      ...makeItem("Item-A", "Milk"),
      ...patch,
    } as GroceryItemRecord);

    await expect(getGroceryItem("Item-A", database)).rejects.toMatchObject({
      code: "INVALID_GROCERY_ITEM",
    });
  });

  it("rejects malformed list records even when another item is valid", async () => {
    const database = makeDatabase("grocery-item-list-malformed-test");
    await database.groceryItems.add(makeItem("Item-A", "Milk"));
    await database.groceryItems.add({
      ...makeItem("Item-B", "Bread"),
      normalizedName: "wrong",
    });

    await expect(listGroceryItems(database)).rejects.toBeInstanceOf(
      GroceryCatalogRetrievalError,
    );
    await expect(listGroceryItems(database)).rejects.toMatchObject({
      code: "INVALID_GROCERY_ITEM",
    });
  });

  it("performs no writes while listing or getting grocery items", async () => {
    const database = makeDatabase("grocery-item-no-write-test");
    await database.groceryItems.add(makeItem("Item-A", "Milk"));
    const addSpy = vi.spyOn(database.groceryItems, "add");
    const putSpy = vi.spyOn(database.groceryItems, "put");
    const deleteSpy = vi.spyOn(database.groceryItems, "delete");

    await listGroceryItems(database);
    await getGroceryItem("Item-A", database);

    expect(addSpy).not.toHaveBeenCalled();
    expect(putSpy).not.toHaveBeenCalled();
    expect(deleteSpy).not.toHaveBeenCalled();
  });
});
