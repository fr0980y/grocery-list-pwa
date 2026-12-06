# Data Model

This document defines the application's logical data model: its entities, relationships, responsibilities, and data-integrity rules. It is independent of the underlying storage implementation.

## 1. Design Principles

- Maintain one global grocery catalog shared across all stores and branches.
- Separate global grocery information from branch-specific item information.
- Use reusable store-area definitions rather than duplicating common area names for every branch.
- Keep each physical branch's layout and shopping list independent.
- Use stable unique IDs for entity references rather than relying on names.
- Persist shopping activity automatically.
- Keep the MVP model simple while allowing future enhancements without requiring a fundamental redesign.

## 2. Entities

### Store

Represents a retailer or grocery store brand.

| Field | Type | Description |
|---|---|---|
| id | string | Unique identifier |
| name | string | Retailer name |

A Store can have multiple physical branches.

### StoreBranch

Represents a particular physical location belonging to a Store.

| Field | Type | Description |
|---|---|---|
| id | string | Unique identifier |
| storeId | string | Reference to Store |
| name | string | Branch name or identifying description |

Each branch has its own:
- Grocery-item associations.
- Regular-item designations.
- Active shopping list.
- Future learned shopping preferences.

Milestone 1 does not implement branch setup or branch-specific area configuration. Shared predefined areas may be referenced by future branch associations, but no branch-area-definition entity is part of the model.

### StoreAreaDefinition

A shared catalog of reusable store-area definitions.

| Field | Type | Description |
|---|---|---|
| id | string | Unique identifier |
| name | string | Display name, such as Dairy or Aisle 5 |
| type | string | Area type: aisle, department, or other |

If implemented, predefined definitions may include common departments and a range of numbered aisles. The exact seed set is still implementation detail.

These definitions are shared across all branches. They do not represent actual physical locations.

The Unassigned shopping-list section is a presentation concept, not a StoreAreaDefinition.

Store-area assignment for an item belongs on `StoreItemAssociation`, not on a branch-area configuration record.

The application may use shared predefined `StoreAreaDefinition` records with stable IDs. The MVP and Milestone 1 do not create or maintain branch-specific area-definition records and do not provide custom area CRUD.

### GroceryItem

The global definition of a grocery item.

| Field | Type | Description |
|---|---|---|
| id | string | Unique identifier |
| name | string | Grocery-item name |
| category | string | Optional predefined global category |
| defaultQuantity | number | Optional default quantity |
| defaultUnit | string | Optional default unit |

The exact predefined category set is unresolved. Whether users may later create categories is also unresolved.

Categories describe what an item is, not where it is located in a particular store.

Examples include Produce, Dairy, Meat, Bakery, Frozen Foods, Canned Goods, Beverages, Household, and Personal Care.

Quantity and unit are stored separately. The application will not implement unit conversion in the MVP.

`defaultQuantity`, when present, must be finite, greater than zero, and have no more than two decimal places. More than two decimal places must be rejected rather than rounded. `defaultUnit` is optional free text with no predefined catalog or arbitrary length limit.

### StoreItemAssociation

Associates a GroceryItem with a StoreBranch and contains branch-specific information.

| Field | Type | Description |
|---|---|---|
| id | string | Unique identifier |
| branchId | string | Reference to StoreBranch |
| itemId | string | Reference to GroceryItem |
| areaId | string \| null | Reference to a shared predefined StoreAreaDefinition, or null for Unassigned |
| isRegular | boolean | Whether the item is regularly purchased at this branch |

The stable surrogate `id` identifies the association. The compound pair `[branchId, itemId]` must be unique. A grocery item can have only one association with a particular branch.

The area assignment is optional. Items without an assigned area appear in the Unassigned section of the shopping list.

The regular-item designation is independent for each branch. Removing an item from a shopping list does not change this designation.

### ShoppingList

Represents the single active shopping list for a StoreBranch.

| Field | Type | Description |
|---|---|---|
| id | string | Unique identifier |
| branchId | string | Reference to StoreBranch |
| nextPurchasedSequence | number | Next sequence for the next unchecked-to-checked transition |

There is at most one active shopping list per branch.

Switching branches changes which list is displayed without affecting the other branches' lists.

The application opens to the most recently used branch's shopping list.

List identity is separate from list entry regeneration:
- Regenerating entries within an existing list preserves its `id`, `branchId`, and `nextPurchasedSequence`.
- Replacing the ShoppingList identity creates a new list record, initializes `nextPurchasedSequence` to `1`, and is the only operation that resets purchase sequencing.

### ShoppingListItem

Represents an individual item on a ShoppingList.

| Field | Type | Description |
|---|---|---|
| id | string | Unique identifier |
| shoppingListId | string | Reference to ShoppingList |
| associationId | string | Reference to StoreItemAssociation |
| quantity | number | Shopping-specific quantity |
| unit | string | Shopping-specific unit |
| purchased | boolean | Whether the item has been purchased |
| purchasedSequence | number \| null | Sequence allocated on this list |
| purchasedAt | number \| null | Timestamp of the purchase transition |

The entry references the global GroceryItem but maintains its own quantity and unit. Changes to an entry must not change the GroceryItem's default quantity or unit.

Shopping-list quantity values must follow the same finite, greater-than-zero, maximum-two-decimal-place rules as catalog default quantities. Unit values are optional free text. The unit field is not constrained by a predefined catalog or an arbitrary character limit.

All timestamp fields use Unix milliseconds and are stored as JavaScript `number` values. This includes `purchasedAt` and all `createdAt` and `updatedAt` fields.

Checked status and shopping-list ordering belong to the entry, not the catalog item or store association.

## 3. Relationships

```text
Store
 └── StoreBranch
      ├── StoreItemAssociation ─── GroceryItem
      │         └── areaId ─── StoreAreaDefinition (future/predefined)
      └── ShoppingList
           └── ShoppingListItem ─── StoreItemAssociation
```

Key relationship rules:

- One Store can have many StoreBranches.
- One StoreBranch can have many StoreItemAssociation records.
- One GroceryItem can be associated with many StoreBranches through StoreItemAssociation.
- A StoreItemAssociation can reference zero or one shared StoreAreaDefinition.
- One StoreBranch has at most one active ShoppingList.
- One ShoppingList has many ShoppingListItem records.
- A ShoppingListItem references one association, preserving the branch/item context.

## 4. Shopping List Behavior

### Creating an Empty List

The user can create an empty shopping list for a branch.

### Generating a List from Regular Items

The user can generate a shopping list using the branch's regular StoreItemAssociation records.

For the MVP, generation completely replaces the existing list:
- Existing entries are discarded.
- All regular items for that branch are added.
- New entries start unchecked.
- The user must confirm before the existing list is replaced.

Removing an item from the generated list does not change its regular-item designation.

Adding an occasional item does not automatically make it a regular item.

### Adding Items

- Selecting an existing GroceryItem that has no StoreItemAssociation for the current branch automatically creates that association.
- Entering a completely new item creates a global GroceryItem and a branch-specific StoreItemAssociation.
- Adding an item to a shopping list does not automatically designate it as regular.
- The item name is the only required information when adding an item.

### Shopping Activity

- - Checking and unchecking items automatically persists changes.
- Purchased items appear before unpurchased items within an assigned area.
- Purchased items retain chronological purchase order by `purchasedSequence`.
- Unpurchased items retain their independent relative order.
- Items without an assigned area appear in an Unassigned section.
- Areas containing no items on the current list do not need to be displayed.
- An area automatically collapses when all its items are checked, but the user can reopen it.

### Purchase Sequencing

`ShoppingList.nextPurchasedSequence` belongs to the shopping-list instance and starts at `1`.

- An unchecked-to-checked transition atomically assigns the current counter value to `ShoppingListItem.purchasedSequence`, sets `purchasedAt`, sets `purchased`, and increments the counter.
- Rechecking an already-purchased item is a no-op for sequence and counter state.
- Unchecking clears `purchasedSequence` and `purchasedAt`, but does not decrement `nextPurchasedSequence`.
- A later recheck receives the next unused value for that list instance.
- Sequence values are never reused or reset until the ShoppingList identity is replaced.
- Entry removal or quantity/unit edits do not change the counter.
- Regenerating entries preserves the current ShoppingList identity and counter.

This sequence controls the current trip's presentation order only. It is separate from learned future-route preferences, which are deferred with their supporting schema to Milestone 4.

### Progressive Store-Location Assignment

When an item is checked and has no assigned store area, the application can optionally prompt the user to identify where the item was found.

Saving the location updates the branch-specific StoreItem association. It does not change the global GroceryItem.

The user can dismiss the prompt without assigning a location. The item remains checked.

## 5. Data Integrity and Deletion

### Logical Integrity Rules

- `StoreItemAssociation.id` is a stable surrogate identifier.
- A compound unique index on `[branchId, itemId]` prevents duplicate branch/item associations.
- `ShoppingList.branchId` has a unique index, ensuring at most one ShoppingList for a branch.
- `ShoppingListItem.associationId` must resolve to a `StoreItemAssociation` belonging to the ShoppingList's branch.
- `ShoppingListItem.shoppingListId` must match the containing ShoppingList.
- `areaId: null` represents Unassigned and must not be represented by an area record.
- Purchase sequencing is derived and validated atomically; UI code must not increment it.

### Deleting a StoreItemAssociation

- Remove the StoreItemAssociation.
- Remove the corresponding entries from that branch's active shopping list.
- Preserve the global GroceryItem and its associations with other branches.

### Deleting a GroceryItem

- Remove the GroceryItem.
- Remove all associated StoreItemAssociation records.
- Remove all ShoppingListItem records whose associations belong to the GroceryItem across all branches.

This is a hard delete. The MVP will not retain historical records or soft-deleted items.

### Removing an Area Assignment

Area assignment is optional on a StoreItemAssociation. Clearing `areaId` must set it to `null` and must not delete the shared StoreAreaDefinition or any GroceryItem.

The `null` value means Unassigned presentation only; no Unassigned area record is created.

### Deleting a StoreBranch

Deleting a branch must also remove its StoreItemAssociation records, active ShoppingList, and ShoppingListItem records.

Shared StoreAreaDefinitions, GroceryItems, and the parent Store remain unaffected.

### Deleting a Store

Deleting a Store must also remove its branches and all branch-specific data. Shared StoreAreaDefinitions and GroceryItems remain unaffected.

Destructive operations require confirmation and must preserve referential integrity.

## 6. Deferred Considerations

The following capabilities are intentionally outside the initial data-model implementation or still require additional design:

- Merging regular items into an existing list rather than replacing it.
- Copying a branch's layout, item associations, regular designations, and learned preferences to another branch.
- Learning and maintaining preferred item and area order for future trips.
- Data export, import, backup, and synchronization.
- Shopping history and archived lists.
- Store-specific item pricing.
- User-created or branch-specific custom area definitions and naming overrides.

These features should be considered before implementing functionality that would materially constrain their future addition.
