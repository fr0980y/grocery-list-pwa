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
  updateGroceryItem,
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

describe("grocery-item updating", () => {
  it("updates independent and combined fields while preserving omitted values", async () => {
    const database = makeDatabase("grocery-item-update-independent");
    await database.groceryItems.add({
      ...makeItem("Item-A", "Milk"),
      categoryId: "dairy-eggs",
      defaultQuantity: 1.25,
      defaultUnit: "carton",
      createdAt: 10,
      updatedAt: 10,
    });
    vi.spyOn(Date, "now").mockReturnValue(100);

    const nameOnly = await updateGroceryItem(
      "  Item-A  ",
      { name: "  2% Milk  " },
      database,
    );
    expect(nameOnly).toMatchObject({
      id: "Item-A",
      name: "2% Milk",
      categoryId: "dairy-eggs",
      defaultQuantity: 1.25,
      defaultUnit: "carton",
      createdAt: 10,
      updatedAt: 100,
    });

    const combined = await updateGroceryItem(
      "Item-A",
      {
        categoryId: "pantry",
        defaultQuantity: 2.5,
        defaultUnit: "  bag  ",
      },
      database,
    );
    expect(combined).toEqual({
      id: "Item-A",
      name: "2% Milk",
      categoryId: "pantry",
      defaultQuantity: 2.5,
      defaultUnit: "bag",
      createdAt: 10,
      updatedAt: 100,
    });
  });

  it("preserves omitted fields and clears optional fields independently", async () => {
    const database = makeDatabase("grocery-item-update-clear");
    await database.groceryItems.add({
      ...makeItem("Item-A", "Milk"),
      categoryId: "dairy-eggs",
      defaultQuantity: 2.5,
      defaultUnit: "carton",
      createdAt: 10,
      updatedAt: 10,
    });
    vi.spyOn(Date, "now").mockReturnValue(100);

    const categoryCleared = await updateGroceryItem(
      "Item-A",
      { categoryId: null },
      database,
    );
    expect(categoryCleared).toMatchObject({
      categoryId: null,
      defaultQuantity: 2.5,
      defaultUnit: "carton",
    });

    const quantityCleared = await updateGroceryItem(
      "Item-A",
      { defaultQuantity: null },
      database,
    );
    expect(quantityCleared).toMatchObject({
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: "carton",
    });

    const unitCleared = await updateGroceryItem(
      "Item-A",
      { defaultUnit: " \t " },
      database,
    );
    expect(unitCleared).toMatchObject({
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
    });
  });

  it("normalizes blank category and explicit null unit values", async () => {
    const database = makeDatabase("grocery-item-update-clear-normalization");
    await database.groceryItems.add({
      ...makeItem("Item-A", "Milk"),
      categoryId: "dairy-eggs",
      defaultUnit: "carton",
      createdAt: 10,
      updatedAt: 10,
    });

    const updated = await updateGroceryItem(
      "Item-A",
      {
        categoryId: " \t ",
        defaultUnit: null,
      },
      database,
    );

    expect(updated).toMatchObject({
      categoryId: null,
      defaultUnit: null,
    });
  });

  it("performs exact no-op updates without a put or timestamp change", async () => {
    const database = makeDatabase("grocery-item-update-noop");
    await database.groceryItems.add({
      ...makeItem("Item-A", "Milk"),
      categoryId: "dairy-eggs",
      defaultQuantity: 2.5,
      defaultUnit: "carton",
      createdAt: 10,
      updatedAt: 10,
    });
    const putSpy = vi.spyOn(database.groceryItems, "put");
    vi.spyOn(Date, "now").mockReturnValue(500);

    const result = await updateGroceryItem(
      "Item-A",
      {
        name: "  Milk  ",
        categoryId: "dairy-eggs",
        defaultQuantity: 2.5,
        defaultUnit: " carton ",
      },
      database,
    );

    expect(result).toEqual({
      id: "Item-A",
      name: "Milk",
      categoryId: "dairy-eggs",
      defaultQuantity: 2.5,
      defaultUnit: "carton",
      createdAt: 10,
      updatedAt: 10,
    });
    expect(putSpy).not.toHaveBeenCalled();
  });

  it("persists capitalization-only name changes and excludes the current item", async () => {
    const database = makeDatabase("grocery-item-update-capitalization");
    await database.groceryItems.add({
      ...makeItem("Item-A", "Milk"),
      createdAt: 10,
      updatedAt: 10,
    });
    vi.spyOn(Date, "now").mockReturnValue(200);
    const putSpy = vi.spyOn(database.groceryItems, "put");
    const originalWhere = database.groceryItems.where.bind(database.groceryItems);
    const whereSpy = vi.spyOn(database.groceryItems, "where");

    const updated = await updateGroceryItem(
      "Item-A",
      { name: "milk" },
      database,
    );

    expect(updated).toEqual({
      id: "Item-A",
      name: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 10,
      updatedAt: 200,
    });
    expect(putSpy).toHaveBeenCalledTimes(1);
    expect(whereSpy).not.toHaveBeenCalled();
    await expect(database.groceryItems.get("Item-A")).resolves.toMatchObject({
      name: "milk",
      normalizedName: "milk",
      id: "Item-A",
      createdAt: 10,
      updatedAt: 200,
    });
    whereSpy.mockImplementation(originalWhere);
  });

  it("rejects another item's normalized-name conflict without writing", async () => {
    const database = makeDatabase("grocery-item-update-conflict");
    await database.groceryItems.add(makeItem("Item-A", "Milk"));
    await database.groceryItems.add(makeItem("Item-B", "Bread"));
    const putSpy = vi.spyOn(database.groceryItems, "put");

    await expect(
      updateGroceryItem("Item-A", { name: "  BREAD " }, database),
    ).rejects.toMatchObject({
      code: "GROCERY_ITEM_NAME_CONFLICT",
    });
    expect(putSpy).not.toHaveBeenCalled();
    await expect(database.groceryItems.get("Item-A")).resolves.toMatchObject({
      name: "Milk",
      normalizedName: "milk",
      updatedAt: 1,
    });
  });

  it("uses update validation precedence and stable error codes", async () => {
    const database = makeDatabase("grocery-item-update-validation");

    await expect(
      updateGroceryItem("  ", { name: "", categoryId: "not-approved" }, database),
    ).rejects.toMatchObject({ code: "INVALID_GROCERY_ITEM_ID" });
    await expect(
      updateGroceryItem("Item-A", {}, database),
    ).rejects.toMatchObject({ code: "NO_GROCERY_ITEM_UPDATE_FIELDS" });
    await expect(
      updateGroceryItem("Item-A", { name: "" }, database),
    ).rejects.toMatchObject({ code: "INVALID_GROCERY_ITEM_NAME" });
    await expect(
      updateGroceryItem("Item-A", { categoryId: "not-approved" }, database),
    ).rejects.toMatchObject({ code: "INVALID_CATEGORY_ID" });
    await expect(
      updateGroceryItem("Item-A", { defaultQuantity: 0 }, database),
    ).rejects.toMatchObject({ code: "INVALID_DEFAULT_QUANTITY" });
    await expect(
      updateGroceryItem("Item-A", { defaultQuantity: 1.001 }, database),
    ).rejects.toMatchObject({ code: "INVALID_DEFAULT_QUANTITY" });
    await expect(
      updateGroceryItem("Item-A", { defaultUnit: 42 } as never, database),
    ).rejects.toMatchObject({ code: "INVALID_DEFAULT_UNIT" });
  });

  it("throws for missing records and malformed existing records without a put", async () => {
    const missingDatabase = makeDatabase("grocery-item-update-missing");
    const putSpy = vi.spyOn(missingDatabase.groceryItems, "put");
    await expect(
      updateGroceryItem("missing", { name: "Milk" }, missingDatabase),
    ).rejects.toMatchObject({ code: "GROCERY_ITEM_NOT_FOUND" });
    expect(putSpy).not.toHaveBeenCalled();

    const malformedDatabase = makeDatabase("grocery-item-update-malformed");
    await malformedDatabase.groceryItems.add({
      ...makeItem("Item-A", "Milk"),
      normalizedName: "wrong",
    });
    const malformedPutSpy = vi.spyOn(
      malformedDatabase.groceryItems,
      "put",
    );
    await expect(
      updateGroceryItem("Item-A", { name: "Bread" }, malformedDatabase),
    ).rejects.toMatchObject({ code: "INVALID_GROCERY_ITEM" });
    expect(malformedPutSpy).not.toHaveBeenCalled();
  });

  it("propagates generic read and write failures unchanged", async () => {
    const readDatabase = makeDatabase("grocery-item-update-read-failure");
    await readDatabase.groceryItems.add(makeItem("Item-A", "Milk"));
    const readError = new Error("injected grocery-item read failure");
    const readSpy = vi
      .spyOn(readDatabase.groceryItems, "get")
      .mockRejectedValueOnce(readError);

    await expect(
      updateGroceryItem("Item-A", { name: "Bread" }, readDatabase),
    ).rejects.toBe(readError);
    readSpy.mockRestore();

    const writeDatabase = makeDatabase("grocery-item-update-write-failure");
    await writeDatabase.groceryItems.add(makeItem("Item-A", "Milk"));
    const writeError = new Error("injected grocery-item write failure");
    vi.spyOn(writeDatabase.groceryItems, "put").mockRejectedValueOnce(
      writeError,
    );

    await expect(
      updateGroceryItem("Item-A", { name: "Bread" }, writeDatabase),
    ).rejects.toBe(writeError);
  });

  it("performs one put for real updates and propagates put failures unchanged", async () => {
    const database = makeDatabase("grocery-item-update-write-count");
    await database.groceryItems.add(makeItem("Item-A", "Milk"));
    vi.spyOn(Date, "now").mockReturnValue(200);
    const groceryAdd = vi.spyOn(database.groceryItems, "add");
    const groceryPut = vi.spyOn(database.groceryItems, "put");
    const groceryDelete = vi.spyOn(database.groceryItems, "delete");

    await updateGroceryItem(
      "Item-A",
      {
        name: "Bread",
        categoryId: "bakery",
        defaultQuantity: 1.5,
        defaultUnit: "loaf",
      },
      database,
    );
    expect(groceryAdd).not.toHaveBeenCalled();
    expect(groceryPut).toHaveBeenCalledTimes(1);
    expect(groceryDelete).not.toHaveBeenCalled();

    const constraintDatabase = makeDatabase("grocery-item-update-put-constraint");
    await constraintDatabase.groceryItems.add(makeItem("Item-B", "Milk"));
    const constraint = new Dexie.ConstraintError("injected update constraint");
    vi.spyOn(constraintDatabase.groceryItems, "put").mockRejectedValueOnce(
      constraint,
    );
    const originalWhere = constraintDatabase.groceryItems.where.bind(
      constraintDatabase.groceryItems,
    );
    const whereSpy = vi
      .spyOn(constraintDatabase.groceryItems, "where")
      .mockImplementation(originalWhere);

    const error = await updateGroceryItem(
      "Item-B",
      { name: "Bread" },
      constraintDatabase,
    ).catch((caught: unknown) => caught);
    expect(error).toBe(constraint);
    expect(whereSpy).toHaveBeenCalledTimes(1);
  });

  it("does not modify shopping-list entries, associations, lists, stores, branches, or unrelated items", async () => {
    const database = makeDatabase("grocery-item-update-related-records");
    await database.groceryItems.add({
      ...makeItem("Item-A", "Milk"),
      createdAt: 10,
      updatedAt: 10,
    });
    await database.groceryItems.add(makeItem("Item-B", "Bread"));
    await database.storeItemAssociations.add({
      id: "Assoc-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
    } as never);
    await database.shoppingListEntries.add({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: 3.5,
      unit: "can",
    } as never);
    await database.storeBranches.add({ id: "Branch-A", storeId: "Store-A" } as never);
    await database.shoppingLists.add({ id: "List-A", storeBranchId: "Branch-A" } as never);
    await database.stores.add({ id: "Store-A", name: "Market" } as never);

    const beforeAssociations = await database.storeItemAssociations.toArray();
    const beforeEntries = await database.shoppingListEntries.toArray();
    const beforeLists = await database.shoppingLists.toArray();
    const beforeBranches = await database.storeBranches.toArray();
    const beforeStores = await database.stores.toArray();
    const beforeUnrelated = await database.groceryItems.get("Item-B");
    vi.spyOn(Date, "now").mockReturnValue(200);

    const putSpies = [
      vi.spyOn(database.storeItemAssociations, "put"),
      vi.spyOn(database.shoppingListEntries, "put"),
      vi.spyOn(database.shoppingLists, "put"),
      vi.spyOn(database.storeBranches, "put"),
      vi.spyOn(database.stores, "put"),
    ];
    const addSpies = [
      vi.spyOn(database.storeItemAssociations, "add"),
      vi.spyOn(database.shoppingListEntries, "add"),
      vi.spyOn(database.shoppingLists, "add"),
      vi.spyOn(database.storeBranches, "add"),
      vi.spyOn(database.stores, "add"),
    ];
    const deleteSpies = [
      vi.spyOn(database.storeItemAssociations, "delete"),
      vi.spyOn(database.shoppingListEntries, "delete"),
      vi.spyOn(database.shoppingLists, "delete"),
      vi.spyOn(database.storeBranches, "delete"),
      vi.spyOn(database.stores, "delete"),
    ];

    await updateGroceryItem(
      "Item-A",
      {
        name: "Whole Milk",
        defaultQuantity: 4,
        defaultUnit: "bottle",
      },
      database,
    );

    expect(await database.storeItemAssociations.toArray()).toEqual(
      beforeAssociations,
    );
    expect(await database.shoppingListEntries.toArray()).toEqual(beforeEntries);
    expect(await database.shoppingLists.toArray()).toEqual(beforeLists);
    expect(await database.storeBranches.toArray()).toEqual(beforeBranches);
    expect(await database.stores.toArray()).toEqual(beforeStores);
    expect(await database.groceryItems.get("Item-B")).toEqual(beforeUnrelated);
    await expect(database.shoppingListEntries.get("Entry-A")).resolves
      .toMatchObject({ quantity: 3.5, unit: "can" });
    for (const spy of [...putSpies, ...addSpies, ...deleteSpies]) {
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
