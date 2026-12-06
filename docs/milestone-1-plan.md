# Milestone 1 Implementation Plan

**Status:** Planning only; this document does not implement the proposed design.

## 1. Goal and boundary

Milestone 1 establishes Dexie.js/IndexedDB persistence and the smallest set of shopping-list behaviors needed to validate the local data foundation.

Included:

- Initialize and version the local database.
- Seed or create one Store, StoreBranch, GroceryItem, StoreItemAssociation, and active ShoppingList for the smallest test UI.
- Add/remove/check/uncheck shopping-list entries.
- Preserve independent entry quantity and unit values.
- Enforce finite, greater-than-zero quantities with at most two decimal places; reject excess precision instead of rounding.
- Treat units as optional free text without a predefined catalog or arbitrary length limit.
- Enforce the ShoppingList-scoped purchased sequence rules transactionally.
- Verify disconnected data operations persist after reconnect and reload.

Excluded:

- Full store/catalog/area management.
- Regular-item workflows.
- Custom-area CRUD, route learning, prompts, and learned order.
- Full shopping UI.
- Service workers, PWA installability, offline launch/reload, worker updates, and caching.
- CSP/headers, backend, accounts, synchronization, and export/import.

Milestone 5 owns service-worker caching and offline launch/reload.

## 2. Existing implementation

The repository currently contains only a create-next-app scaffold. Package dependencies do not include Dexie, a test runner, or PWA tooling. `src/app/page.tsx` is the scaffold page and `src/app/layout.tsx` is the scaffold layout. The static-export and Next.js configuration are already suitable for the later browser-local implementation, but no application data or feature modules exist.

## 3. Proposed modules and files

The implementation stage should isolate browser storage and domain rules:

- `src/db/grocery-database.ts` - Dexie database class, table declarations, schema, and database lifecycle.
- `src/db/migrations.ts` - version declarations and migration helpers.
- `src/db/seed.ts` - optional development/test seed for the one-record Milestone 1 fixture.
- `src/db/repositories/store.repository.ts` - Store CRUD limited to the Milestone 1 data needs.
- `src/db/repositories/store-branch.repository.ts` - StoreBranch lookup and creation.
- `src/db/repositories/grocery-item.repository.ts` - GroceryItem lookup/creation.
- `src/db/repositories/store-item-association.repository.ts` - branch/item association lookup and creation.
- `src/db/repositories/shopping-list.repository.ts` - active-list lookup and list-entry operations.
- `src/domain/shopping-list.ts` - pure quantity/default and purchased-sequence transition rules.
- `src/domain/types.ts` - domain-facing model types.
- `src/app/page.tsx` - replace the scaffold with the smallest test UI.
- `src/app/layout.tsx` - update metadata only if needed for the test UI.
- `package.json` - add Dexie and the smallest test stack selected below.

The exact list should be treated as proposed file boundaries, not as an instruction to add unrelated infrastructure.

## 4. Dexie data model

Use stable surrogate string IDs generated with `crypto.randomUUID()` when a browser capability is available, with a testable injectable ID function fallback for deterministic unit tests.

### Store

```ts
interface Store {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
}
```

Indexes: `id` (primary), `name`.

### StoreBranch

```ts
interface StoreBranch {
  id: string;
  storeId: string;
  name: string;
  createdAt: number;
  updatedAt: number;
}
```

Indexes: `id` (primary), `storeId`.

### GroceryItem

```ts
interface GroceryItem {
  id: string;
  name: string;
  defaultQuantity?: number;
  defaultUnit?: string;
  createdAt: number;
  updatedAt: number;
}
```

Indexes: `id` (primary), `name`.

Quantity is a decimal `number`; unit is a separate free-text string for Milestone 1. Persist no formatted quantity/unit string as source of truth.

Quantity validation requires a finite value greater than zero and at most two decimal places. Reject values with more than two decimal places; do not round them. Unit is optional free text, with no predefined unit catalog, unit conversion, or arbitrary 32-character or other fixed limit.

All timestamp fields, including `purchasedAt`, `createdAt`, and `updatedAt`, are JavaScript `number` values containing Unix milliseconds.

### StoreItemAssociation

```ts
interface StoreItemAssociation {
  id: string;
  branchId: string;
  itemId: string;
  areaId: string | null;
  isRegular: boolean;
  createdAt: number;
  updatedAt: number;
}
```

Conceptual Dexie table declaration:

```text
storeItemAssociations: 'id, branchId, itemId, &[branchId+itemId], [branchId+areaId]'
```

Indexes:

- `id` primary
- `branchId`
- `itemId`
- `&[branchId+itemId]` compound unique index, preventing duplicate associations for the same branch/item pair
- `[branchId+areaId]`

`areaId` is a forward-compatible reference to a future shared, predefined area definition with a stable ID. Milestone 1 creates no Area entity and no Unassigned record, and provides no custom-area CRUD. `areaId: null` means presentation-only Unassigned grouping, not an area definition.

### ShoppingList

```ts
interface ShoppingList {
  id: string;
  branchId: string;
  nextPurchasedSequence: number;
  createdAt: number;
  updatedAt: number;
}
```

Dexie table schema: `id, &branchId, nextPurchasedSequence, createdAt, updatedAt`.

Indexes: `id` primary, `&branchId` unique. The unique branch index is the database invariant for one ShoppingList per branch; it is not merely a repository convention. Identity replacement means a new `ShoppingList.id`, not a regenerated entry set on the existing list.

### ShoppingListItem

```ts
interface ShoppingListItem {
  id: string;
  shoppingListId: string;
  associationId: string;
  quantity: number;
  unit: string;
  purchased: boolean;
  purchasedSequence: number | null;
  purchasedAt: number | null;
  createdAt: number;
  updatedAt: number;
}
```

Indexes:

- `id` primary
- `shoppingListId`
- `associationId`
- `[shoppingListId+purchased]`
- `[shoppingListId+purchasedSequence]`

The entry references `associationId`, not only a global item ID. Quantity and unit are copies of the item defaults at entry creation and remain independently editable.

## 5. Schema and migration foundation

Use a Dexie database class with an explicit version 1 schema. Future schema changes must be declared by Dexie version, upgrade callback, and migration test. Version 1 should create all tables and indexes. No field migration is needed if the database is created at version 1.

The foundation should include:

- A named database, such as `grocery-list-pwa`.
- Typed table declarations.
- One central export for the database instance.
- A database-open/error boundary before UI operations.
- A migration policy: do not mutate records outside a transaction, preserve IDs, add fields with explicit defaults, and test upgrades from version 1 to later versions when version 2 is introduced.

No migration from an existing Dexie or IndexedDB implementation should be claimed because the repository has none.

## 6. Pure domain rules

Keep business transitions separate from React and Dexie:

- `copyItemDefaults(item)` creates entry quantity/unit values only. It must not mutate the item.
- `updateEntryQuantity(entry, quantity)` updates only the entry quantity.
- `updateEntryUnit(entry, unit)` updates only the entry unit.
- `checkEntry(entry, shoppingList)` returns no changed sequence for an already-purchased entry.
- `checkEntry` for unpurchased state uses the list's `nextPurchasedSequence`, sets `purchased: true`, `purchasedSequence`, and `purchasedAt`, and increments the next counter.
- `uncheckEntry(entry)` sets `purchased: false`, `purchasedSequence: null`, and `purchasedAt: null`; it leaves `nextPurchasedSequence` unchanged.
- `removeEntry` deletes only the selected entry.
- `regenerateList(existingList, entries)` replaces entries in a transaction without changing `nextPurchasedSequence` or list identity.
- `replaceShoppingListIdentity` is the only operation that creates a new list identity and initializes `nextPurchasedSequence: 1`.

Sequence comparison must be explicit: a repeated check of `purchased: true` is an idempotent no-op, including if inconsistent purchased metadata exists.

## 7. Repositories and transactions

Repositories should expose narrow methods:

- `ensureSeedData()` for one Store/Branch/Item/Association fixture.
- `getActiveShoppingList(branchId)`.
- `createShoppingList(branchId)` initializes `nextPurchasedSequence: 1`.
- `addEntry(shoppingListId, associationId)` copies defaults at creation.
- `removeEntry(shoppingListId, entryId)`.
- `setEntryQuantity/Unit`.
- `checkEntry(entryId)`.
- `uncheckEntry(entryId)`.

`createShoppingList(branchId)` must first retrieve and return the existing ShoppingList for that branch. It must never silently insert a second list. If a race or direct insert attempts to create a duplicate branch record, the repository must catch `ConstraintError` or the Dexie-equivalent duplicate-key failure, retrieve the existing record, and return it only when the operation is intentionally idempotent. An unexpected duplicate result must be reported rather than replaced or deleted.

`getActiveShoppingList(branchId)` must retrieve one record from the unique `&branchId` index and must not create a missing record as a side effect. A missing-list response is a repository result handled explicitly by the caller.

The check operation is a Dexie read-write transaction covering:

1. Read the ShoppingList and ShoppingListItem.
2. Verify both belong together.
3. Return unchanged if already purchased.
4. Assign `purchasedSequence = nextPurchasedSequence`.
5. Set `purchasedAt`.
6. Set `purchased = true`.
7. Increment `nextPurchasedSequence`.
8. Update both records atomically.

The uncheck operation is in its own transaction but must update `purchased`, `purchasedSequence`, and `purchasedAt` together without touching the counter.

No purchase sequence is incremented or allocated in UI code. All repository methods must reject missing or mismatched list/association records with a visible typed error.

## 8. Smallest test UI

The Milestone 1 test UI is a local development validation surface, not the final shopping experience:

- One selected fixture Store and StoreBranch.
- Display the active ShoppingList and `nextPurchasedSequence`.
- Buttons to add one fixture item, remove an entry, check/uncheck, and edit quantity/unit.
- Display entry association and `areaId: null` when unassigned.
- Display purchased sequence and purchased timestamp.
- A status region for storage success and typed errors.

No full navigation, route learning, catalog management, area management, PWA UI, or prompts are required.

## 9. Error handling

Define repository/domain errors for:

- Database unavailable or open failure.
- Quota or write failure.
- Missing ShoppingList.
- Missing ShoppingListItem.
- Mismatched ShoppingList/entry identity.
- Missing StoreItemAssociation.
- Invalid decimal quantity or unit input.
- Duplicate compound branch/item association.
- Duplicate ShoppingList branch key (`ConstraintError` or Dexie equivalent).

The UI should not claim success after a rejected transaction. Errors should be local, concise, and retryable. Do not log grocery data to remote services or telemetry.

Browser storage can be cleared or unavailable. Surface that persistence is device-local and may be lost when browser data is cleared.

## 10. Test stack

Use a minimal existing-compatible stack; the repository has no test runner today:

- Vitest for pure domain and repository tests.
- Fake IndexedDB for Dexie integration tests.
- React Testing Library with jsdom for the smallest test UI only if components are introduced.

Dexie remains the database dependency. Vitest and Fake IndexedDB are the approved test dependencies for Milestone 1. React Testing Library with jsdom may be added if components are introduced and component behavior warrants testing. Zod, Dexie React Hooks, and Playwright remain deferred unless implementation demonstrates a genuine need.

Tests must accompany each implementation step. Add focused tests with the database foundation, domain rules, repository methods, and UI surface rather than deferring validation to a final test phase.

## 11. Required tests

Domain tests:

- Finite positive quantities with at most two decimal places are accepted.
- Zero, negative, infinite, NaN, and more-than-two-decimal-place quantities are rejected without rounding.
- Optional free-text units are preserved and no unit catalog or conversion is assumed.
- New list initializes `nextPurchasedSequence` at `1`.
- Unpurchased-to-purchased assigns `1`, updates timestamp, and increments to `2`.
- Repeated check of the same purchased entry does not increment or change sequence.
- Uncheck clears sequence/timestamp and preserves counter.
- Recheck assigns the next counter value.
- Entry creation copies item defaults.
- Entry quantity/unit edits do not mutate item defaults.
- Removal and entry edits preserve counter.
- List regeneration preserves counter unless ShoppingList identity is replaced.
- New ShoppingList identity initializes counter to `1`.
- Compound `[branchId+itemId]` rejects duplicates.
- `areaId: null` remains unassigned and creates no area record.
- The unique `&branchId` index rejects a second ShoppingList for the same branch.
- Duplicate creation race returns or reports the existing invariant safely without creating or replacing another list.
- Retrieval of an active list does not silently create a second list.

Integration tests:

- Dexie opens version 1 and creates all expected tables/indexes.
- Check transaction rolls back fully on an induced failure.
- Reload reads persisted entry state and sequence.
- Disconnected operation boundary: load the application successfully online, then disconnect and verify IndexedDB/Dexie read and write operations persist locally. Reconnect and reload, then verify the persisted state.

This boundary validates disconnected data operations only. Offline application launch/reload is not an acceptance requirement and remains deferred to Milestone 5. It does not require Playwright or a service-worker test.

## 12. Implementation order

1. Add the approved dependencies and typed database schema, plus focused schema/version tests.
2. Add pure domain types and quantity/default/purchase-sequence rules, plus focused unit tests.
3. Add repositories and transaction methods, plus Dexie/Fake IndexedDB integration tests.
4. Add the smallest test UI and component tests if React components are introduced.
5. Add and run the disconnected-operation test boundary after the application fixture has loaded online.
6. Complete final cross-checking of domain, repository, UI, and persistence behavior.
7. Run lint, unit tests, build/static export, and the disconnect/reconnect browser check.
8. Update this plan and requirements if implementation reveals a settled decision or constraint.

## 13. Commands

Commands to verify the implementation:

```bash
npm install
npm run lint
npm run build
npm test
```

No PWA, service-worker, or offline-launch check belongs to Milestone 1.

## 14. Acceptance criteria

1. The database opens as Dexie version 1 and exposes the five core entities plus ShoppingListItem.
2. Exactly one active ShoppingList can be resolved for the fixture branch, enforced by the unique `&branchId` Dexie index.
3. Association uniqueness is enforced by `[branchId+itemId]`.
4. Entry creation copies quantity/unit without creating a link to item defaults.
5. Independent entry quantity and unit edits do not alter GroceryItem defaults.
6. Adding/removing entries and editing quantities/units preserve the list counter.
7. The first purchase assigns sequence `1` and increments the counter to `2` in one transaction.
8. Rechecking an already-purchased entry is unchanged and allocates no sequence.
9. Unchecking clears sequence/timestamp and leaves the counter unchanged.
10. Rechecking after uncheck receives the next sequence.
11. Regeneration preserves counter and list identity.
12. Replacing the ShoppingList identity initializes counter to `1`.
13. `areaId: null` is presentation-only Unassigned behavior and is not backed by an area record.
14. A disconnected data read/write/reconnect/reload workflow verifies persistence.
15. Milestone 1 does not claim or validate offline application launch/reload.
16. Quantities are finite and greater than zero with at most two decimal places, and excess precision is rejected rather than rounded.
17. Units are optional free text and are not limited to a predefined catalog or arbitrary character count.
18. Timestamp fields are JavaScript numbers representing Unix milliseconds.

## 15. Risks and mitigations

- **Browser persistence loss:** Dexie state can be cleared or blocked. Mitigation: explain device-local storage and handle open/quota failures explicitly.
- **Counter divergence:** UI-only increments can lose updates or duplicate sequences. Mitigation: perform every check transactionally in the repository.
- **Identity confusion:** regenerating entries may accidentally create a new ShoppingList. Mitigation: distinguish entry replacement from new list identity in repository APIs.
- **Decimal precision:** JavaScript `number` may display or round poorly. Mitigation: validate the finite numeric value and its decimal-place count before persistence, reject excess precision, and display the numeric value without storing a formatted quantity string.
- **Unassigned semantics:** creating an Area record with name Unassigned would violate the model. Mitigation: keep `areaId: null` and handle presentation in the UI.
- **Migration assumptions:** future fields may require upgrades. Mitigation: start with explicit version 1 and test each later migration.
- **Browser compatibility:** IndexedDB and crypto APIs vary. Mitigation: feature-detect database support and provide an injectable ID generator.
- **Static export:** server assumptions would break deployment. Mitigation: initialize and call Dexie only in browser-capable client code.

## 16. Remaining unresolved decisions

- Exact behavior for a duplicate association encountered by seed or fixture creation.
