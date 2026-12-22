/**
 * Store operations for creating, retrieving, listing, and renaming stores.
 *
 * Persistence-only normalized names are handled here and are not exposed
 * through the public Store domain type.
 */
import {
  createTimestamp,
  generateId,
  isValidName,
  normalizeName,
  type Store,
} from "../../shared/domain";
import {
  db,
  getDatabaseReadiness,
  GroceryListDatabase,
  type StoreRecord,
} from "../../shared/persistence";

/**
 * Input for creating a store.
 */
export interface CreateStoreInput {
  /** Display name. Leading and trailing whitespace is trimmed; must contain non-whitespace text. */
  name: string;
}

/**
 * Input for renaming an existing store.
 */
export interface UpdateStoreInput {
  /** Display name. Leading and trailing whitespace is trimmed; must contain non-whitespace text. */
  name: string;
}

/**
 * Stable public error codes returned by store operations.
 *
 * INVALID_STORE_ID rejects a blank or non-string ID. INVALID_STORE_NAME rejects
 * a blank or non-string name. STORE_NOT_FOUND means an update ID has no record.
 * STORE_NAME_CONFLICT means the normalized name belongs to another store or the
 * create/update would violate the database unique index.
 */
export type StoreOperationErrorCode =
  | "INVALID_STORE_ID"
  | "INVALID_STORE_NAME"
  | "STORE_NOT_FOUND"
  | "STORE_NAME_CONFLICT";

/**
 * Typed error for invalid store input, missing stores, or store-name conflicts.
 */
export class StoreOperationError extends Error {
  /** Stable public operation error code. */
  readonly code: StoreOperationErrorCode;

  /** Underlying persistence error for a constraint conflict, when available. */
  readonly cause?: unknown;

  /**
   * Creates a store operation error.
   *
   * @param code Stable operation error code.
   * @param message Optional human-readable explanation.
   * @param cause Optional underlying persistence error.
   */
  constructor(code: StoreOperationErrorCode, message?: string, cause?: unknown) {
    super(message ?? code);
    this.name = "StoreOperationError";
    this.code = code;
    this.cause = cause;
  }
}

/**
 * Removes persistence-only fields before returning a public Store value.
 *
 * @param record Persisted store record.
 * @returns The public Store domain value.
 */
const toStore = (record: StoreRecord): Store => ({
  id: record.id,
  name: record.name,
  createdAt: record.createdAt,
  updatedAt: record.updatedAt,
});

const isValidId = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

/**
 * Rejects whitespace-only or non-string store IDs.
 *
 * @param id ID value to validate.
 * @throws Throws a StoreOperationError with INVALID_STORE_ID.
 */
function rejectInvalidId(id: unknown): asserts id is string {
  if (!isValidId(id)) {
    throw new StoreOperationError(
      "INVALID_STORE_ID",
      "Store id must be a non-empty string.",
    );
  }
}

/**
 * Rejects blank store names.
 *
 * @param name Name value to validate.
 * @throws Throws a StoreOperationError with INVALID_STORE_NAME.
 */
function rejectInvalidName(name: unknown): asserts name is string {
  if (!isValidName(name)) {
    throw new StoreOperationError(
      "INVALID_STORE_NAME",
      "Store name must be a non-empty string.",
    );
  }
}

/**
 * Identifies Dexie unique-index constraint failures.
 *
 * @param error Caught persistence error.
 * @returns True when the error is a Dexie ConstraintError.
 */
const isConstraintError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "name" in error &&
  error.name === "ConstraintError";

/**
 * Creates a store with a trimmed display name and normalized unique name.
 *
 * @param input Store creation input.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The persisted public Store value.
 * @throws Passes through database initialization and non-conflict persistence
 * errors. Throws StoreOperationError with INVALID_STORE_NAME or
 * STORE_NAME_CONFLICT for invalid or duplicate names.
 */
export async function createStore(
  input: CreateStoreInput,
  database: GroceryListDatabase = db,
): Promise<Store> {
  rejectInvalidName(input?.name);
  const name = input.name.trim();
  const normalizedName = normalizeName(name);

  await getDatabaseReadiness(database);

  const timestamp = createTimestamp();
  const record: StoreRecord = {
    id: generateId(),
    name,
    normalizedName,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  try {
    await database.stores.add(record);
  } catch (error: unknown) {
    if (isConstraintError(error)) {
      throw new StoreOperationError(
        "STORE_NAME_CONFLICT",
        "A store with this name already exists.",
        error,
      );
    }
    throw error;
  }

  return toStore(record);
};

/**
 * Retrieves a store by ID.
 *
 * @param id Store ID.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The matching public Store, or undefined when it does not exist.
 * @throws Throws StoreOperationError with INVALID_STORE_ID for a blank ID.
 * Passes through database initialization and read failures.
 */
export async function getStore(
  id: string,
  database: GroceryListDatabase = db,
): Promise<Store | undefined> {
  rejectInvalidId(id);
  await getDatabaseReadiness(database);

  const record = await database.stores.get(id);
  return record ? toStore(record) : undefined;
};

/**
 * Retrieves stores in case-insensitive alphabetical display-name order.
 *
 * @param database Optional database instance; defaults to the singleton.
 * @returns All public Store values.
 * @throws Passes through database initialization and read failures.
 */
export async function listStores(
  database: GroceryListDatabase = db,
): Promise<Store[]> {
  await getDatabaseReadiness(database);

  const records = await database.stores.toArray();
  return records
    .map(toStore)
    .sort((left, right) =>
      left.name.localeCompare(right.name, "en-US", {
        sensitivity: "base",
      }),
    );
};

/**
 * Renames a store while preserving its ID, creation timestamp, and
 * normalized-name uniqueness.
 *
 * An exact trimmed-name match performs no write. Capitalization-only changes
 * are persisted, and names owned by another store are rejected.
 *
 * @param id Store ID.
 * @param input Store rename input.
 * @param database Optional database instance; defaults to the singleton.
 * @returns The unchanged or updated public Store value.
 * @throws Throws StoreOperationError for invalid input, missing stores, or
 * normalized-name conflicts.
 * Passes through database initialization and non-conflict persistence errors.
 */
export async function updateStore(
  id: string,
  input: UpdateStoreInput,
  database: GroceryListDatabase = db,
): Promise<Store> {
  rejectInvalidId(id);
  rejectInvalidName(input?.name);

  await getDatabaseReadiness(database);

  const existing = await database.stores.get(id);
  if (!existing) {
    throw new StoreOperationError(
      "STORE_NOT_FOUND",
      "The store could not be found.",
    );
  }

  const name = input.name.trim();
  const normalizedName = normalizeName(name);

  if (name === existing.name) {
    return toStore(existing);
  }

  if (normalizedName !== existing.normalizedName) {
    const duplicate = await database.stores
      .where("normalizedName")
      .equals(normalizedName)
      .first();
    if (duplicate && duplicate.id !== existing.id) {
      throw new StoreOperationError(
        "STORE_NAME_CONFLICT",
        "A store with this name already exists.",
      );
    }
  }

  const updated: StoreRecord = {
    ...existing,
    name,
    normalizedName,
    updatedAt: createTimestamp(),
  };

  try {
    await database.stores.put(updated);
  } catch (error: unknown) {
    if (isConstraintError(error)) {
      throw new StoreOperationError(
        "STORE_NAME_CONFLICT",
        "A store with this name already exists.",
        error,
      );
    }
    throw error;
  }

  return toStore(updated);
};
