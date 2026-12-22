import Dexie, { Table } from "dexie";
import type {
  GroceryItem,
  ShoppingList,
  ShoppingListEntry,
  Store,
  StoreBranch,
  StoreItemAssociation,
} from "@/shared/domain";

export type StoreRecord = Store & { normalizedName: string };
export type StoreBranchRecord = StoreBranch & { normalizedName: string };
export type GroceryItemRecord = GroceryItem & { normalizedName: string };

export class GroceryListDatabaseInitializationError extends Error {
  readonly name = "GroceryListDatabaseInitializationError";

  constructor(
    message: string,
    readonly cause: unknown,
  ) {
    super(message);
    this.cause = cause;
  }
}

export class GroceryListDatabase extends Dexie {
  readonly stores!: Table<StoreRecord, string>;
  readonly storeBranches!: Table<StoreBranchRecord, string>;
  readonly groceryItems!: Table<GroceryItemRecord, string>;
  readonly storeItemAssociations!: Table<StoreItemAssociation, string>;
  readonly shoppingLists!: Table<ShoppingList, string>;
  readonly shoppingListEntries!: Table<ShoppingListEntry, string>;

  constructor(databaseName = "grocery-list-pwa") {
    super(databaseName);

    this.version(1).stores({
      stores: "&id,&normalizedName",
      storeBranches: "&id,storeId,&[storeId+normalizedName]",
      groceryItems: "&id,&normalizedName",
      storeItemAssociations:
        "&id,storeBranchId,groceryItemId,&[storeBranchId+groceryItemId]",
      shoppingLists: "&id,&storeBranchId",
      shoppingListEntries:
        "&id,shoppingListId,groceryItemId,&[shoppingListId+groceryItemId]",
    });

    // Migration foundation: future schema changes belong as additional
    // Dexie versions here. No recovery or database recreation is performed.
  }
}

export const db = new GroceryListDatabase();

let readinessPromise: Promise<GroceryListDatabase> | null = null;

export function openDatabase(
  database: GroceryListDatabase = db,
): Promise<GroceryListDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(
      new GroceryListDatabaseInitializationError(
        "The local database is unavailable because IndexedDB is not supported in this environment.",
        undefined,
      ),
    );
  }

  if (database.isOpen()) return Promise.resolve(database);

  return database.open().then(
    () => database,
    (cause: unknown) => {
      throw new GroceryListDatabaseInitializationError(
        "The local database could not be initialized.",
        cause,
      );
    },
  );
}

export function getDatabaseReadiness(
  database: GroceryListDatabase = db,
): Promise<GroceryListDatabase> {
  if (database === db) {
    if (!readinessPromise) {
      const promise = openDatabase(database);
      readinessPromise = promise;
      void promise.catch(() => {
        if (readinessPromise === promise) {
          readinessPromise = null;
        }
      });
    }
    return readinessPromise;
  }
  return openDatabase(database);
}
