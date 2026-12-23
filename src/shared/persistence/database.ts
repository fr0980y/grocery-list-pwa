/**
 * Dexie persistence schema and singleton readiness lifecycle for the grocery
 * list application.
 *
 * Browser-only initialization assumes IndexedDB is available in the runtime.
 * Initialization failures are exposed as typed errors and singleton readiness
 * is retried on later calls. Closing the exported singleton invalidates its
 * pending or resolved readiness state; custom database instances are opened
 * directly.
 */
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

  /**
   * Creates a typed database initialization error.
   *
   * @param message Human-readable initialization failure description.
   * @param cause Underlying IndexedDB or Dexie error, or undefined when the
   * browser does not provide IndexedDB.
   * @throws Never throws; this constructor creates the error value.
   * @returns This initialized error instance.
   * @remarks The cause is retained for diagnostics without exposing an
   * application fallback or deleting existing database data.
   * @limitations The cause does not provide a browser-independent guarantee
   * about the underlying storage implementation.
   */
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

  /**
   * Creates a grocery-list database schema instance.
   *
   * @param databaseName IndexedDB database name; defaults to grocery-list-pwa.
   * @throws Propagates Dexie constructor errors if schema setup is invalid.
   * @returns This initialized database instance.
   * @remarks Database version 1 defines the tables and indexes. Database
   * version 2 preserves the same schema and adds empty route history to
   * existing shopping-list records that do not already own the field.
   * @lifecycle The instance is not opened until openDatabase or Dexie access
   * requests IndexedDB access.
   * @limitations It does not delete or recreate data for migrations or open
   * failures.
   * @assumptions IndexedDB availability is validated by openDatabase at runtime.
   */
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

    this.version(2).stores({
      stores: "&id,&normalizedName",
      storeBranches: "&id,storeId,&[storeId+normalizedName]",
      groceryItems: "&id,&normalizedName",
      storeItemAssociations:
        "&id,storeBranchId,groceryItemId,&[storeBranchId+groceryItemId]",
      shoppingLists: "&id,&storeBranchId",
      shoppingListEntries:
        "&id,shoppingListId,groceryItemId,&[shoppingListId+groceryItemId]",
    }).upgrade((transaction) => {
      return transaction
        .table("shoppingLists")
        .toCollection()
        .modify((record: Record<string, unknown>) => {
          if (!Object.prototype.hasOwnProperty.call(record, "routeVisits")) {
            record.routeVisits = [];
          }
        });
    });
  }

  /**
   * Closes the database and invalidates exported singleton readiness.
   *
   * @returns Nothing; Dexie closes the underlying database synchronously.
   * @remarks Only the exported db singleton clears cached singleton readiness;
   * custom GroceryListDatabase instances preserve independent open behavior.
   * @lifecycle Singleton readiness is cleared before super.close(), so a later
   * readiness call cannot reuse an open promise invalidated by this close.
   * @limitations It does not cancel a pending Dexie open promise; callers or
   * tests that open the database must handle that promise's eventual outcome.
   */
  override close(): void {
    if (this === db) {
      singletonReadiness = null;
    }
    super.close();
  }
}

export const db = new GroceryListDatabase();

interface SingletonReadinessState {
  promise: Promise<GroceryListDatabase>;
  resolved: boolean;
}

let singletonReadiness: SingletonReadinessState | null = null;

/**
 * Opens a database instance and normalizes open failures as typed errors.
 *
 * @param database Database instance to open; defaults to the exported singleton.
 * @returns A promise resolving to the open database instance.
 * @throws Rejects with GroceryListDatabaseInitializationError when IndexedDB
 * is unsupported or Dexie cannot initialize the database.
 * @remarks Already-open databases resolve immediately without another open call.
 * @lifecycle Opening persists until Dexie reports success or failure; this
 * function does not close the instance.
 * @assumptions The caller uses the database instance associated with the
 * supplied IndexedDB name.
 * @limitations It does not recover corrupted schemas or delete existing data.
 */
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

/**
 * Returns readiness for the singleton or directly opens a custom instance.
 *
 * @param database Database instance to make ready; defaults to the exported singleton.
 * @returns A promise resolving to the open database instance.
 * @throws Rejects with GroceryListDatabaseInitializationError for unsupported
 * IndexedDB or initialization failure.
 * @remarks Custom instances bypass singleton caching. For the singleton,
 * concurrent calls share the same in-flight or resolved readiness promise.
 * @lifecycle A pending or resolved singleton promise is invalidated if db is
 * closed, causing the next call to reopen db and establish a fresh promise.
 * Initialization failures clear cached singleton readiness so a later call retries.
 * @assumptions IndexedDB availability and Dexie open state can be checked safely
 * in the browser runtime.
 * @limitations Pending calls are not detached from Dexie close/open operations;
 * closing and reopening db outside a call can only be detected on the next call.
 */
export function getDatabaseReadiness(
  database: GroceryListDatabase = db,
): Promise<GroceryListDatabase> {
  if (database === db) {
    if (
      singletonReadiness &&
      singletonReadiness.resolved &&
      !database.isOpen()
    ) {
      singletonReadiness = null;
    }

    if (!singletonReadiness) {
      const promise = openDatabase(database);
      const state: SingletonReadinessState = { promise, resolved: false };
      singletonReadiness = state;
      void promise.then(
        () => {
          if (singletonReadiness === state) {
            state.resolved = true;
          }
        },
        () => {
          if (singletonReadiness === state) {
            singletonReadiness = null;
          }
        },
      );
      return promise;
    }
    return singletonReadiness.promise;
  }
  return openDatabase(database);
}
