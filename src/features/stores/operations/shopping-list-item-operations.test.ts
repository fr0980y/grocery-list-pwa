/** Focused integration tests for combined grocery-item shopping-list operations. */
import "fake-indexeddb/auto";
import { afterEach, describe, expect, it, vi } from "vitest";
import Dexie from "dexie";
import {
  GroceryListDatabase,
  type GroceryItemRecord,
} from "../../../shared/persistence";
import {
  addExistingGroceryItemToShoppingList,
  createAndAddGroceryItemToShoppingList,
  GroceryCatalogRetrievalError,
  ShoppingListItemOperationError,
  GroceryItemOperationError,
  CombinedShoppingListItemOperationError,
  type GroceryItemOperationErrorCode,
} from "./index";

const databases: GroceryListDatabase[] = [];

const makeDatabase = (name: string): GroceryListDatabase => {
  const database = new GroceryListDatabase(name);
  databases.push(database);
  return database;
};

afterEach(() => {
  for (const database of databases.splice(0)) database.close();
  vi.restoreAllMocks();
});

describe("combined shopping-list item operations", () => {
  const seedBranchAndList = async (
    database: GroceryListDatabase,
    branchId = "Branch-A",
  ) => {
    await database.storeBranches.add({
      id: branchId,
      storeId: "Store-A",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.shoppingLists.add({
      id: "List-A",
      storeBranchId: branchId,
      nextAddSequence: 7,
      nextPurchaseSequence: 3,
      routeVisits: [],
      createdAt: 1,
      updatedAt: 1,
    });
  };

  it("preserves legacy GroceryItem error class and code aliases", () => {
    expect(GroceryItemOperationError).toBe(ShoppingListItemOperationError);
    expect(CombinedShoppingListItemOperationError).toBe(
      ShoppingListItemOperationError,
    );

    const legacyCode: GroceryItemOperationErrorCode =
      "INVALID_CATEGORY_ID";
    expect(legacyCode).toBe("INVALID_CATEGORY_ID");
  });

  it.each([
    ["blank id", { id: "" }],
    ["whitespace-padded id", { id: "  Item-A  " }],
    ["blank name", { name: "" }],
    ["whitespace-padded name", { name: "  Milk  " }],
    ["non-string name", { name: 123 }],
    ["malformed normalized name", { normalizedName: "wrong" }],
    ["missing normalized name", { normalizedName: undefined }],
    ["non-string normalized name", { normalizedName: 123 }],
    ["invalid category", { categoryId: "not-approved" }],
    ["non-string category", { categoryId: 123 }],
    ["non-number default quantity", { defaultQuantity: "2" }],
    ["zero default quantity", { defaultQuantity: 0 }],
    ["negative default quantity", { defaultQuantity: -1 }],
    ["NaN default quantity", { defaultQuantity: NaN }],
    ["positive-infinity default quantity", { defaultQuantity: Infinity }],
    ["negative-infinity default quantity", { defaultQuantity: -Infinity }],
    ["excess cent precision default quantity", { defaultQuantity: 1.001 }],
    ["invalid default unit", { defaultUnit: "" }],
    ["untrimmed default unit", { defaultUnit: " carton " }],
    ["non-string default unit", { defaultUnit: 123 }],
    ["invalid created timestamp", { createdAt: -1 }],
    ["unsafe created timestamp", { createdAt: Number.MAX_SAFE_INTEGER + 1 }],
    ["non-integral created timestamp", { createdAt: 1.5 }],
    ["NaN created timestamp", { createdAt: NaN }],
    ["infinite created timestamp", { createdAt: Infinity }],
    ["invalid updated timestamp", { updatedAt: -1 }],
    ["unsafe updated timestamp", { updatedAt: Number.MAX_SAFE_INTEGER + 1 }],
    ["non-integral updated timestamp", { updatedAt: 1.5 }],
    ["NaN updated timestamp", { updatedAt: NaN }],
    ["infinite updated timestamp", { updatedAt: -Infinity }],
  ])(
    "existing-item addition rejects malformed persisted grocery items: %s",
    async (_description, patch) => {
      const database = makeDatabase(
        `combined-existing-invalid-item-${String(_description).replaceAll(" ", "-")}`,
      );
      await seedBranchAndList(database);
      const malformedRecord = {
        id: "Item-A",
        name: "Milk",
        normalizedName: "milk",
        categoryId: null,
        defaultQuantity: 2,
        defaultUnit: "carton",
        createdAt: 1,
        updatedAt: 1,
        ...patch,
      } as GroceryItemRecord;
      await database.groceryItems.add(malformedRecord);
      if (malformedRecord.id !== "Item-A") {
        vi.spyOn(database.groceryItems, "get").mockResolvedValueOnce(
          malformedRecord,
        );
      }
      const listBefore = await database.shoppingLists.get("List-A");
      const entryLookup = vi.spyOn(database.shoppingListEntries, "where");
      const associationLookup = vi.spyOn(
        database.storeItemAssociations,
        "where",
      );

      const error = await addExistingGroceryItemToShoppingList(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ).catch((caught: unknown) => caught);

      expect(error).toBeInstanceOf(GroceryCatalogRetrievalError);
      expect(error).toMatchObject({
        code: "INVALID_GROCERY_ITEM",
        message: "The persisted grocery item record is invalid.",
      });
      expect(entryLookup).not.toHaveBeenCalled();
      expect(associationLookup).not.toHaveBeenCalled();
      await expect(database.storeItemAssociations.count()).resolves.toBe(0);
      await expect(database.shoppingListEntries.count()).resolves.toBe(0);
      await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
        listBefore,
      );
    },
  );

  it("existing-item addition rejects a persisted grocery-item ID mismatch before writes", async () => {
    const database = makeDatabase("combined-existing-item-id-mismatch");
    await seedBranchAndList(database);
    vi.spyOn(database.groceryItems, "get").mockResolvedValueOnce({
      id: "Item-B",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: 2,
      defaultUnit: "carton",
      createdAt: 1,
      updatedAt: 1,
    });
    const listBefore = await database.shoppingLists.get("List-A");
    const entryLookup = vi.spyOn(database.shoppingListEntries, "where");
    const associationLookup = vi.spyOn(
      database.storeItemAssociations,
      "where",
    );

    const error = await addExistingGroceryItemToShoppingList(
      { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
      database,
    ).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(GroceryCatalogRetrievalError);
    expect(error).toMatchObject({
      code: "INVALID_GROCERY_ITEM",
      message: "The persisted grocery item record is invalid.",
    });
    expect(entryLookup).not.toHaveBeenCalled();
    expect(associationLookup).not.toHaveBeenCalled();
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
  });

  it("existing-item addition normalizes the requested ID and uses normalized public and entry IDs", async () => {
    const database = makeDatabase("combined-existing-normalized-requested-id");
    await seedBranchAndList(database);
    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: 2,
      defaultUnit: "carton",
      createdAt: 1,
      updatedAt: 1,
    });

    const result = await addExistingGroceryItemToShoppingList(
      { storeBranchId: "Branch-A", groceryItemId: "  Item-A  " },
      database,
    );

    expect(result.groceryItem.id).toBe("Item-A");
    expect(result.shoppingListEntry.groceryItemId).toBe("Item-A");
    expect(result.storeItemAssociation.groceryItemId).toBe("Item-A");
  });

  it.each([
    ["null", null],
    ["positive", 2],
    ["cent precision", 1.23],
    ["harmless FP noise", 1.2300000000000002],
    ["very large", 1e100],
  ])(
    "existing-item addition accepts a valid persisted default quantity: %s",
    async (_description, defaultQuantity) => {
      const database = makeDatabase(
        `combined-existing-valid-quantity-${String(_description).replaceAll(" ", "-")}`,
      );
      await seedBranchAndList(database);
      await database.groceryItems.add({
        id: "Item-A",
        name: "Milk",
        normalizedName: "milk",
        categoryId: null,
        defaultQuantity,
        defaultUnit: "carton",
        createdAt: 1,
        updatedAt: 1,
      } as GroceryItemRecord);

      const result = await addExistingGroceryItemToShoppingList(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      );

      expect(result.groceryItem.defaultQuantity).toBe(defaultQuantity);
      expect(result.shoppingListEntry.quantity).toBe(defaultQuantity);
    },
  );

  it("malformed persisted item takes precedence over an existing duplicate entry", async () => {
    const database = makeDatabase(
      "combined-malformed-item-existing-entry-precedence",
    );
    await seedBranchAndList(database);
    await database.groceryItems.add({
      id: "Item-A",
      name: "",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    } as GroceryItemRecord);
    await database.shoppingListEntries.add({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: null,
      unit: null,
      addSequence: 1,
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
      createdAt: 1,
      updatedAt: 1,
    });
    const listBefore = await database.shoppingLists.get("List-A");
    const entryLookup = vi.spyOn(database.shoppingListEntries, "where");
    const associationLookup = vi.spyOn(
      database.storeItemAssociations,
      "where",
    );
    const entryWrite = vi.spyOn(database.shoppingListEntries, "add");
    const associationWrite = vi.spyOn(database.storeItemAssociations, "add");
    const listWrite = vi.spyOn(database.shoppingLists, "put");

    const error = await addExistingGroceryItemToShoppingList(
      { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
      database,
    ).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(GroceryCatalogRetrievalError);
    expect(error).toMatchObject({
      code: "INVALID_GROCERY_ITEM",
      message: "The persisted grocery item record is invalid.",
    });
    expect(entryLookup).not.toHaveBeenCalled();
    expect(associationLookup).not.toHaveBeenCalled();
    expect(entryWrite).not.toHaveBeenCalled();
    expect(associationWrite).not.toHaveBeenCalled();
    expect(listWrite).not.toHaveBeenCalled();
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
    await expect(database.shoppingListEntries.count()).resolves.toBe(1);
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
  });

  it("existing-item addition throws an error caught through both legacy class names", async () => {
    const database = makeDatabase("combined-existing-legacy-error-class");
    await seedBranchAndList(database);
    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.shoppingLists.put({
      id: "List-A",
      storeBranchId: "Branch-A",
      nextAddSequence: 0,
      nextPurchaseSequence: 3,
      routeVisits: [],
      createdAt: 1,
      updatedAt: 1,
    });

    const error = await addExistingGroceryItemToShoppingList(
      { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
      database,
    ).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ShoppingListItemOperationError);
    expect(error).toBeInstanceOf(GroceryItemOperationError);
    expect(error).toMatchObject({ code: "INVALID_ADD_SEQUENCE_COUNTER" });
  });

  it("new-item creation throws an error caught through both legacy class names", async () => {
    const database = makeDatabase("combined-create-legacy-error-class");
    await seedBranchAndList(database);
    await database.shoppingLists.put({
      id: "List-A",
      storeBranchId: "Branch-A",
      nextAddSequence: 0,
      nextPurchaseSequence: 3,
      routeVisits: [],
      createdAt: 1,
      updatedAt: 1,
    });

    const error = await createAndAddGroceryItemToShoppingList(
      { storeBranchId: "Branch-A", name: "Milk" },
      database,
    ).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ShoppingListItemOperationError);
    expect(error).toBeInstanceOf(GroceryItemOperationError);
    expect(error).toMatchObject({ code: "INVALID_ADD_SEQUENCE_COUNTER" });
  });

  it.each([
    ["zero", 0],
    ["negative", -1],
    ["fractional", 1.5],
    ["NaN", NaN],
    ["positive infinity", Infinity],
    ["negative infinity", -Infinity],
    ["boundary that cannot be incremented safely", Number.MAX_SAFE_INTEGER - 1],
    ["maximum safe integer", Number.MAX_SAFE_INTEGER],
    ["outside safe range", Number.MAX_SAFE_INTEGER + 1],
  ])("existing-item addition rejects invalid nextAddSequence: %s", async (_description, nextAddSequence) => {
    const database = makeDatabase(`combined-existing-invalid-add-${String(nextAddSequence)}`);
    await seedBranchAndList(database);
    await database.shoppingLists.put({
      id: "List-A",
      storeBranchId: "Branch-A",
      nextAddSequence,
      nextPurchaseSequence: 3,
      routeVisits: [],
      createdAt: 1,
      updatedAt: 1,
    });
    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    });
    const listBefore = await database.shoppingLists.get("List-A");

    await expect(
      addExistingGroceryItemToShoppingList(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_ADD_SEQUENCE_COUNTER" });
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
  });

  it("existing-item addition accepts the highest safe allocation boundary", async () => {
    const database = makeDatabase("combined-existing-add-safe-boundary");
    await seedBranchAndList(database);
    await database.shoppingLists.put({
      id: "List-A",
      storeBranchId: "Branch-A",
      nextAddSequence: Number.MAX_SAFE_INTEGER - 2,
      nextPurchaseSequence: 3,
      routeVisits: [],
      createdAt: 1,
      updatedAt: 1,
    });
    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    });

    const result = await addExistingGroceryItemToShoppingList(
      { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
      database,
    );

    expect(result.shoppingListEntry.addSequence).toBe(
      Number.MAX_SAFE_INTEGER - 2,
    );
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextAddSequence: Number.MAX_SAFE_INTEGER - 1,
    });
  });

  it("existing-item addition rejects an add counter that cannot be incremented safely", async () => {
    const database = makeDatabase("combined-existing-add-unsafe-boundary");
    await seedBranchAndList(database);
    await database.shoppingLists.put({
      id: "List-A",
      storeBranchId: "Branch-A",
      nextAddSequence: Number.MAX_SAFE_INTEGER - 1,
      nextPurchaseSequence: 3,
      routeVisits: [],
      createdAt: 1,
      updatedAt: 1,
    });
    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    });
    const listBefore = await database.shoppingLists.get("List-A");

    await expect(
      addExistingGroceryItemToShoppingList(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_ADD_SEQUENCE_COUNTER" });
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
  });

  it.each([
    ["zero", 0],
    ["negative", -1],
    ["fractional", 1.5],
    ["NaN", NaN],
    ["positive infinity", Infinity],
    ["negative infinity", -Infinity],
    ["boundary that cannot be incremented safely", Number.MAX_SAFE_INTEGER - 1],
    ["maximum safe integer", Number.MAX_SAFE_INTEGER],
    ["outside safe range", Number.MAX_SAFE_INTEGER + 1],
  ])("new-item creation rejects invalid nextAddSequence: %s", async (_description, nextAddSequence) => {
    const database = makeDatabase(`combined-create-invalid-add-${String(nextAddSequence)}`);
    await seedBranchAndList(database);
    await database.shoppingLists.put({
      id: "List-A",
      storeBranchId: "Branch-A",
      nextAddSequence,
      nextPurchaseSequence: 3,
      routeVisits: [],
      createdAt: 1,
      updatedAt: 1,
    });
    const listBefore = await database.shoppingLists.get("List-A");

    await expect(
      createAndAddGroceryItemToShoppingList(
        { storeBranchId: "Branch-A", name: "Milk" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_ADD_SEQUENCE_COUNTER" });
    await expect(database.groceryItems.count()).resolves.toBe(0);
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
  });

  it("new-item creation accepts the highest safe allocation boundary", async () => {
    const database = makeDatabase("combined-create-add-safe-boundary");
    await seedBranchAndList(database);
    await database.shoppingLists.put({
      id: "List-A",
      storeBranchId: "Branch-A",
      nextAddSequence: Number.MAX_SAFE_INTEGER - 2,
      nextPurchaseSequence: 3,
      routeVisits: [],
      createdAt: 1,
      updatedAt: 1,
    });

    const result = await createAndAddGroceryItemToShoppingList(
      { storeBranchId: "Branch-A", name: "Milk" },
      database,
    );

    expect(result.shoppingListEntry.addSequence).toBe(
      Number.MAX_SAFE_INTEGER - 2,
    );
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextAddSequence: Number.MAX_SAFE_INTEGER - 1,
    });
  });

  it("existing-item addition rejects null persisted association location", async () => {
    const database = makeDatabase("combined-existing-null-association-location");
    await seedBranchAndList(database);
    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: null,
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    } as never);
    const listBefore = await database.shoppingLists.get("List-A");

    await expect(
      addExistingGroceryItemToShoppingList(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_PURCHASE_DESTINATION" });
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
  });

  it("existing-item addition rejects invalid persisted location shape", async () => {
    const database = makeDatabase("combined-existing-invalid-association-location");
    await seedBranchAndList(database);
    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Department", departmentId: "unknown" },
      isRegular: false,
      createdAt: 1,
      updatedAt: 1,
    } as never);
    const listBefore = await database.shoppingLists.get("List-A");

    await expect(
      addExistingGroceryItemToShoppingList(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_PURCHASE_DESTINATION" });
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
  });

  it("existing-item addition rejects non-boolean regular designation", async () => {
    const database = makeDatabase("combined-existing-invalid-association-regular");
    await seedBranchAndList(database);
    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Unassigned" },
      isRegular: "yes",
      createdAt: 1,
      updatedAt: 1,
    } as never);
    const listBefore = await database.shoppingLists.get("List-A");

    await expect(
      addExistingGroceryItemToShoppingList(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_PURCHASE_STATE" });
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toEqual(
      listBefore,
    );
  });

  it("new-item creation rejects null persisted association location and rolls back", async () => {
    const database = makeDatabase("combined-create-null-association-location");
    await seedBranchAndList(database);
    const originalAdd = database.storeItemAssociations.add.bind(
      database.storeItemAssociations,
    );
    vi.spyOn(database.storeItemAssociations, "add").mockImplementationOnce(
      (record) => originalAdd({ ...record, location: null } as never),
    );

    await expect(
      createAndAddGroceryItemToShoppingList(
        { storeBranchId: "Branch-A", name: "Milk" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_PURCHASE_DESTINATION" });
    await expect(database.groceryItems.count()).resolves.toBe(0);
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
  });

  it("new-item creation rejects invalid persisted location shape and rolls back", async () => {
    const database = makeDatabase("combined-create-invalid-association-location");
    await seedBranchAndList(database);
    const originalAdd = database.storeItemAssociations.add.bind(
      database.storeItemAssociations,
    );
    vi.spyOn(database.storeItemAssociations, "add").mockImplementationOnce(
      (record) =>
        originalAdd({
          ...record,
          location: { type: "Department", departmentId: "unknown" },
        } as never),
    );

    await expect(
      createAndAddGroceryItemToShoppingList(
        { storeBranchId: "Branch-A", name: "Milk" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_PURCHASE_DESTINATION" });
    await expect(database.groceryItems.count()).resolves.toBe(0);
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
  });

  it("new-item creation rejects non-boolean regular designation and rolls back", async () => {
    const database = makeDatabase("combined-create-invalid-association-regular");
    await seedBranchAndList(database);
    const originalAdd = database.storeItemAssociations.add.bind(
      database.storeItemAssociations,
    );
    vi.spyOn(database.storeItemAssociations, "add").mockImplementationOnce(
      (record) => originalAdd({ ...record, isRegular: "yes" } as never),
    );

    await expect(
      createAndAddGroceryItemToShoppingList(
        { storeBranchId: "Branch-A", name: "Milk" },
        database,
      ),
    ).rejects.toMatchObject({ code: "INVALID_PURCHASE_STATE" });
    await expect(database.groceryItems.count()).resolves.toBe(0);
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
  });

  it("creates and adds a new item with new defaults and increments sequence", async () => {
    const database = makeDatabase("combined-create-success");
    await seedBranchAndList(database);
    vi.spyOn(Date, "now").mockReturnValue(500);

    const result = await createAndAddGroceryItemToShoppingList(
      {
        storeBranchId: "  Branch-A ",
        name: "  Almond Milk ",
        categoryId: "dairy-eggs",
        defaultQuantity: 2.5,
        defaultUnit: " bottle ",
      },
      database,
    );

    expect(result.groceryItem).toMatchObject({
      name: "Almond Milk",
      categoryId: "dairy-eggs",
      defaultQuantity: 2.5,
      defaultUnit: "bottle",
    });
    expect(result.groceryItem).not.toHaveProperty("normalizedName");
    expect(result.storeItemAssociation).toMatchObject({
      storeBranchId: "Branch-A",
      groceryItemId: result.groceryItem.id,
      location: { type: "Unassigned" },
      isRegular: false,
    });
    expect(result.shoppingListEntry).toMatchObject({
      shoppingListId: "List-A",
      groceryItemId: result.groceryItem.id,
      quantity: 2.5,
      unit: "bottle",
      addSequence: 7,
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
    });
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextAddSequence: 8,
      updatedAt: 500,
    });
  });

  it("rolls back the create operation after an association insertion failure", async () => {
    const database = makeDatabase("combined-create-association-failure");
    await seedBranchAndList(database);
    const injected = new Error("injected create association failure");
    vi.spyOn(database.storeItemAssociations, "add").mockRejectedValueOnce(
      injected,
    );

    await expect(
      createAndAddGroceryItemToShoppingList(
        { storeBranchId: "Branch-A", name: "Milk" },
        database,
      ),
    ).rejects.toBe(injected);

    await expect(database.groceryItems.count()).resolves.toBe(0);
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextAddSequence: 7,
    });

    const recovered = await createAndAddGroceryItemToShoppingList(
      { storeBranchId: "Branch-A", name: "Oat Milk" },
      database,
    );
    expect(recovered.groceryItem.name).toBe("Oat Milk");
    await expect(database.groceryItems.count()).resolves.toBe(1);
    await expect(database.storeItemAssociations.count()).resolves.toBe(1);
    await expect(database.shoppingListEntries.count()).resolves.toBe(1);
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextAddSequence: 8,
    });
  });

  it("rolls back the create operation after a shopping-list entry insertion failure", async () => {
    const database = makeDatabase("combined-create-entry-failure");
    await seedBranchAndList(database);
    const injected = new Error("injected create entry failure");
    vi.spyOn(database.shoppingListEntries, "add").mockRejectedValueOnce(
      injected,
    );

    await expect(
      createAndAddGroceryItemToShoppingList(
        { storeBranchId: "Branch-A", name: "Milk" },
        database,
      ),
    ).rejects.toBe(injected);

    await expect(database.groceryItems.count()).resolves.toBe(0);
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextAddSequence: 7,
    });

    const recovered = await createAndAddGroceryItemToShoppingList(
      { storeBranchId: "Branch-A", name: "Oat Milk" },
      database,
    );
    expect(recovered.groceryItem.name).toBe("Oat Milk");
    await expect(database.groceryItems.count()).resolves.toBe(1);
    await expect(database.storeItemAssociations.count()).resolves.toBe(1);
    await expect(database.shoppingListEntries.count()).resolves.toBe(1);
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextAddSequence: 8,
    });
  });

  it("adds an existing item and preserves an existing association exactly", async () => {
    const database = makeDatabase("combined-add-existing");
    await seedBranchAndList(database);
    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: 3,
      defaultUnit: "carton",
      createdAt: 1,
      updatedAt: 1,
    });
    await database.storeItemAssociations.add({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Aisle", aisleNumber: 4 },
      isRegular: true,
      createdAt: 1,
      updatedAt: 1,
    });

    const result = await addExistingGroceryItemToShoppingList(
      { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
      database,
    );

    expect(result.storeItemAssociation).toEqual({
      id: "Association-A",
      storeBranchId: "Branch-A",
      groceryItemId: "Item-A",
      location: { type: "Aisle", aisleNumber: 4 },
      isRegular: true,
      createdAt: 1,
      updatedAt: 1,
    });
    expect(result.shoppingListEntry).toMatchObject({
      addSequence: 7,
      quantity: 3,
      unit: "carton",
    });
  });

  it("rejects missing branches and shopping lists", async () => {
    const database = makeDatabase("combined-missing");

    await expect(
      addExistingGroceryItemToShoppingList(
        { storeBranchId: "missing", groceryItemId: "item" },
        database,
      ),
    ).rejects.toMatchObject({ code: "STORE_BRANCH_NOT_FOUND" });

    await database.storeBranches.add({
      id: "Branch-A",
      storeId: "Store-A",
      name: "Downtown",
      normalizedName: "downtown",
      lastUsedAisleNumber: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await expect(
      createAndAddGroceryItemToShoppingList(
        { storeBranchId: "Branch-A", name: "Milk" },
        database,
      ),
    ).rejects.toMatchObject({ code: "SHOPPING_LIST_NOT_FOUND" });
  });

  it("rejects create name conflicts and never switches to existing-item behavior", async () => {
    const database = makeDatabase("combined-name-conflict");
    await seedBranchAndList(database);
    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      createAndAddGroceryItemToShoppingList(
        { storeBranchId: "Branch-A", name: "  MILK " },
        database,
      ),
    ).rejects.toMatchObject({
      code: "GROCERY_ITEM_NAME_CONFLICT",
    });
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
  });

  it("rejects a purchased duplicate entry", async () => {
    const database = makeDatabase("combined-entry-conflict");
    await seedBranchAndList(database);
    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });
    await database.shoppingListEntries.add({
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: null,
      unit: null,
      addSequence: 1,
      isPurchased: true,
      purchaseSequence: 1,
      purchasedAt: 100,
      createdAt: 1,
      updatedAt: 1,
    });

    await expect(
      addExistingGroceryItemToShoppingList(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ),
    ).rejects.toMatchObject({
      code: "SHOPPING_LIST_ENTRY_ALREADY_EXISTS",
    });
  });

  it("rejects an unchecked duplicate entry without creating associations or entries", async () => {
    const database = makeDatabase("combined-unchecked-entry-conflict");
    await seedBranchAndList(database);
    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });
    const seededEntry = {
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: null,
      unit: null,
      addSequence: 1,
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
      createdAt: 1,
      updatedAt: 1,
    };
    await database.shoppingListEntries.add(seededEntry);

    await expect(
      addExistingGroceryItemToShoppingList(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
      ),
    ).rejects.toMatchObject({
      code: "SHOPPING_LIST_ENTRY_ALREADY_EXISTS",
    });

    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
    await expect(database.shoppingListEntries.count()).resolves.toBe(1);
    await expect(database.shoppingListEntries.get("Entry-A")).resolves.toEqual(
      seededEntry,
    );
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
      nextAddSequence: 7,
    });
  });

  it("translates an injected entry constraint only after confirming a matching record", async () => {
    const database = makeDatabase("combined-injected-entry-conflict");
    await seedBranchAndList(database);
    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });
    const constraint = new Dexie.ConstraintError("injected entry constraint");
    vi.spyOn(database.shoppingListEntries, "add").mockRejectedValueOnce(
      constraint,
    );

    const originalWhere = database.shoppingListEntries.where.bind(
      database.shoppingListEntries,
    );
    let compoundLookupCount = 0;
    vi.spyOn(database.shoppingListEntries, "where").mockImplementation(
      (index) => {
        if (
          typeof index === "string" &&
          index === "[shoppingListId+groceryItemId]"
        ) {
          compoundLookupCount += 1;
          const lookupResult =
            compoundLookupCount === 1
              ? undefined
              : {
                  id: "Competing",
                  shoppingListId: "List-A",
                  groceryItemId: "Item-A",
                  quantity: null,
                  unit: null,
                  addSequence: 7,
                  isPurchased: false,
                  purchaseSequence: null,
                  purchasedAt: null,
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
      },
    );

    const error = await addExistingGroceryItemToShoppingList(
      { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
      database,
    ).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ShoppingListItemOperationError);
    expect(error).toMatchObject({
      code: "SHOPPING_LIST_ENTRY_ALREADY_EXISTS",
    });
    expect((error as ShoppingListItemOperationError).cause).toBe(constraint);
  });

  it("preserves an injected association write failure instead of inventing a duplicate", async () => {
    const database = makeDatabase("combined-injected-association");
    await seedBranchAndList(database);
    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });
    const injected = new Error("injected association failure");
    vi.spyOn(database.storeItemAssociations, "add").mockRejectedValueOnce(
      injected,
    );

    await expect(
      addExistingGroceryItemToShoppingList(
        { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
        database,
    ),
    ).rejects.toBe(injected);
    await expect(database.groceryItems.count()).resolves.toBe(1);
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
    nextAddSequence: 7,
    });
  });

  it("rolls back a new association after a shopping-list entry insertion failure", async () => {
    const database = makeDatabase("combined-add-existing-entry-failure");
    await seedBranchAndList(database);
    await database.groceryItems.add({
    id: "Item-A",
    name: "Milk",
    normalizedName: "milk",
    categoryId: null,
    defaultQuantity: 2,
    defaultUnit: "carton",
    createdAt: 1,
    updatedAt: 1,
    });
    const injected = new Error("injected add-existing entry failure");
    vi.spyOn(database.shoppingListEntries, "add").mockRejectedValueOnce(
    injected,
    );

    await expect(
    addExistingGroceryItemToShoppingList(
      { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
      database,
    ),
    ).rejects.toBe(injected);

    await expect(database.groceryItems.count()).resolves.toBe(1);
    await expect(database.storeItemAssociations.count()).resolves.toBe(0);
    await expect(database.shoppingListEntries.count()).resolves.toBe(0);
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
    nextAddSequence: 7,
    });

    await expect(
    addExistingGroceryItemToShoppingList(
      { storeBranchId: "Branch-A", groceryItemId: "Item-A" },
      database,
    ),
    ).resolves.toMatchObject({
    shoppingListEntry: {
      groceryItemId: "Item-A",
      quantity: 2,
      unit: "carton",
      addSequence: 7,
    },
    });
    await expect(database.storeItemAssociations.count()).resolves.toBe(1);
    await expect(database.shoppingListEntries.count()).resolves.toBe(1);
    await expect(database.shoppingLists.get("List-A")).resolves.toMatchObject({
    nextAddSequence: 8,
    });
  });

  it("handles a real IndexedDB compound constraint separately from injected failures", async () => {
    const database = makeDatabase("combined-real-compound-constraint");
    await seedBranchAndList(database);
    await database.groceryItems.add({
      id: "Item-A",
      name: "Milk",
      normalizedName: "milk",
      categoryId: null,
      defaultQuantity: null,
      defaultUnit: null,
      createdAt: 1,
      updatedAt: 1,
    });

    const entry = {
      id: "Entry-A",
      shoppingListId: "List-A",
      groceryItemId: "Item-A",
      quantity: null,
      unit: null,
      addSequence: 7,
      isPurchased: false,
      purchaseSequence: null,
      purchasedAt: null,
      createdAt: 1,
      updatedAt: 1,
    };
    await database.shoppingListEntries.add(entry);

    await expect(
      database.shoppingListEntries.add({
        ...entry,
        id: "Entry-B",
        addSequence: 8,
      }),
    ).rejects.toBeInstanceOf(Dexie.ConstraintError);
  });

  it("translates an injected name constraint only after confirming a matching item", async () => {
    const database = makeDatabase("combined-injected-name-conflict");
    await seedBranchAndList(database);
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

    const error = await createAndAddGroceryItemToShoppingList(
      { storeBranchId: "Branch-A", name: "Milk" },
      database,
    ).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ShoppingListItemOperationError);
    expect(error).toMatchObject({ code: "GROCERY_ITEM_NAME_CONFLICT" });
    expect((error as ShoppingListItemOperationError).cause).toBe(constraint);
  });
});
