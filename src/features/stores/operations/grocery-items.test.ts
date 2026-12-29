/** Focused integration tests for global grocery-catalog operations. */
import "fake-indexeddb/auto";
import Dexie from "dexie";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  GroceryListDatabase,
  type GroceryItemRecord,
} from "../../../shared/persistence";
import {
  createGroceryItem,
  getGroceryItem,
  GroceryCatalogCreationError,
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

});

describe("grocery-item creation", () => {
  it("rejects a required grocery-item name when it is missing or blank", async () => {
    const database = makeDatabase("grocery-item-create-required-name");

    await expect(
      createGroceryItem({ name: "" }, database),
    ).rejects.toMatchObject({
      code: "INVALID_GROCERY_ITEM_NAME",
    });
    await expect(
      createGroceryItem({ name: "   " }, database),
    ).rejects.toBeInstanceOf(GroceryCatalogCreationError);
  });

  it("trims and normalizes the name and default unit", async () => {
    const database = makeDatabase("grocery-item-create-normalization");

    const item = await createGroceryItem(
      {
        name: "  2% Milk  ",
        categoryId: "dairy-eggs",
        defaultQuantity: 2.5,
        defaultUnit: "  carton  ",
      },
      database,
    );

    expect(item).toMatchObject({
      name: "2% Milk",
      categoryId: "dairy-eggs",
      defaultQuantity: 2.5,
      defaultUnit: "carton",
    });

    await expect(
      database.groceryItems.where("normalizedName").equals("2% milk").first(),
    ).resolves.toMatchObject({
      name: "2% Milk",
      normalizedName: "2% milk",
      defaultUnit: "carton",
    });
  });

  it("normalizes omitted, null, and blank optional fields", async () => {
    const database = makeDatabase("grocery-item-create-null-semantics");

    const omitted = await createGroceryItem(
      { name: "Omitted fields" },
      database,
    );
    const blank = await createGroceryItem(
      {
        name: "Blank fields",
        categoryId: " \t ",
        defaultQuantity: null,
        defaultUnit: " \n ",
      },
      database,
    );
    const explicit = await createGroceryItem(
      {
        name: "Explicit null fields",
        categoryId: null,
        defaultQuantity: null,
        defaultUnit: null,
      },
      database,
    );

    expect(omitted).toMatchObject({
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
    });
    expect(blank).toMatchObject({
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
    });
    expect(explicit).toMatchObject({
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
    });
  });

  it("creates quantity-only and unit-only items", async () => {
    const database = makeDatabase("grocery-item-create-partial-defaults");

    const quantityOnly = await createGroceryItem(
      { name: "Quantity only", defaultQuantity: 1.25 },
      database,
    );
    const unitOnly = await createGroceryItem(
      { name: "Unit only", defaultUnit: "  bag  " },
      database,
    );

    expect(quantityOnly).toMatchObject({
      defaultQuantity: 1.25,
      defaultUnit: null,
    });
    expect(unitOnly).toMatchObject({
      defaultQuantity: null,
      defaultUnit: "bag",
    });
  });

  it("passes nonblank category values through without trimming", async () => {
    const database = makeDatabase("grocery-item-create-category-passthrough");

    await expect(
      createGroceryItem(
        { name: "Milk", categoryId: " dairy-eggs " },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_CATEGORY_ID" });
  });

  it.each([
    ["category", { name: "Milk", categoryId: "not-approved" }, "INVALID_CATEGORY_ID"],
    ["quantity", { name: "Milk", defaultQuantity: 0 }, "INVALID_DEFAULT_QUANTITY"],
    ["quantity precision", { name: "Milk", defaultQuantity: 1.001 }, "INVALID_DEFAULT_QUANTITY"],
  ])("rejects invalid %s fields", async (_description, input, code) => {
    const database = makeDatabase(
      `grocery-item-create-invalid-${String(_description).replaceAll(" ", "-")}`,
    );

    await expect(
      createGroceryItem(input as never, database),
    ).rejects.toMatchObject({ code });
  });

  it("rejects non-string default units as INVALID_DEFAULT_UNIT", async () => {
    const database = makeDatabase("grocery-item-create-non-string-unit");

    await expect(
      createGroceryItem(
        { name: "Milk", defaultUnit: 42 } as never,
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_DEFAULT_UNIT" });
  });

  it("rejects duplicate and invalid paths without changing table counts", async () => {
    const invalidDatabase = makeDatabase("grocery-item-create-invalid-counts");
    await invalidDatabase.groceryItems.add(makeItem("Item-A", "Existing"));
    await invalidDatabase.storeItemAssociations.add({ id: "Assoc-A" } as never);
    await invalidDatabase.shoppingListEntries.add({ id: "Entry-A" } as never);
    await invalidDatabase.storeBranches.add({ id: "Branch-A" } as never);
    await invalidDatabase.shoppingLists.add({ id: "List-A" } as never);
    await invalidDatabase.stores.add({ id: "Store-A" } as never);

    const invalidBefore = await Promise.all([
      invalidDatabase.groceryItems.count(),
      invalidDatabase.storeItemAssociations.count(),
      invalidDatabase.shoppingListEntries.count(),
      invalidDatabase.storeBranches.count(),
      invalidDatabase.shoppingLists.count(),
      invalidDatabase.stores.count(),
    ]);

    await expect(
      createGroceryItem(
        { name: "Invalid", categoryId: "not-approved" },
        invalidDatabase,
      ),
    ).rejects.toMatchObject({ code: "INVALID_CATEGORY_ID" });

    const invalidAfter = await Promise.all([
      invalidDatabase.groceryItems.count(),
      invalidDatabase.storeItemAssociations.count(),
      invalidDatabase.shoppingListEntries.count(),
      invalidDatabase.storeBranches.count(),
      invalidDatabase.shoppingLists.count(),
      invalidDatabase.stores.count(),
    ]);
    expect(invalidAfter).toEqual(invalidBefore);

    const duplicateDatabase = makeDatabase("grocery-item-create-duplicate-counts");
    await duplicateDatabase.groceryItems.add(makeItem("Item-A", "Milk"));
    await duplicateDatabase.storeItemAssociations.add({ id: "Assoc-A" } as never);
    await duplicateDatabase.shoppingListEntries.add({ id: "Entry-A" } as never);
    await duplicateDatabase.storeBranches.add({ id: "Branch-A" } as never);
    await duplicateDatabase.shoppingLists.add({ id: "List-A" } as never);
    await duplicateDatabase.stores.add({ id: "Store-A" } as never);

    const duplicateBefore = await Promise.all([
      duplicateDatabase.groceryItems.count(),
      duplicateDatabase.storeItemAssociations.count(),
      duplicateDatabase.shoppingListEntries.count(),
      duplicateDatabase.storeBranches.count(),
      duplicateDatabase.shoppingLists.count(),
      duplicateDatabase.stores.count(),
    ]);
    const addSpy = vi.spyOn(duplicateDatabase.groceryItems, "add");

    await expect(
      createGroceryItem({ name: "  MILK " }, duplicateDatabase),
    ).rejects.toMatchObject({
      code: "GROCERY_ITEM_NAME_CONFLICT",
    });
    expect(addSpy).not.toHaveBeenCalled();

    const duplicateAfter = await Promise.all([
      duplicateDatabase.groceryItems.count(),
      duplicateDatabase.storeItemAssociations.count(),
      duplicateDatabase.shoppingListEntries.count(),
      duplicateDatabase.storeBranches.count(),
      duplicateDatabase.shoppingLists.count(),
      duplicateDatabase.stores.count(),
    ]);
    expect(duplicateAfter).toEqual(duplicateBefore);
  });

  it("translates an injected ConstraintError only after confirming a race duplicate", async () => {
    const database = makeDatabase("grocery-item-create-injected-conflict");
    const constraint = new Dexie.ConstraintError("injected name constraint");
    vi.spyOn(database.groceryItems, "add").mockRejectedValueOnce(constraint);

    const originalWhere = database.groceryItems.where.bind(database.groceryItems);
    let normalizedLookupCount = 0;
    vi.spyOn(database.groceryItems, "where").mockImplementation((index) => {
      if (typeof index === "string" && index === "normalizedName") {
        normalizedLookupCount += 1;
        const lookupResult =
          normalizedLookupCount === 1
            ? undefined
            : {
                id: "Competing",
                name: "Milk",
                normalizedName: "milk",
                categoryId: null,
                defaultQuantity: null,
                defaultUnit: null,
                createdAt: 1,
                updatedAt: 1,
              };
        return {
          equals: () => ({
            first: () => Promise.resolve(lookupResult),
          }),
        } as never;
      }
      return originalWhere(index);
    });

    const error = await createGroceryItem(
      { name: "Milk" },
      database,
    ).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(GroceryCatalogCreationError);
    expect(error).toMatchObject({ code: "GROCERY_ITEM_NAME_CONFLICT" });
    expect((error as GroceryCatalogCreationError).cause).toBe(constraint);
  });

  it("rethrows a ConstraintError unchanged when race follow-up lookup has no match", async () => {
    const database = makeDatabase("grocery-item-create-unrelated-constraint");
    const constraint = new Dexie.ConstraintError("unrelated constraint");
    vi.spyOn(database.groceryItems, "add").mockRejectedValueOnce(constraint);

    const originalWhere = database.groceryItems.where.bind(database.groceryItems);
    vi.spyOn(database.groceryItems, "where").mockImplementation((index) => {
      if (typeof index === "string" && index === "normalizedName") {
        return {
          equals: () => ({
            first: () => Promise.resolve(undefined),
          }),
        } as never;
      }
      return originalWhere(index);
    });

    const error = await createGroceryItem(
      { name: "Milk" },
      database,
    ).catch((caught: unknown) => caught);

    expect(error).toBe(constraint);
  });

  it("performs exactly one grocery-item write and no related-table writes", async () => {
    const database = makeDatabase("grocery-item-create-write-count");
    const groceryAdd = vi.spyOn(database.groceryItems, "add");
    const groceryPut = vi.spyOn(database.groceryItems, "put");
    const groceryDelete = vi.spyOn(database.groceryItems, "delete");

    const relatedTables = [
      database.storeItemAssociations,
      database.shoppingListEntries,
      database.storeBranches,
      database.shoppingLists,
      database.stores,
    ];
    const relatedAddSpies = relatedTables.map((table) =>
      vi.spyOn(table, "add"),
    );
    const relatedPutSpies = relatedTables.map((table) =>
      vi.spyOn(table, "put"),
    );
    const relatedDeleteSpies = relatedTables.map((table) =>
      vi.spyOn(table, "delete"),
    );

    await createGroceryItem(
      { name: "Bread", categoryId: null, defaultQuantity: null, defaultUnit: null },
      database,
    );

    expect(groceryAdd).toHaveBeenCalledTimes(1);
    expect(groceryPut).not.toHaveBeenCalled();
    expect(groceryDelete).not.toHaveBeenCalled();
    for (const spy of [
      ...relatedAddSpies,
      ...relatedPutSpies,
      ...relatedDeleteSpies,
    ]) {
      expect(spy).not.toHaveBeenCalled();
    }
  });
});

describe("grocery-item retrieval", () => {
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
