# Grocery List PWA — User Experience Specification

## 1. Purpose

The Grocery List PWA is a mobile-first grocery shopping application designed to make shopping trips easier, faster, and more organized.

Its central concept is a reusable grocery catalog associated with multiple retailers and physical store branches. Grocery items can be organized by their location within a particular branch, allowing shopping lists to follow the store's layout.

In later milestones, the application may learn the user's shopping patterns and use them to improve future shopping trips. The MVP does not include route learning.

The primary design principle is:

**Minimize the time and effort spent managing the application so the user can focus on shopping.**

The MVP prioritizes a simple, practical shopping experience over extensive configuration and administrative features.

## 2. Application Navigation

The application has three primary areas:

1. **Shopping** — View and use the active shopping list.
2. **Stores** — Manage retailers, physical branches, and branch-specific grocery associations.
3. **Grocery Catalog** — Manage the global collection of grocery items.

Shopping is the application's home screen.

### 2.1 Opening the Application

When the application opens:

- Restore the last-used physical branch.
- Display that branch's active shopping list.
- Restore the exact shopping-list state, including purchased items and ordering.
- If the branch has no active list, offer the ability to create an empty list or generate one from regular items.

The last-used branch is remembered globally, while each retailer also remembers its last-used branch.

### 2.2 Selecting a Store and Branch

The current retailer and branch are displayed prominently near the top of the Shopping screen.

Tapping this area opens a branch selector organized by retailer.

- Selecting a retailer with only one branch switches directly to that branch.
- Selecting a retailer with multiple branches opens its branch choices.
- The retailer's last-used branch is remembered.
- The user can explicitly select a different branch.

Switching branches displays that branch's independent active shopping list. It does not alter or discard another branch's list.

## 3. Store and Branch Setup

Store setup should be quick and require minimal configuration.

### 3.1 Creating a Store

A Store represents a retailer or grocery chain, such as Food Lion or Walmart.

### 3.2 Creating a Branch

A StoreBranch represents a particular physical location belonging to a retailer.

Initial branch setup should include:

- Branch name or identifying location.

The application uses a shared, predefined catalog of StoreAreas. This catalog includes common departments and other recognizable shopping areas.

Examples include:

- Produce
- Bakery
- Meat
- Seafood
- Dairy
- Frozen Foods
- Deli
- Pharmacy
- Floral
- Wine
- Liquor
- Numbered aisles

Shared predefined areas are available across branches. Branch setup and custom area management are not Milestone 1 requirements.

Custom, user-created area names are not required for the MVP.

### 3.3 Store Area Organization

Store areas are used to group grocery items according to their physical location within a branch.

An item's assigned area is branch-specific. The same grocery item can belong to different areas at different branches.

For example, milk might be located in the Dairy department at one branch and Aisle 7 at another.

Areas without assigned grocery items do not need to appear on the shopping list.

Items without an assigned area appear under an Unassigned section.

### 3.4 Initial Ordering

For the MVP:

- Items initially appear in the order they are added.
- Items are grouped by their assigned StoreArea.
- Alphabetical sorting may be offered as an alternative.

Manual drag-and-drop ordering is deferred.

Milestone 4 may add learned preferred shopping routes and item ordering. It will remain distinct from current-trip purchase sequencing.

## 4. Grocery Catalog and Store Associations

The application maintains one global grocery catalog shared across all retailers and branches.

A GroceryItem represents the general definition of an item, including:

- Name
- Global category
- Default quantity
- Default unit

A StoreItemAssociation associates a GroceryItem with a particular StoreBranch.

Branch-specific information includes:

- Assigned shared StoreAreaDefinition, if known.
- Whether the item is regularly purchased at that branch.

An item can be associated with multiple branches without duplicating its global definition.

## 5. Adding Items to a Shopping List

Adding items should be quick and optimized for mobile use.

### 5.1 Finding Existing Items

The user selects the current branch and opens the Add Item experience.

A basic autocomplete search allows the user to search the entire global grocery catalog by item name.

As the user types:

- Matching catalog items are displayed.
- The user can select an existing item.
- Items do not need to have an existing association with the current branch to appear in search results.

If an item is selected but has no StoreItemAssociation with the current branch, the application automatically creates that association.

For the MVP, search results do not prioritize items already associated with the current branch.

### 5.2 Creating New Items

If no suitable catalog item exists, the user can create a new item directly from the Add Item experience.

Only the item name is required.

Optional information includes:

- Global category.
- Default quantity.
- Default unit.

Creating a new GroceryItem automatically creates its StoreItemAssociation with the current branch and adds it to the active shopping list.

Adding an item does not automatically designate it as a regular purchase.

Additional item information can be completed later through the item management experience.

### 5.3 Duplicate Prevention

An item can appear only once in a particular active shopping list.

If the user attempts to add an item already present on the current list, the application should notify them rather than creating a duplicate entry.

If the item is associated with the branch but not currently on the list, it can be added normally.

## 6. Grocery Item Quantities and Units

Grocery items have default quantities and units.

When an item is added to a shopping list, its default quantity and unit are copied into the ShoppingListItem.

Shopping-list quantities are independent of catalog defaults.

### 6.1 Quantity Format

The application uses decimal quantities.

Every quantity must be finite and greater than zero. Quantities support a maximum of two decimal places. Values with more than two decimal places must be rejected rather than silently rounded.

Examples:

- 0.5 pounds
- 1.5 gallons
- 2.25 pounds
- 3 cans

Quantity and unit are stored separately.

### 6.2 Units

Units are optional free-text strings. The MVP does not provide a predefined unit catalog or unit conversion. There is no arbitrary character limit.

## 7. Shopping Screen

The Shopping screen is the primary application experience.

It should be designed primarily for portrait/mobile use, with responsive layouts for larger screens.

### 7.1 Layout

The screen should include:

- Current retailer and branch near the top.
- Shopping progress information.
- Grocery items grouped by StoreArea.
- An Unassigned section for items without a known location.
- An Add Item action.
- Access to list-management actions.

Store areas appear as section headers or dividers.

Each grocery item displays:

- Item name prominently.
- Quantity and unit less prominently.
- Purchased status through a checkbox and visual styling.
- An accessible way to open item details when needed.

Purchased items remain visible, with a checkmark and strikethrough.

### 7.2 Purchased and Unpurchased Items

There are no separate Purchased and Unpurchased sections.

Within each StoreArea:

- Purchased items move to the top.
- Purchased items retain their exact purchase sequence, with the first purchased item appearing first.
- Unpurchased items remain below purchased items.
- Unpurchased items retain their existing relative order.

This allows the user to see what has already been purchased without hiding it.

If an item is unchecked, it returns to the unpurchased portion of its area.

### 7.3 Current-Trip Purchase Sequencing

Purchased items appear before unpurchased items within their assigned area.

The first unchecked-to-checked transition in a shopping-list instance receives purchase sequence `1`; later transitions receive the next sequence values. Rechecking an already-purchased item does not change the order or sequence. Unchecking moves the item back below purchased items and clears its purchase sequence without decrementing the list counter. Rechecking then allocates the next sequence.

The current-trip sequence is separate from learned preferred route and item ordering. Area and item route learning is deferred to Milestone 4 and must not be inferred from the current sequence model.

### 7.4 Collapsible Areas

When all items in a StoreArea have been purchased, that section automatically collapses.

The user can reopen it when needed.

This keeps the shopping screen compact without removing purchased items from view.

### 7.5 Item Interaction

Normal tapping toggles the purchased state.

The shopping experience intentionally avoids unnecessary item administration.

For the MVP:

- Milestone 1 supports independent entry quantity and unit editing, but the final shopping UI may expose editing separately from the primary check-off action.
- No separate remove-item action.
- Checking an item off remains the primary shopping action.

The application should provide an accessible alternative to long-press interactions for opening item details, such as an overflow menu.

## 8. Progressive Store Location Assignment

**Milestone scope:** This interaction is deferred from Milestone 1 and may be implemented in a later milestone. It should not imply that branches or custom area records are configurable in the MVP.

### 8.1 Unassigned Items

Items without a StoreArea assignment appear in the Unassigned section.

When the user checks off an unassigned item, the application prompts them to assign its location.

### 8.2 Suggested Location

The application looks at the most recently purchased item in the current shopping trip.

If that item has a known StoreArea:

- Preselect that area as the suggested location.
- Allow the user to confirm the suggestion or choose a different area.

If there is no previously purchased item with a known location, the user chooses an area manually.

The application should not silently save a suggested assignment without user confirmation.

### 8.3 Saving the Assignment

Once confirmed:

- Save the StoreArea assignment to the item's StoreItemAssociation for the current branch.
- Preserve the item's purchased status.
- Organize the item under its assigned area on future shopping lists.

The assignment must not affect other branches.

There is no need to track whether the user previously dismissed a location prompt.

An item without an assigned area is simply considered Unassigned.

## 9. Regular Grocery Items

Each StoreItemAssociation includes a Boolean indicating whether the item is regularly purchased at that particular branch.

Regular-item designations are independent between branches.

### 9.1 Generating a List from Regular Items

The user can generate a shopping list using the branch's regular items.

For the MVP, generating a list from regular items completely replaces the existing active list.

The replacement:

- Removes the existing list entries.
- Creates entries for all currently designated regular items.
- Copies their default quantities and units.
- Sets every new entry to unchecked.
- Uses the branch's preferred initial ordering.

Removing an item from an active shopping list does not change its regular-item designation.

Adding an occasional item does not automatically make it regular.

The replacement action must clearly explain that it will discard the existing list and require confirmation.

A future version may offer a Merge option that preserves existing entries while adding missing regular items.

## 10. Shopping List Creation and Management

Each branch maintains one persistent active shopping list.

The user can:

- Create an empty shopping list.
- Generate a list from regular items.
- Continue using an existing list.

When a list already exists, list-management actions should remain accessible through an appropriate menu.

There are no multiple named lists, shopping sessions, or archived lists in the MVP.

### 10.1 Empty Lists

Creating an empty list produces a new active list with no entries.

The application should avoid silently discarding an existing list when replacing it with an empty one. Any destructive replacement should be clearly communicated and confirmed.

## 11. Shopping Trip Completion

When the user checks off the final unchecked item, the application recognizes that the shopping list is complete.

It then presents a completion prompt with three choices.

### 11.1 Default Items

Replace the current list with the branch's regular grocery items.

- All new entries start unchecked.
- Default quantities and units are copied.
- If there are no regular items, create an empty list.

### 11.2 Clear List

Remove all entries and leave an empty active shopping list.

### 11.3 Cancel / Exit

Dismiss the prompt and preserve the completed list exactly as it is.

The user can return to the completed list later.

### 11.4 Completion Prompt Behavior

- The prompt appears when the final unchecked item is purchased.
- It does not repeatedly appear simply because the user revisits the completed list.
- After dismissal, it appears again only after the list's contents change and a new completion event occurs.
- The user is never forced to reset a completed list.

A future version might offer a review step before resetting, but this is not required for the MVP.

## 12. Persistence and Offline Behavior

The application uses IndexedDB for local data persistence.

Shopping activity is saved immediately.

This includes:

- Checking and unchecking items.
- Automatic ordering changes based on purchase sequence and, when learned area order is implemented, learned area order; not user-controlled manual reordering. Manual drag-and-drop reordering remains deferred.
- Assigning StoreAreas to previously unassigned items.
- Switching branches and updating the last-used branch.
- Creating and updating shopping lists.

The user should be able to close the application and return hours or days later without losing shopping progress.

Each branch's active shopping list is preserved independently.

Milestone 1 supports offline data operations after the application has loaded. Users may disconnect, read/write local data, reconnect, and reload to verify persistence. Offline application launch/reload requires the Milestone 5 service worker and app-shell behavior.

There is no backend, user account, cloud database, or synchronization requirement for the MVP.

Users should be aware that local browser data can be lost if browser storage is cleared or the device is lost. Data export, backup, and synchronization are potential future enhancements.

## 13. Item and Store Management

Item management is separate from the everyday shopping experience.

### 13.1 Grocery Item Details

The item details experience presents two visually distinct sections.

**Global information:**
- Item name.
- Category.
- Default quantity.
- Default unit.

**Branch-specific information:**
- Assigned StoreArea.
- Regular-item designation.

The user can edit both sections through one screen with one Save action.

Changes should be saved together when the user selects Save.

### 13.2 Deleting a Branch Association

Deleting a StoreItemAssociation:

- Removes the association with the current branch.
- Removes the item from that branch's active shopping list.
- Does not delete the global GroceryItem.
- Does not affect associations with other branches.

### 13.3 Deleting a Global Grocery Item

Deleting a GroceryItem:

- Deletes the global item.
- Deletes all associated StoreItemAssociation records.
- Removes corresponding entries from all active shopping lists.

Deletion is permanent for the MVP and requires confirmation.

### 13.4 Store and Branch Deletion

Deleting a StoreBranch also deletes its grocery associations and active shopping list. It does not delete shared StoreAreaDefinition records.

Deleting a Store deletes its branches and all associated branch-specific data.

Global GroceryItems and shared StoreArea definitions remain unaffected.

## 14. Responsive Design and Accessibility

The application is mobile-first because its primary use case is shopping in a physical store with a phone.

Design priorities include:

- Large, comfortable touch targets.
- Clear item names and quantities.
- Readable section headers.
- High contrast and visible purchased-state indicators.
- Minimal interaction steps.
- Responsive desktop and tablet layouts.
- Accessible labels and keyboard interaction where appropriate.

The navigation may use a bottom navigation bar on mobile and a sidebar or equivalent navigation on larger screens.

## 15. Deferred Features

The following features are intentionally outside the MVP scope:

- Manual drag-and-drop ordering of StoreAreas and grocery items.
- Learned preferred shopping routes and item ordering.
- Smart search ranking based on branch association, frequency, or recency.
- Custom user-created StoreAreas and custom unit definitions.
- Custom grocery categories.
- Price tracking and estimated shopping totals.
- Quantity adjustment and item removal during shopping.
- Multiple named shopping lists.
- Shopping history and archived lists.
- Merge-based regular-item list generation.
- Cloud accounts, synchronization, and backup.
- Advanced search and recommendation features.

These features can be reconsidered after the core shopping experience has been implemented and evaluated.

## 16. Guiding Design Principles

The following principles should guide implementation decisions:

1. **Keep shopping simple.** Avoid features that require unnecessary administration during a shopping trip.
2. **Minimize configuration.** Use shared predefined catalogs and sensible defaults.
3. **Learn through use.** Let actual shopping behavior progressively improve the application.
4. **Keep branch data independent.** Store layouts, item assignments, regular designations, and shopping lists belong to individual physical branches.
5. **Preserve user progress.** Shopping activity should persist immediately and survive application restarts.
6. **Avoid unnecessary complexity.** Implement only what provides meaningful value to the MVP.
7. **Keep future growth possible.** Maintain clear separation between global grocery information, branch-specific associations, and shopping-list state.
