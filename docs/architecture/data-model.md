# Grocery List PWA — Data Model

## 1. Purpose

This document defines the logical data model for the Grocery List PWA.

It identifies the application's persistent entities, their responsibilities, relationships, fields, validation rules, and deletion behavior. It provides the foundation for the database schema, domain operations, and application architecture.

The data model must support the approved product behavior documented in `docs/product/decisions.md`.

This document describes the logical model rather than prescribing the exact physical database implementation. Dexie table names, IndexedDB indexes, key-generation mechanisms, and transaction implementation details are addressed in the architecture and technical decisions documents.

## 2. Design Principles

The data model follows these principles:

- **Local-first persistence:** All application data is stored locally in the user's browser using IndexedDB.
- **Clear ownership:** Each piece of information belongs to the entity responsible for it.
- **Global versus branch-specific data:** Grocery item information is global, while shopping locations and regular-item designations belong to individual store branches.
- **Independent shopping lists:** Each branch has its own active shopping list.
- **Stable identity:** Persistent records have stable identifiers that do not depend on names or display order.
- **Data integrity:** Relationships and destructive operations must not leave partially updated or orphaned records.
- **Explicit lifecycle:** Purchased state, ordering, and temporary Undo behavior must be represented or managed without relying on presentation state.
- **Controlled evolution:** Database schema changes must use safe migrations that preserve existing user data.

## 3. Entity Overview

The MVP uses the following persistent entities:

| Entity | Responsibility |
|---|---|
| `Store` | Represents a retailer or grocery store. |
| `StoreBranch` | Represents a physical location belonging to a store. |
| `GroceryItem` | Represents a globally defined grocery catalog item. |
| `StoreItemAssociation` | Represents the relationship between a grocery item and a specific branch, including its location and regular designation. |
| `ShoppingList` | Represents the single active shopping list belonging to a branch. |
| `ShoppingListEntry` | Represents an individual grocery item on a branch's active shopping list. |
| `AppSettings` | Stores application-wide preferences and the last-used branch reference. |

Each shopping list also has persisted route-history state that records areas that have been visited during the current shopping trip.

Pending undoable operations require enough persisted recovery state to restore or finalize the affected records. The physical representation is an implementation choice.

Categories and shopping departments are predefined application data, not user-managed database entities in the MVP.

## 4. Entity Definitions

### 4.1 Store

A `Store` represents a grocery retailer.

A store can have zero or more branches. Creating a store does not require creating a branch.

**Fields**

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | String | Yes | Stable unique identifier. |
| `name` | String | Yes | Display name of the store. |
| `createdAt` | Number | Yes | Creation timestamp in Unix milliseconds. |
| `updatedAt` | Number | Yes | Last modification timestamp in Unix milliseconds. |

**Rules**

- Store names must not be empty after trimming whitespace.
- Store names must be unique across all stores.
- Uniqueness ignores capitalization and leading or trailing whitespace.
- Renaming a store does not affect its branches, associations, or shopping lists.
- Deleting a store deletes its branches and all branch-specific data belonging to those branches.
- Deleting a store does not delete global `GroceryItem` records.

### 4.2 StoreBranch

A `StoreBranch` represents a specific physical location belonging to a store.

Each branch has independent grocery-item associations and one active shopping list.

**Fields**

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | String | Yes | Stable unique identifier. |
| `storeId` | String | Yes | Identifier of the parent `Store`. |
| `name` | String | Yes | Display name of the branch. |
| `lastUsedAisleNumber` | Number or null | Yes | Last aisle number used for this branch, when available. |
| `createdAt` | Number | Yes | Creation timestamp in Unix milliseconds. |
| `updatedAt` | Number | Yes | Last modification timestamp in Unix milliseconds. |

**Rules**

- Every branch belongs to exactly one store.
- Branch names must not be empty after trimming whitespace.
- Branch names must be unique within their parent store.
- Branch-name uniqueness ignores capitalization and leading or trailing whitespace.
- Different stores may have branches with the same name.
- A new branch begins with no item associations and an empty shopping list.
- Creating a branch does not copy another branch's items, locations, or regular-item designations.
- Creating a branch makes it the active and last-used branch.
- `lastUsedAisleNumber` is branch-specific and must be either null or a positive whole number.
- There is no configured maximum aisle number.
- Deleting a branch removes its associations and shopping-list data but preserves global grocery items.

The last-used aisle value belongs to the branch because aisle entry preferences are independent between physical locations.

### 4.3 GroceryItem

A `GroceryItem` represents a globally defined item in the grocery catalog.

Its information is shared across all stores and branches.

**Fields**

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | String | Yes | Stable unique identifier. |
| `name` | String | Yes | Grocery item name. |
| `categoryId` | String or null | Yes | Identifier of a predefined grocery category, if assigned. |
| `defaultQuantity` | Number or null | Yes | Optional default quantity for newly created shopping-list entries. |
| `defaultUnit` | String or null | Yes | Optional default unit for newly created shopping-list entries. |
| `createdAt` | Number | Yes | Creation timestamp in Unix milliseconds. |
| `updatedAt` | Number | Yes | Last modification timestamp in Unix milliseconds. |

**Rules**

- Item names must not be empty after trimming whitespace.
- Grocery item names must be globally unique.
- Uniqueness ignores capitalization and leading or trailing whitespace.
- An item may have zero or one category.
- Categories are predefined application data. Users cannot create or manage custom categories in the MVP.
- Default quantity and default unit are independently optional.
- A default unit may exist without a default quantity.
- A default quantity may exist without a default unit.
- A missing default quantity must not be interpreted as a quantity of one.
- Default values are used when initializing new shopping-list entries. They do not remain linked to those entries.
- Editing a shopping-list entry does not modify the global defaults.
- Deleting a `GroceryItem` deletes all of its branch associations and shopping-list entries across the application.

Global item information must not be duplicated into branch associations. Views that need both global and branch-specific information obtain it through the relationship between `GroceryItem` and `StoreItemAssociation`.

### 4.4 StoreItemAssociation

A `StoreItemAssociation` represents the relationship between a global grocery item and one specific store branch.

It stores information that can vary between branches.

**Fields**

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | String | Yes | Stable unique identifier. |
| `storeBranchId` | String | Yes | Identifier of the associated branch. |
| `groceryItemId` | String | Yes | Identifier of the global grocery item. |
| `location` | Location | Yes | Shopping location within this branch. |
| `isRegular` | Boolean | Yes | Whether this is a regular item for this branch. |
| `createdAt` | Number | Yes | Creation timestamp in Unix milliseconds. |
| `updatedAt` | Number | Yes | Last modification timestamp in Unix milliseconds. |

**Rules**

- Every association belongs to exactly one branch and one global grocery item.
- A branch cannot have more than one association for the same grocery item.
- The same global grocery item may be associated with many branches.
- Each branch maintains its own location and regular-item designation.
- A newly created association defaults to `Unassigned` and `isRegular = false`.
- An association's location and regular designation are independent of the shopping-list entry's quantity, unit, and purchased state.
- Removing an association from a branch does not delete the global grocery item or associations belonging to other branches.
- If the item has an entry in that branch's active shopping list, removing the association also removes that entry as one logical operation.

#### Location

A shopping location is a branch-specific value with one of three possible forms:

| Location type | Stored value | Description |
|---|---|---|
| `Aisle` | Positive whole aisle number | Identifies a numbered aisle in the branch. |
| `Department` | Predefined department identifier | Identifies a predefined shopping department. |
| `Unassigned` | No additional value | Indicates that no shopping location has been assigned. |

The logical location model is a discriminated union:

- An `Aisle` location contains a positive whole number.
- A `Department` location contains a valid predefined department identifier.
- An `Unassigned` location contains no aisle number or department identifier.

The physical representation of this union in IndexedDB will be established in the architecture.

**Location rules**

- Aisle numbers must be positive whole numbers.
- Zero, negative values, decimals, and nonnumeric values are invalid aisle numbers.
- There is no configured maximum aisle number.
- Aisle numbers are not separate database entities.
- Aisle numbers can be reused by multiple items in the same branch.
- Department definitions are predefined application data, not user-managed database records.
- `Unassigned` is a valid location, not a missing association.
- Changing an association's location must not change the associated shopping-list entry's quantity, unit, purchased state, or purchase sequence.

### 4.5 ShoppingList

A `ShoppingList` represents the single active shopping list for one branch.

The list has a stable identity and remains associated with its branch even when its entries are cleared or regenerated.

**Fields**

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | String | Yes | Stable unique identifier. |
| `storeBranchId` | String | Yes | Identifier of the owning branch. |
| `nextAddSequence` | Number | Yes | Next available sequence number for a newly added entry. |
| `nextPurchaseSequence` | Number | Yes | Next available sequence number for a newly purchased entry. |
| `routeVisits` | RouteVisitSnapshot array | Yes | Stable snapshots of areas first visited during the current trip. |
| `createdAt` | Number | Yes | Creation timestamp in Unix milliseconds. |
| `updatedAt` | Number | Yes | Last modification timestamp in Unix milliseconds. |

#### RouteVisitSnapshot

Each route visit snapshot contains:

| Field | Type | Required | Description |
|---|---|---|---|
| `location` | Aisle or Department location | Yes | Stable Aisle or Department location snapshot. |
| `firstPurchaseSequence` | Number | Yes | Purchase sequence that established the visit. |

An Aisle snapshot stores `aisleNumber`. A Department snapshot stores the stable predefined `departmentId`. Historical department labels are not stored.

The logical identity of an Aisle snapshot is `aisle:<number>`, while the stored snapshot object contains `aisleNumber`. The logical identity of a Department snapshot is `department:<departmentId>`, while the stored snapshot object contains `departmentId`.

**Rules**

- Every branch has exactly one active shopping list.
- A branch cannot have multiple active shopping lists in the MVP.
- A shopping list belongs to exactly one branch.
- A newly created branch receives an empty shopping list.
- Clearing or regenerating a list does not require creating a new shopping-list identity.
- Sequence counters are managed by the application and must not be reused or decremented.
- `nextAddSequence` and `nextPurchaseSequence` must be positive whole numbers representing the next available sequence values.
- `routeVisits` must contain no `Unassigned` snapshot.
- Within a shopping list, each logical Aisle or Department location may have at most one route snapshot.
- Route snapshot identity is the complete location identity: Aisle plus aisle number or Department plus department ID.
- Route visits are ordered by ascending `firstPurchaseSequence`.
- `firstPurchaseSequence` is unique among route visits within a shopping list.
- `firstPurchaseSequence` is a positive integer and must be less than the shopping list's `nextPurchaseSequence`.
- `firstPurchaseSequence` records the original visit order and must not be changed by later purchases in the area.
- Unpurchase, repurchase, and individual entry removal do not remove or rewrite route snapshots.
- Ordinary association location changes do not create or rewrite route snapshots.
- Purchasing an Unassigned entry may proceed without assigning a location. A route snapshot is created only if the user explicitly selects a destination through the purchase-time assignment workflow.
- Clear sets `routeVisits` to an empty array; Clear Undo restores the exact prior array.
- Successful Default-items merge-and-regeneration sets `routeVisits` to an empty array.
- Existing shopping lists migrate with `routeVisits: []`; migrations must not reconstruct history from currently purchased entries.
- A shopping list may contain zero entries.
- Shopping-list history and multiple named lists are outside the MVP.

The two sequence counters support distinct ordering requirements:

- `nextAddSequence` preserves the original addition order of unpurchased entries.
- `nextPurchaseSequence` preserves the order in which entries were purchased.

### 4.6 ShoppingListEntry

A `ShoppingListEntry` represents one grocery item on a branch's active shopping list.

It references the global grocery item and its owning shopping list. The branch is derived through the shopping list rather than duplicated on the entry.

**Fields**

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | String | Yes | Stable unique identifier. |
| `shoppingListId` | String | Yes | Identifier of the owning shopping list. |
| `groceryItemId` | String | Yes | Identifier of the global grocery item. |
| `quantity` | Number or null | Yes | Current shopping-list quantity. |
| `unit` | String or null | Yes | Current shopping-list unit. |
| `addSequence` | Number | Yes | Original ordering position assigned when the entry is added. |
| `isPurchased` | Boolean | Yes | Whether the item has been marked purchased. |
| `purchaseSequence` | Number or null | Yes | Ordering position assigned when the item is purchased. |
| `purchasedAt` | Number or null | Yes | Timestamp when the item was marked purchased. |
| `createdAt` | Number | Yes | Creation timestamp in Unix milliseconds. |
| `updatedAt` | Number | Yes | Last modification timestamp in Unix milliseconds. |

**Rules**

- An entry belongs to exactly one shopping list and references exactly one global grocery item.
- A shopping list cannot contain more than one entry for the same grocery item.
- Duplicate prevention applies whether the existing entry is purchased or unpurchased.
- When an entry is created, its quantity and unit are initialized from the global item's defaults, if present.
- Quantity and unit remain independent and may be null independently.
- Subsequent changes to global defaults do not automatically change existing entries.
- Editing an entry does not change its original addition sequence.
- Editing an entry does not change its purchased state or purchase sequence.
- The shopping-list entry does not store its own location or regular-item designation. Those values belong to its branch's `StoreItemAssociation`.
- Purchased entries must have `isPurchased = true`, a non-null `purchaseSequence`, and a non-null `purchasedAt`.
- Unpurchased entries must have `isPurchased = false`, `purchaseSequence = null`, and `purchasedAt = null`.
- Purchase and unpurchase operations must update these fields as one atomic metadata change.

#### Addition ordering

`addSequence` preserves the original order in which entries were added to the shopping list.

- Assign the next available sequence when an entry is created.
- `addSequence` must be a positive whole number and unique within its shopping list.
- `ShoppingList.nextAddSequence` must be a positive whole number representing the next available value.
- Do not change the sequence when quantity, unit, location, or purchased state changes.
- When regenerating a list, retained unchecked entries keep their existing addition sequence.
- Newly generated entries receive new sequence values after the retained entries.
- Sequence values are not reused after deletion.

This provides deterministic ordering without relying on timestamps, which may not be unique.

#### Purchase ordering

`purchaseSequence` records the order in which entries were marked purchased.

- When an unchecked entry becomes purchased, assign the next available purchase sequence and set `purchasedAt`.
- A non-null `purchaseSequence` must be a positive whole number and unique among currently purchased entries in its shopping list.
- `ShoppingList.nextPurchaseSequence` must be a positive whole number representing the next available value.
- Purchase-sequence allocation and entry metadata updates must occur in one atomic transaction.
- A sequence is consumed only when the purchase transaction commits successfully.
- If the transaction fails, neither the entry metadata nor `ShoppingList.nextPurchaseSequence` may remain inconsistent.
- When a purchased entry becomes unchecked, clear both `purchaseSequence` and `purchasedAt`.
- Unpurchasing must preserve `ShoppingList.nextPurchaseSequence`; it only clears the entry metadata.
- Re-purchasing an entry assigns a new purchase sequence.
- Editing quantity, unit, or location does not change purchase ordering.
- Purchase sequence values are not reused after an entry is unchecked or deleted.

These values support the current-trip route-capture behavior defined in Product Decisions.

### 4.7 AppSettings

`AppSettings` stores application-wide preferences that must persist between sessions.

The MVP requires one logical settings record.

**Fields**

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | String | Yes | Fixed identifier for the singleton settings record. |
| `theme` | String | Yes | Selected theme preference. |
| `undoDurationSeconds` | Number | Yes | User-selected Undo duration in seconds. |
| `lastUsedBranchId` | String or null | Yes | Identifier of the last-used branch, if one is available. |
| `createdAt` | Number | Yes | Creation timestamp in Unix milliseconds. |
| `updatedAt` | Number | Yes | Last modification timestamp in Unix milliseconds. |

**Theme values**

The supported values are:

- `system`
- `light`
- `dark`

**Undo duration**

The supported range is:

- Default: `10` seconds.
- Minimum: `10` seconds.
- Maximum: `100` seconds.

**Rules**

- Only one logical settings record exists.
- The theme preference defaults to `system`.
- The Undo duration defaults to `10` seconds and must remain in the inclusive `10`–`100` second range.
- Database initialization or migration must atomically create the singleton with the approved theme and Undo-duration defaults when no settings record exists.
- Initialization must not overwrite an existing settings record or discard an existing `theme` or `lastUsedBranchId`.
- If legacy storage contains multiple settings records, migration must preserve valid existing settings and must not proceed unsafely. The exact strategy for resolving the legacy records remains an implementation decision, subject to the approved data-preservation and integrity guarantees.
- A duration change affects subsequent undoable operations only.
- When an undoable operation begins, its application service captures the current configured duration as the operation-specific deadline duration.
- Changing `AppSettings.undoDurationSeconds` must not change the deadline of an already-running Undo opportunity.
- `lastUsedBranchId` references a valid branch when populated.
- If the referenced branch is deleted, the setting must be cleared.
- If no valid last-used branch exists, the application must prompt the user to select a branch rather than silently choosing another.
- The settings record does not contain branch-specific preferences. Those belong to the corresponding branch.

The fixed identifier is a logical singleton convention. Its physical implementation is established in the architecture.

## 5. Static Application Data

Some values are predefined by the application rather than stored as user-managed records.

### 5.1 Grocery Categories

Grocery categories are predefined identifiers used to organize and describe global grocery catalog items.

- Each grocery item may reference zero or one category.
- Category definitions are application constants.
- Users cannot add, rename, delete, or reorder categories in the MVP.
- Categories do not determine shopping-list area ordering or route capture.
- Categories have stable internal IDs and the following exact user-facing labels:
  - `Produce`
  - `Meat & Seafood`
  - `Dairy & Eggs`
  - `Bakery`
  - `Deli`
  - `Frozen Foods`
  - `Pantry`
  - `Breakfast & Cereal`
  - `Baking Supplies`
  - `Condiments & Sauces`
  - `Beverages`
  - `Snacks & Candy`
  - `Household`
  - `Personal Care`
  - `Health & Wellness`
  - `Baby`
  - `Pet Supplies`

Exact internal ID strings are an implementation choice, but IDs must remain stable and the labels must remain fixed.

### 5.2 Shopping Departments

Shopping departments are predefined location choices used by branch associations.

- Department identifiers are application constants.
- Users cannot create, rename, delete, or reorder departments in the MVP.
- Departments are distinct from grocery categories.
- Department values belong to a branch-specific `StoreItemAssociation`.
- Departments have stable internal IDs and the following exact user-facing labels:
  - `Produce`
  - `Meat`
  - `Seafood`
  - `Deli`
  - `Bakery`
  - `Dairy`
  - `Frozen`
  - `Floral`
  - `Pharmacy`
  - `Health & Beauty`
  - `Prepared Foods`
  - `Seasonal`

Exact internal ID strings are an implementation choice, but IDs must remain stable and the labels must remain fixed.

Neither categories nor departments require separate user-managed database tables in the MVP.

## 6. Entity Relationships

The logical relationships are:

| Relationship | Cardinality | Description |
|---|---|---|
| Store → StoreBranch | One-to-many | A store may have multiple branches. |
| StoreBranch → StoreItemAssociation | One-to-many | A branch may have multiple associated grocery items. |
| GroceryItem → StoreItemAssociation | One-to-many | A global item may be associated with multiple branches. |
| StoreBranch → ShoppingList | One-to-one | Each branch has exactly one active shopping list. |
| ShoppingList → ShoppingListEntry | One-to-many | A shopping list may contain multiple entries. |
| GroceryItem → ShoppingListEntry | One-to-many | A global item may appear on multiple branches' lists. |

The branch of a `ShoppingListEntry` is derived through its `ShoppingList`.

The branch-specific location and regular designation are obtained through the `StoreItemAssociation` for that branch and grocery item.

This avoids duplicating branch identifiers, global item details, or association properties across shopping-list entries.

### 6.1 Logical Relationship Diagram

```mermaid
erDiagram
    Store ||--o{ StoreBranch : contains
    StoreBranch ||--o{ StoreItemAssociation : has
    GroceryItem ||--o{ StoreItemAssociation : associated_with
    StoreBranch ||--|| ShoppingList : owns
    ShoppingList ||--o{ ShoppingListEntry : contains
    GroceryItem ||--o{ ShoppingListEntry : referenced_by
```

`AppSettings` is independent of these relationships except for its optional reference to the last-used `StoreBranch`.

## 7. Uniqueness and Integrity Constraints

The logical model requires the following constraints.

| Constraint | Scope |
|---|---|
| Store name | Globally unique after trimming and case normalization. |
| Branch name | Unique within its parent store after trimming and case normalization. |
| Grocery item name | Globally unique after trimming and case normalization. |
| Store item association | Unique combination of `storeBranchId` and `groceryItemId`. |
| Shopping list | Unique `storeBranchId`; exactly one list per branch. |
| Shopping-list entry | Unique combination of `shoppingListId` and `groceryItemId`. |
| Shopping-list entry integrity | Every entry must reference an existing `GroceryItem` and exactly one `StoreItemAssociation` matching both the entry's owning branch and grocery item. |
| Addition sequence | Positive whole number, unique within its shopping list. Sequence values are not reused. |
| Purchase sequence | Null for unpurchased entries; otherwise a positive whole number unique among currently purchased entries within its shopping list. Sequence values are not reused. |
| Route history | One embedded snapshot array belongs to one active shopping list. Each snapshot has a valid Aisle or Department identity and a positive `firstPurchaseSequence`; identities are unique within the list. |
| Aisle number | Positive whole number, with no configured maximum. |
| Grocery category | Null or a valid predefined category identifier. |
| Shopping department | A valid predefined department identifier when the location type is `Department`. |

Uniqueness checks must be enforced when the user submits a create or add operation. They must not depend exclusively on client-side search results or typing-time validation.

Where names are compared, leading and trailing whitespace is ignored and capitalization does not affect uniqueness.

The physical database schema must enforce these constraints as reliably as IndexedDB permits. Operations that depend on multiple records must use appropriate transaction boundaries.

When a migration encounters legacy records that could violate these constraints, it must preserve valid existing data and maintain referential integrity.

If the correct recovery cannot be determined safely, the migration must be blocked and the problem reported clearly. The exact repair or recovery strategy remains an implementation decision.

Migration must not silently discard valid records, introduce duplicate names or relationships, create invalid sequence values, or manufacture route-history visits.

## 8. Quantity and Unit Validation

Quantity and unit are stored independently on both global grocery items and shopping-list entries.

### Quantity

A supplied quantity must:

- Be a finite numeric value.
- Be greater than zero.
- Have no more than two decimal places.

A quantity may be null when the user has not supplied one.

### Unit

A unit is optional free text.

- A unit may exist without a quantity.
- A quantity may exist without a unit.
- Both may be null.
- No unit conversion or standardized unit catalog is required in the MVP.

The application should normalize blank or whitespace-only optional text values to null rather than treating an empty string as a meaningful unit.

### Independence of defaults and entries

Global default quantity and unit values initialize new shopping-list entries. Once an entry is created, its values are independent.

Changing a global default must not modify existing shopping-list entries. Editing a shopping-list entry must not modify the global defaults.

## 9. Shopping-List Ordering and Route Capture

The data model supports the current-trip route-capture behavior without storing a separate route or manually maintained area-order table.

### 9.1 Item ordering within an area

Within a shopping area:

- Purchased entries appear before unpurchased entries.
- Purchased entries are ordered by `purchaseSequence`.
- Unpurchased entries are ordered by `addSequence`.

### 9.2 Shopping-area ordering

Shopping-area ordering combines the branch associations and purchase sequence with persisted route-history state.

- A visit is recorded only by a first purchase or by the approved purchase-time assignment of a location to an Unassigned purchase.
- Purchasing an entry while it is `Unassigned` does not create a route visit. The purchase receives normal purchase metadata and increments `nextPurchaseSequence`, while the entry remains `Unassigned` if the optional destination prompt is dismissed or skipped.
- When an `Unassigned` purchase explicitly selects a destination, the selected destination becomes a route visit only if it has not already been visited. Selecting an existing location preserves that visit and its immutable `firstPurchaseSequence`.
- An ordinary association-location change after an Unassigned purchase does not retroactively create a route visit.
- Areas containing purchased items are not considered visited solely because a purchased entry currently exists.
- The first purchase in an area records a visit and that visit position is retained.
- Visited areas are ordered by the purchase sequence of the first item purchased in each area.
- Subsequent purchases within an already visited area do not change that area's position.
- Returning to an already visited area does not change its position.
- Areas without purchased items retain their predefined relative order.
- `Unassigned` is always presented last, including when it contains purchased items.

Route history is independent per branch and shopping list. It is not derived solely from currently purchased entries.

Unchecking an entry, changing quantity or unit, moving a purchased or unpurchased item, or later purchases must not erase or rewrite an existing visit.

When an item that is purchased while `Unassigned` receives a location through the purchase prompt, the assigned destination becomes a visit.

Moving a location without that purchase-time assignment does not create a route visit.

Unassigned itself is not a route visit. A route-history record must be unique per visited area within a branch/list, must reference a valid Aisle or Department location, and must preserve a position consistent with the purchase sequence that recorded the first visit.

The physical representation is the embedded `ShoppingList.routeVisits` array established by TDR-035.

### 9.3 Location changes

Changing an item's branch association location must not modify the entry's purchase state or sequence.

The application recalculates the displayed area placement using the new location while preserving the current-trip purchase history.

If an item is purchased while its location is `Unassigned`, the user may assign a location through the purchase-time prompt. Dismissing that prompt leaves the association unchanged.

If the assignment is an aisle number, the branch's `lastUsedAisleNumber` must be updated together with the association, route history, and shopping-list purchase metadata. The update must not leave the branch preference inconsistent with a failed or partial destination assignment.

## 10. List Generation and Regeneration

The `ShoppingList` record remains stable when the user generates a new list from regular items or clears the current list.

### 10.1 Default items

When the user chooses to generate a list from the branch's regular items:

1. Retain all unchecked entries, including nonregular items.
2. Preserve the quantity and unit of retained entries.
3. Discard purchased entries after the required confirmation.
4. Add regular items not already represented by retained entries.
5. Initialize newly generated entries from their global default quantity and unit, when available.
6. Leave unavailable default values blank.
7. Set all resulting entries to unchecked.
8. Preserve the addition sequence of retained entries and assign new sequence values to generated entries.
9. Reset the branch/list route history after successful regeneration.

Successful Default-items merge-and-regeneration resets `routeVisits` but does not reset or decrement `nextPurchaseSequence`. It must not reuse a purchase-sequence value; subsequent purchases continue from the existing counter.

A regular item already represented by a retained unchecked entry must not be duplicated.

If the branch has no regular items, the resulting list contains only the retained unchecked entries. If there are no retained entries either, the list is empty.

### 10.2 Clear list

Clearing the list removes all entries from the active list from the user's immediate view.

The operation must support Undo. The affected records and exact prior route history remain recoverable during the operation's captured Undo opportunity.

Undo restores the prior list and route history exactly.

When the opportunity expires or is otherwise finalized, the pending deletion completes.

The shopping-list record itself remains in place.

## 11. Deletion and Referential Integrity

Deletion behavior depends on the scope of the operation.

### 11.1 Delete a GroceryItem

Deleting a global grocery item removes:

- The `GroceryItem`.
- Every `StoreItemAssociation` referencing it.
- Every `ShoppingListEntry` referencing it across all branches.

The operation must be atomic and all-or-nothing.

If any part of the deletion fails, the application must not leave a partially deleted item or inconsistent relationships.

This operation requires explicit confirmation and is not undoable.

### 11.2 Delete a StoreBranch

Deleting a branch removes:

- The `StoreBranch`.
- Its `StoreItemAssociation` records.
- Its `ShoppingList`.
- Its `ShoppingListEntry` records.

The global `GroceryItem` records referenced by those associations and entries remain intact.

If the branch is referenced by `AppSettings.lastUsedBranchId`, that reference must be cleared.

Branch deletion requires confirmation and is not undoable.

### 11.3 Delete a Store

Deleting a store removes:

- The `Store`.
- All of its `StoreBranch` records.
- All associations belonging to those branches.
- All shopping lists belonging to those branches.
- All shopping-list entries belonging to those lists.

Global grocery items remain intact, even if they are no longer associated with any branch.

If the last-used branch belongs to the deleted store, `AppSettings.lastUsedBranchId` must be cleared.

Store deletion requires confirmation and is not undoable.

### 11.4 Remove a StoreItemAssociation

Removing an item from one branch removes:

- The branch's `StoreItemAssociation` for that grocery item.
- The corresponding entry from that branch's active shopping list, if one exists.

The global grocery item and associations belonging to other branches remain intact.

This operation supports one Undo action that restores both affected records and their previous state.

### 11.5 Remove a ShoppingListEntry

Removing an item from the shopping list removes only the corresponding entry.

The global grocery item and its branch association remain intact.

This operation supports Undo, restoring the entry's previous quantity, unit, purchased state, and ordering information.

## 12. Undoable Deletion Lifecycle

Some user-initiated removal operations must support a short Undo period.

The logical data requirements are:

- A record scheduled for undoable deletion must remain recoverable until the Undo period expires.
- The record must disappear from normal active views immediately.
- Undo must restore the exact previous state.
- Expiration must finalize the deletion.
- Related records removed by one user operation must be restored or finalized together.
- One global most-recent Undo opportunity applies across the application.
- A subsequent undoable action replaces the previous opportunity only after the previous action is finalized.
- Branch switching and unrelated operations do not invalidate the opportunity.
- An operation that conflicts with pending Undo work must finalize the pending work first.
- The configured duration is read only when an undoable operation begins; changing the setting does not alter an active opportunity.
- Elapsed time includes application suspension in the background.
- Close or reload finalizes pending work.
- Unexpected termination is reconciled by finalizing pending work on startup rather than offering cross-session Undo.
- Finalization failure preserves recoverable data, blocks conflicting changes, explains the failure, and offers retry.
- Restoration and finalization of every related record remain atomic.

Examples include:

- Removing an item from the shopping list.
- Removing an item from a branch when it also has an active shopping-list entry.
- Clearing an entire shopping list.

A single Undo operation may represent multiple related records. For example, removing a branch association and its shopping-list entry must restore both together.

The exact physical implementation of pending deletions is intentionally deferred to the architecture and technical decisions documents. Those documents must determine how pending operations are represented, how their captured deadlines are recorded, and how restoration or finalization remains safe across startup and interrupted sessions.

Pending recovery must include sufficient state to restore exact records and route history or to finalize the deletion safely. It must not depend on guaranteed browser unload callbacks.

Permanent deletion operations, including global grocery-item deletion and branch/store deletion, do not use this Undo lifecycle.

## 13. Timestamps and Record Identity

All persistent entities use stable identifiers and timestamps.

### Identifiers

Every persistent entity has a stable unique identifier.

Identifiers must not depend on:

- Display names.
- List positions.
- Array indexes.
- Purchase or addition sequence numbers.

The identifier-generation mechanism will be selected in the architecture.

### Timestamps

All persistent records use:

- `createdAt`: the time the record was created.
- `updatedAt`: the time the record was last modified.

Timestamps are stored as Unix milliseconds.

The application must update `updatedAt` when a persistent record is modified. Unchanged records should not receive unnecessary updates.

Purchase timestamps are separate from general record timestamps. `purchasedAt` specifically records when a shopping-list entry was marked purchased.

## 14. Data Not Persisted as Independent Entities

The following information does not require its own persistent entity in the MVP:

| Information | Reason |
|---|---|
| Grocery categories | Predefined application data. |
| Shopping departments | Predefined application data. |
| Individual aisle definitions | Aisles are positive whole numbers stored directly in branch associations. |
| Shopping-area route history | Embedded on the individual branch shopping list as route snapshots. It is not derived solely from current purchased entries. |
| Shopping-list progress | Derived from purchased and total entry counts. |
| Expanded/collapsed area state | Temporary interface state, not persisted. |
| Search text and filters | Temporary interface state. |
| Multiple shopping lists or list history | Outside the MVP. |
| Cross-branch item copies | Branch associations are independent; copying branch configuration is deferred. |

There is no `StoreAreaDefinition` entity in the MVP.

## 15. Explicitly Out of Scope

The MVP data model does not include:

- User accounts or authentication.
- Cloud synchronization.
- Shared or collaborative lists.
- Multiple shopping lists per branch.
- Shopping-list history or archives.
- Custom grocery categories.
- Custom shopping departments.
- User-defined aisle ordering.
- Product pricing or price history.
- Budgets or spending calculations.
- Actual quantities purchased.
- Unit conversion.
- Learned shopping routes or automatic route optimization.
- Cross-device data transfer or backup records.
- Multi-tab synchronization or conflict-resolution records.

Manual export and import may be added in a future release, but they do not require additional MVP entities.

## 16. Open Implementation Decisions

The following implementation details remain for the architecture and technical decisions documents:

1. Exact Dexie table names and physical schema definitions.
2. IndexedDB primary-key and secondary-index strategy.
3. Identifier-generation mechanism.
4. Name normalization and uniqueness enforcement strategy.
5. Physical representation of the discriminated `location` value.
6. Exact predefined category and department identifiers.
7. Implementation of the `AppSettings` singleton.
8. Physical representation and migration of `undoDurationSeconds`.
9. Physical representation and lifecycle management of pending deletion, captured operation deadlines, and recoverable operation state.
10. Transaction boundaries for multi-record operations.
11. Safe schema migration and recovery behavior.

These details must implement the logical constraints in this document without changing approved product behavior.

## 17. Authority and Change Management

This document defines the logical data model for the Grocery List PWA.

`docs/product/decisions.md` remains authoritative for approved product behavior and scope. If a data-model detail appears to conflict with an approved product decision, the product decision takes precedence.

Changes to the data model must be evaluated for their impact on:

- Product Decisions.
- User Experience.
- Application Architecture.
- Technical Decisions.
- Database migrations and existing user data.
- Domain operations and automated tests.

Any change that alters user-facing behavior or approved product scope must first be reflected in Product Decisions.

The data model should evolve only when a concrete product or technical requirement justifies the change.
