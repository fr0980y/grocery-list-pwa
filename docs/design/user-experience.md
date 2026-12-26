# Grocery List PWA — User Experience Specification

## 1. Purpose

This document defines the user experience for the Grocery List PWA.

It describes the application's navigation, screens, layouts, interactions, workflows, empty states, feedback, and accessibility expectations.

It translates the approved product behavior documented in `docs/product/decisions.md` into a consistent user-facing experience.

The document is intended to guide interface design and implementation. It does not prescribe the application's internal component structure, database implementation, or visual branding system.

## 2. Experience Goals

The application should provide a practical, efficient grocery-shopping experience with an emphasis on mobile use.

The primary experience goals are:

1. **Fast shopping interactions:** Adding, finding, and checking off items should require minimal effort.
2. **Clear organization:** Items should be organized by their shopping locations within each physical store branch.
3. **Predictable behavior:** Switching branches, editing items, and regenerating lists should not unexpectedly lose information.
4. **Low interaction overhead:** Common actions should be immediately accessible without unnecessary screens, confirmations, or menus.
5. **Useful trip ordering:** The shopping list should gradually reflect the user's current shopping route as items are purchased.
6. **Data confidence:** Destructive operations should have appropriate confirmation or Undo behavior.
7. **Mobile usability:** The primary interface should be comfortable to use on a phone while shopping.
8. **Accessibility:** The application targets WCAG 2.2 Level AA.

## 3. Application Structure and Navigation

### 3.1 Primary Navigation

The application has three primary destinations:

- Shopping
- Stores
- Grocery Catalog

Settings is a separate destination and is not a fourth primary navigation item.

The primary navigation should remain consistently available through a mobile bottom navigation bar.

On larger screens, the navigation may adapt to a suitable desktop layout, but all three destinations must remain accessible.

### 3.2 Navigation Responsibilities

| Destination | Responsibility |
|---|---|
| Shopping | Manage and use the active shopping list for the selected branch. |
| Stores | Manage stores, branches, and branch-specific grocery-item associations. |
| Grocery Catalog | Manage the global grocery item catalog. |
| Settings | Configure Theme and the Undo duration. |

### 3.3 Navigation Behavior

- Selecting a primary destination opens that section.
- Returning to Shopping does not reset the active branch or its shopping-list data.
- The selected branch is remembered globally as the last-used branch.
- Navigating to Stores and selecting a branch for management does not change the active shopping branch.
- Changing the active shopping branch is performed through the branch selector on the Shopping screen.
- Normal back navigation is used for nested management screens.
- Temporary interface state, such as expanded shopping areas and branch-list filters, does not need to survive navigation away from the screen.

### 3.4 Settings Access

Settings must be accessible through a consistent, clearly identifiable secondary navigation control.

- The control must be available from the primary application destinations.
- It must remain accessible on mobile and desktop layouts.
- Selecting it opens the Settings screen.
- Settings must not occupy a primary navigation position.

The Settings screen contains exactly two preferences:

- Theme: System, Light, or Dark.
- Undo duration: a range from 10 to 100 seconds, defaulting to 10 seconds.

The Undo duration is persisted and must not change a timer already in progress. A change applies to subsequent undoable operations.

## 4. Shared Interface Principles

### 4.1 Mobile-First Layout

The interface is designed primarily for phone-sized screens.

- Primary actions should be reachable and comfortable to use on a mobile device.
- Content should fit the available viewport without unnecessary horizontal scrolling.
- The bottom navigation must not obscure interactive content.
- Floating actions must account for the bottom navigation and device safe areas.
- Dialogs, menus, and forms must remain usable on small screens.

Desktop browsers must remain fully functional. Desktop-specific visual optimization is not an MVP priority.

### 4.2 Visual Hierarchy

The interface should use a clear hierarchy:

- Screen titles and contextual headings identify the current location.
- Primary actions are visually prominent.
- Secondary actions are available without competing with the primary task.
- Item names remain easy to scan.
- Optional information should not create unnecessary visual clutter.

Exact colors, typography, spacing scales, icons, and branding are deferred to the visual design stage.

### 4.3 Interaction Consistency

Common interactions should behave consistently throughout the application.

- Save and Cancel actions should have predictable behavior.
- Destructive actions should provide feedback appropriate to their consequences.
- Undoable actions should provide a visible Undo opportunity.
- Search should update results immediately.
- Forms should validate when submitted rather than interrupting typing unnecessarily.
- Successful actions should provide concise, nonblocking feedback.
- Unchanged forms should not produce unnecessary updates or warnings.

### 4.4 Touch Targets and Input

Interactive elements must be comfortable to operate on a phone.

- Important controls must have adequately sized touch targets.
- Small contextual controls must remain independently accessible.
- Text inputs should use appropriate mobile input behavior.
- Numeric aisle and quantity fields should request suitable numeric input where supported.
- Keyboard visibility must not obscure important form actions.

## 5. Shopping Screen

The Shopping screen is the application's primary experience.

It displays the active shopping list for the currently selected store branch and supports the user's shopping workflow.

### 5.1 Screen Header

The header identifies the active store and branch.

Example:

**Publix — Garner**

The store and branch heading is tappable. Selecting it opens the branch selector.

The header should remain compact so that the shopping list receives as much screen space as practical.

### 5.2 Branch Selector

The branch selector allows the user to choose the active shopping branch.

It must provide a way to navigate the available stores and their branches.

Selecting a branch:

- Makes that branch the active shopping branch.
- Updates the globally remembered last-used branch.
- Displays that branch's independent shopping list.
- Does not modify any other branch's list.

Switching branches does not require confirmation, even if the current branch has unchecked items.

If no valid branch is available, the user must be prompted to select or create one rather than silently switching to another branch.

### 5.3 Progress Summary

When the active shopping list contains at least one entry, display a compact progress summary directly below the header and above the shopping areas.

Example:

**5 of 12 items purchased**

Include a thin green progress bar representing the proportion of purchased items.

Rules:

- Count all entries in the active list.
- Count purchased entries as completed.
- Update immediately when an item is checked or unchecked.
- Update immediately when entries are added or removed.
- Undo restores the previous count.
- Hide both the summary and progress bar when the list is empty.
- Do not display a separate remaining-item count.

The progress summary should remain visually secondary to the shopping list.

### 5.4 Shopping Areas

The list is organized into shopping areas based on each item's branch-specific location.

Possible area types include:

- Numbered aisles.
- Predefined departments.
- Unassigned.

Each populated area displays:

- The area name.
- The total number of entries in that area, including purchased and unpurchased entries.
- A control to expand or collapse the area.

Example:

**Produce (4)**

All populated areas are expanded by default.

The user can collapse or expand individual areas.

Area expansion state is temporary:

- It is not persisted.
- Navigating away and returning resets populated areas to expanded.
- Purchasing an item in a collapsed area does not automatically expand that area.

Empty areas are not displayed.

### 5.5 Shopping-Area Ordering

Shopping-area ordering reflects the current shopping trip.

Initially, areas with unpurchased items follow the predefined shopping-area order.

When the first item in an area is purchased, that area moves into the visited portion of the list.

Visited areas are ordered according to the purchase sequence of the first item purchased in each area.

Additional purchases within an already visited area do not change its position.

Returning to a previously visited area does not change its position.

Areas without purchased items retain their predefined relative order.

Unassigned is always displayed last, even if it contains purchased entries.

The application must persist actual branch-specific route history rather than reconstructing visits only from current purchased entries.
Unchecking an item, later purchases, and moving purchased or unpurchased items must not erase or rewrite route visits.
Purchasing an Unassigned item and assigning a destination through the prompt makes that destination visited.
Clear resets route history. Default items regeneration resets route history.
Undo restores the exact prior route history.

### 5.6 Item Ordering Within an Area

Within each shopping area:

1. Purchased entries appear first.
2. Purchased entries are ordered by purchase sequence.
3. Unpurchased entries follow.
4. Unpurchased entries retain their original addition order.

Changing an item's quantity, unit, or location does not reset its addition or purchase history.

### 5.7 Shopping-List Item Row

Each shopping-list entry is displayed as a row.

A row includes:

- Grocery item name.
- Quantity, if present.
- Unit, if present.
- Purchased indicator.
- Three-dot contextual menu.

Quantity and unit are displayed only when available.

The purchased indicator should be visually clear and accessible.

The row itself is interactive:

- Tapping the row toggles its purchased state.
- The three-dot contextual menu is outside the row's toggle interaction.
- Tapping the menu must never accidentally check or uncheck the item.

The entire row, excluding its contextual menu, should provide a comfortable touch target.

### 5.8 Purchased Item Appearance

Purchased items remain visible.

They should appear:

- Checked.
- Visually subdued relative to unpurchased items.
- Above unpurchased items within their shopping area.
- Without strikethrough text.

Purchased items must not be hidden automatically or removed from the list.

Quantity and unit remain visible.

### 5.9 Checking and Unchecking Items

Checking an item:

- Immediately marks it purchased.
- Assigns purchase sequence metadata.
- Records the purchase timestamp.
- Moves the item into the purchased portion of its area.
- Updates the progress summary.
- May cause its area to move into the visited portion of the shopping-area order.

Unchecking an item:

- Immediately removes its purchased state.
- Clears its purchase sequence and purchase timestamp.
- Returns it to the unpurchased portion of its area.
- Preserves its quantity and unit.
- Updates the progress summary.
- Leaves the area's recorded route visit unchanged.

Neither action requires confirmation.

Provide subtle visual feedback through the checkbox, row appearance, and position change. Do not use a blocking animation or require a confirmation toast.

### 5.10 Shopping-List Item Contextual Menu

Each item has a three-dot contextual menu on the right side of its row.

The menu contains:

1. Item settings
2. Item information
3. Remove from shopping list

The menu should be compact and anchored near the selected row.

Use a popup menu rather than a bottom sheet.

Selecting a menu action must not toggle the item's purchased state.

#### Item settings

Opens the branch-specific item settings screen.

#### Item information

Opens the item information screen with both global and current-branch information available.

#### Remove from shopping list

Immediately removes the entry from the visible list and displays an Undo opportunity.

This action does not remove the global grocery item or its branch association.

### 5.11 Unassigned Item Purchase Prompt

When the user purchases an item whose branch association has the `Unassigned` location, display a prompt asking the user to assign a shopping location.

The prompt includes:

- A location selection control.
- An optional checkbox labeled **Make this a regular item**.
- A Save action.
- A way to dismiss the prompt.

The Make this a regular item checkbox is initially unchecked.

If the user saves:

- Update the branch association's location.
- Checking **Make this a regular item** marks the item regular.
- Leaving the checkbox unchecked does not remove an existing regular designation.
- Preserve the entry's purchased state and purchase sequence.
- Reposition the entry and shopping area as necessary.
- When the prompt assigns a destination for the purchased item, make that destination visited.

If the user dismisses the prompt:

- Leave the location as Unassigned.
- Preserve the existing regular designation.
- Keep the item purchased.

Items that already have an assigned location do not display this prompt when purchased.

Resolve this location prompt before displaying the completion prompt when it is triggered by the purchase that completes the list.

### 5.12 Adding Items

A floating **Add item** action is always available when an active shopping branch is selected.

It should:

- Be positioned near the bottom-right of the screen.
- Appear above the bottom navigation.
- Include a plus icon and the label Add item.
- Remain accessible when the list is empty or long.
- Avoid obscuring shopping-list content or important controls.

Selecting it opens the Add Item screen.

### 5.13 Empty Shopping List

When the active branch has no shopping-list entries, display:

**Your shopping list is empty.**

Do not add an illustration or unnecessary instructions.

The floating Add item action remains available.

The progress summary and progress bar are hidden.

### 5.14 No Active Branch

When no active branch is selected, the Shopping screen displays:

**Select a store and branch to start shopping**

Provide an action to open the branch selector.

The shopping list and Add item action are unavailable until a branch has been selected.

## 6. Add Item Workflow

The Add Item screen allows the user to search the global grocery catalog and add an item to the active branch's shopping list.

It also supports creating a new global item and adding it in one operation.

### 6.1 Search Field

Provide a prominent search field.

Search behavior:

- Update results immediately as the user types.
- Match partial item names.
- Ignore capitalization.
- Trim leading and trailing whitespace from the search query.
- Search the entire global grocery catalog, not only items associated with the active branch.
- Display matching results alphabetically by item name.
- An empty search field displays the entire global catalog alphabetically.

Do not provide a separate shopping-list search field on the Shopping screen.

### 6.2 Search Results

Each result displays:

- Grocery item name.
- Category, when assigned.
- An **Already on list** indicator when an entry already exists in the active shopping list.

Do not display default quantity or default unit in the search results.

Items already on the list remain selectable. Selecting one triggers duplicate-entry handling.

### 6.3 No Search Results

When no matching items are found, display:

**No items found**

Provide a **Create new item** action.

The user should not have to leave the Add Item workflow to create a new item.

### 6.4 Selecting an Existing Catalog Item

When the user selects a catalog item:

- If it is not already on the active list, add it.
- If it has no association with the active branch, create one with location Unassigned and `isRegular = false`.
- Initialize the new shopping-list entry from global default quantity and unit, when available.
- Do not prompt for a location at this point.
- The location prompt is reserved for purchasing an Unassigned item.

After successful addition:

- Return to Shopping.
- Clear the Add Item search query.
- Scroll to the newly added entry.
- Display brief nonblocking confirmation: **Item added to shopping list**.

### 6.5 Duplicate Entry Handling

The same grocery item cannot appear more than once on the active shopping list.

This applies to both purchased and unpurchased entries.

If the user selects an item that is already on the list:

- Do not create another entry.
- Do not modify the existing entry.
- Preserve its quantity, unit, purchased state, and ordering metadata.
- Display a dialog explaining that the item is already on the shopping list and was not added.
- Provide a Close or OK action.

Where practical, the dialog should also provide an **Edit existing item** action that opens the existing entry's quantity/unit editor.

The user must not be silently redirected or have the existing entry modified.

An explicit Uncheck existing item shortcut is outside the MVP.

### 6.6 Create New Item

The Create New Item form contains:

- Name — required.
- Category — optional.
- Default quantity — optional.
- Default unit — optional.

The name must be validated when the user submits the form.

If a global catalog item already has the same name after trimming whitespace and ignoring capitalization:

- Prevent creation.
- Explain that the item already exists.
- Offer access to the existing item.

Do not perform duplicate-name validation continuously while the user types.

### 6.7 Create and Add

When creating an item from the Shopping Add Item workflow, the Create and Add operation performs all three logical actions:

1. Create the global `GroceryItem`.
2. Create a current-branch `StoreItemAssociation` with location Unassigned and `isRegular = false`.
3. Create an entry in the active shopping list.

The operation must not leave a partially created item if one of these steps fails.

After success:

- Return to Shopping.
- Clear the Add Item search query.
- Scroll to the newly added entry.
- Display brief nonblocking confirmation.

### 6.8 Canceling Creation

Canceling the new-item form returns the user to the Add Item search screen.

Preserve the search query that was present before the form opened.

Canceling must not create or modify any records.

Reopening the Add Item workflow later starts with an empty search field.

## 7. Shopping-List Entry Editing

The shopping-list entry editor is intentionally limited.

It provides exactly two editable fields:

- Quantity.
- Unit.

Both fields are optional and can be cleared independently.

### 7.1 Behavior

The editor must not expose:

- Grocery item name.
- Shopping location.
- Regular-item designation.
- Global default quantity.
- Global default unit.
- Purchased state.
- Purchase sequence.

The user changes purchased state through the shopping-list row interaction.

The user changes location or regular designation through Item settings.

The user changes global defaults through Item information.

### 7.2 Saving

When the user saves:

- Validate any supplied quantity.
- Save quantity and unit independently.
- Preserve the entry's purchased state.
- Preserve its purchase sequence and timestamp.
- Preserve its addition sequence.
- Return to Shopping.

A supplied quantity must be finite, greater than zero, and have no more than two decimal places.

### 7.3 Canceling

Cancel discards unsaved changes and returns to Shopping.

No database update should occur when the user saves without changing any values.

## 8. Item Settings

Item settings manage branch-specific information for a grocery item.

The screen contains:

- Shopping location.
- Regular-item designation.

### 8.1 Location

The user can select one of:

- A numbered aisle.
- A predefined department.
- Unassigned.

Aisle entry accepts positive whole numbers only.

There is no configured maximum aisle number.

When an aisle is selected, display the appropriate numeric input.

When a department is selected, display the predefined department choices.
The exact built-in department choices are: Produce, Meat, Seafood, Deli, Bakery, Dairy, Frozen, Floral, Pharmacy, Health & Beauty, Prepared Foods, and Seasonal.

When Unassigned is selected, no additional value is required.

The aisle field should be prefilled with the branch's last-used aisle number when appropriate.

When the user enters an aisle number, update the branch's last-used aisle preference according to the approved behavior.

### 8.2 Regular Designation

Provide a checkbox or equivalent clear control for the Regular item designation.

The designation is independent of location.

An item may be regular or nonregular regardless of its assigned location.

### 8.3 Save and Cancel

Save applies both the location and regular designation.

Cancel discards unsaved changes.

When opened from Shopping:

- Return directly to Shopping after saving or canceling.
- Preserve shopping-list quantity and unit.
- Preserve purchased state and purchase sequence.
- Reposition the entry if its location changed.
- Do not otherwise alter shopping-list ordering.

When opened from Stores branch management, return to the branch management screen.

Do not provide a quick regular-item toggle in the shopping-list row or branch item list.

## 9. Item Information

The Item Information screen manages the global grocery item information and, when opened in a branch context, its branch-specific information.

### 9.1 Global Information

Global fields:

- Item name.
- Category.
- Default quantity.
- Default unit.

### 9.2 Branch Information

When opened in a branch context, also display:

- Shopping location.
- Regular-item designation.

Keep global and branch-specific information visually distinct.

Use one Save and one Cancel action for the complete form.

### 9.3 Contextual Behavior

When opened from Shopping, the screen edits the global item and the current branch association.

When opened from Grocery Catalog, the screen edits only global grocery item information.

The global catalog must not become a management interface for all branch associations.

### 9.4 Saving and Canceling

Save applies the edited fields.

Cancel discards unsaved changes.

When returning to Shopping after a save:

- Reflect changes to the item name and other global information.
- Preserve the shopping-list entry's quantity and unit.
- Preserve purchased state and purchase sequence.
- Reposition the item only if its branch-specific location changed.

When returning from Grocery Catalog, remain in the catalog and preserve the current search and scroll context where practical.

A save with no actual changes must not generate unnecessary database updates.

## 10. Stores Screen

The Stores screen manages retailers and their physical branches.

### 10.1 Store List

Display all stores alphabetically by name.

Each store row displays:

- Store name.
- Number of branches.

Selecting a store opens its dedicated branch list.

Do not use expandable store rows.

The screen does not require a search field in the MVP.

Provide a prominent **Add store** action near the bottom of the screen.

### 10.2 Store Contextual Actions

Each store has contextual actions for:

- Rename store.
- Delete store.

Renaming does not require confirmation.

Deleting requires confirmation and permanently removes the store and all of its branches and branch-specific data.

The confirmation must make the deletion scope clear.

Global grocery catalog items remain intact.

### 10.3 Empty Store List

When no stores exist, display:

**No stores yet**

Provide a prominent Add store action.

Do not add an illustration or unnecessary instructions.

### 10.4 Add Store

The Add Store form requires only a store name.

The name must be unique across all stores, ignoring capitalization and leading or trailing whitespace.

Validate uniqueness when the user submits the form.

Cancel returns to the Stores screen without changes.

After successful creation, display the new store in alphabetical order.

A store does not need to have branches to be created.

## 11. Branch List

Selecting a store on the Stores screen opens its branch list.

The screen identifies the parent store.

### 11.1 Branch List Content

Display the store's branches alphabetically by branch name.

Each branch entry identifies the branch.

The currently active shopping branch must be visually distinguished.

Selecting a branch opens its Branch Management screen.

This selection does not change the active shopping branch.

### 11.2 Branch Actions

Provide contextual actions for:

- Rename branch.
- Delete branch.

Renaming does not require confirmation.

Deleting requires confirmation and permanently removes the branch and its branch-specific data.

Global grocery items remain intact.

### 11.3 Empty Branch List

When a store has no branches, display:

**No branches yet**

Provide a prominent Add branch action.

### 11.4 Add Branch

The Add Branch form requires only a branch name.

The name must be unique within its parent store, ignoring capitalization and leading or trailing whitespace.

After successful creation:

- Create an empty branch.
- Create its empty shopping list.
- Make the new branch the active shopping branch.
- Update the last-used branch setting.
- Return to the appropriate branch context.

A new branch does not copy associations, locations, or regular-item designations from another branch.

## 12. Branch Management Screen

The Branch Management screen displays all grocery items associated with the selected branch.

It is accessed by selecting a branch from the Stores section.

The screen header identifies the branch and its parent store.

### 12.1 Branch Item List

Display all associated grocery items alphabetically by item name, ignoring capitalization.

Each row displays:

- Grocery item name.
- Shopping location.
- Regular-item indicator when applicable.
- Contextual menu.

The list includes both regular and nonregular items.

Display the total number of associated items.

Do not display shopping progress metrics or progress bars.

### 12.2 Search

Provide a search field that filters the branch's associated items.

Search behavior:

- Update immediately.
- Match partial item names.
- Ignore capitalization.
- Trim leading and trailing whitespace.

### 12.3 Filters

Provide these filters:

- All items.
- Regular items.
- Nonregular items.

Default to All items.

Search and filters must work together.

The selected filter is temporary and resets to All items when returning to the screen.

An Unassigned-only filter is not included in the MVP.

### 12.4 Branch Item Contextual Menu

Each item provides:

1. Item settings.
2. Item information.
3. Remove from this store.

Selecting Item settings opens branch-specific settings.

Selecting Item information opens the global and current-branch information form.

Selecting Remove from this store removes the branch association and its active shopping-list entry, if one exists.

The global grocery item and associations belonging to other branches remain intact.

The removal operation provides one Undo opportunity for all affected records.

### 12.5 Adding Items to a Branch

Provide an Add item action.

The workflow allows the user to search the global grocery catalog and associate an existing item with the selected branch.

The Add Item search should behave consistently with the Shopping Add Item search:

- Search the global catalog.
- Match partial names immediately.
- Ignore capitalization.
- Display results alphabetically.
- Show categories when assigned.

Adding an item that is not already associated with the branch creates an association with location Unassigned and `isRegular = false`.

This action does not automatically add the item to the shopping list.

If the item is already associated with the branch, do not create a duplicate association.

After successful addition, refresh the alphabetical list and scroll to the new entry where practical.

### 12.6 Empty Branch Management Screen

When the branch has no associated grocery items, display a concise empty state and a visible Add item action.

Do not use an illustration.

Removing the last associated item leaves the user on the Branch Management screen with the empty state visible.

## 13. Grocery Catalog Screen

The Grocery Catalog screen manages the global collection of grocery items.

It is independent of any particular store or branch.

### 13.1 Catalog List

Display global grocery items alphabetically by name, ignoring capitalization.

Each item should be identifiable by name and category when assigned.

The catalog should support immediate search using partial item-name matching.

Search ignores capitalization and trims leading and trailing whitespace.

### 13.2 Catalog Search

Search filters the entire global catalog.

An empty search field displays all catalog items alphabetically.

Provide category filters for All categories, each individual built-in category, and No category.
Combine category filtering with text search.
The built-in category labels are exact: Produce, Meat & Seafood, Dairy & Eggs, Bakery, Deli, Frozen Foods, Pantry, Breakfast & Cereal, Baking Supplies, Condiments & Sauces, Beverages, Snacks & Candy, Household, Personal Care, Health & Wellness, Baby, and Pet Supplies.

The catalog does not need to display:

- Branch-specific shopping locations.
- Regular-item designations.
- Shopping-list quantities.
- Purchased status.

These values belong to branch or shopping-list contexts.

### 13.3 Catalog Item Actions

Selecting an item opens its Item Information screen in global catalog context.

The user can edit:

- Name.
- Category.
- Default quantity.
- Default unit.

The screen must not expose branch-association management.

### 13.4 Adding a Catalog Item

Provide an Add item action.

The creation form contains:

- Name — required.
- Category — optional.
- Default quantity — optional.
- Default unit — optional.

Creating an item from the global catalog creates only a `GroceryItem`.

It does not create any branch association or shopping-list entry.

Validate duplicate names on submission.

### 13.5 Deleting a Global Catalog Item

Global deletion has significant consequences because the item may be associated with multiple branches and shopping lists.

The user must receive a strong confirmation that:

- The named grocery item will be permanently deleted.
- All branch associations for the item will be deleted.
- All shopping-list entries for the item will be deleted.
- The operation cannot be undone.

Provide explicit Cancel and Delete item actions.

The operation must be all-or-nothing.

After successful deletion:

- Remain in the Grocery Catalog.
- Preserve the current search query.
- Preserve the current scroll context where practical.
- Update the catalog list immediately.

## 14. Destructive Operations and Undo

The application distinguishes between permanent deletion and undoable removal.

### 14.1 Undoable Operations

These operations immediately remove affected records from normal views but provide a temporary Undo opportunity:

- Remove an entry from the shopping list.
- Remove an item from a branch, including its corresponding shopping-list entry when present.
- Clear the active shopping list.

Use concise feedback with an Undo action.

Examples:

- Item removed from shopping list — Undo
- Item removed from this store — Undo
- Shopping list cleared — Undo

The application provides one global Undo slot for these operations.
The slot covers the most-recent undoable action only; a subsequent undoable action replaces the previous opportunity and first finalizes it.
Branch switching and unrelated operations do not invalidate the slot.
An operation that conflicts with the pending action must first finalize it.

The Undo control displays its remaining opportunity and is keyboard operable.
Announce meaningful status changes such as availability, countdown status at appropriate intervals, successful Undo completion, and expiration. Do not announce a countdown every second.
The remaining opportunity may be displayed visually, but assistive technology receives meaningful availability, countdown status, successful completion, and expiration status only.

The duration is measured in real elapsed time, including time spent in the background.
The setting affects subsequent operations only.
Close or reload finalizes pending work rather than offering Undo in a later session.
After an unexpected termination, finalize recoverable pending work at the next startup; Undo must not cross sessions.
Persist sufficient pending-operation recovery data to restore the exact affected records or safely finalize the operation.
This recovery must not depend on guaranteed browser unload callbacks. Restoring and finalizing related records must be atomic.

If pending-work finalization fails, preserve the recoverable data, block conflicting changes, explain the failure in plain language, and offer retry.

Undo must restore the exact prior state, including:

- Quantity and unit.
- Purchased state.
- Purchase timestamp and sequence.
- Addition sequence.
- Branch association location and regular designation, when applicable.
- Previous list position as derived from restored state.

The user should not have to recreate the item or manually restore its previous values.

### 14.2 Permanent Deletion

The following operations require confirmation and do not offer Undo:

- Delete a global grocery item.
- Delete a branch.
- Delete a store.

The confirmation must clearly explain the scope of the operation.

### 14.3 Feedback and Failure

If an operation fails:

- Do not show a success message.
- Preserve existing data.
- Display a clear, user-friendly error.
- Allow the user to retry where appropriate.

Do not expose raw database errors or technical stack traces.

## 15. Completion and List Regeneration

When the user checks the final unchecked entry, the list becomes complete.

At that moment, display a completion prompt with three choices:

1. Default items
2. Clear list
3. Cancel / Exit

The prompt should clearly communicate what each choice does.

### 15.1 Default Items

Selecting Default items begins the merge-and-regenerate operation.

Default items is explicitly available as a Shopping-screen action for an empty list, a partially completed list, and a fully completed list.
Before purchased entries are discarded, display a confirmation explaining that purchased entries will be removed.
No confirmation is needed for an empty or unchecked-only list.
Cancelling confirmation leaves the list unchanged.

If the user confirms:

- Retain all unchecked entries, including nonregular items.
- Preserve their current quantity and unit.
- Discard purchased entries.
- Add regular items that are not already represented by retained entries.
- Initialize newly generated entries using global defaults when available.
- Leave all resulting entries unchecked.

If the user cancels the confirmation, leave the existing list unchanged.

Successful regeneration resets the current-trip route history.

### 15.2 Clear List

Selecting Clear list immediately removes all entries from the visible list.

Do not display another confirmation.

Provide an Undo opportunity.

After clearing, the Shopping screen displays the empty-list state.

### 15.3 Cancel / Exit

Selecting Cancel / Exit dismisses the completion prompt.

The completed list remains unchanged.

### 15.4 Completion Prompt Reappearance

The completion prompt appears when the final unchecked item becomes purchased.

It does not appear simply because the user revisits a list that was already completed.

If the user adds a new item after dismissing the prompt:

- The new item is unchecked.
- Previously purchased entries remain purchased.
- The list becomes active again.
- The completion prompt appears again when the new item is purchased and the list becomes complete.

## 16. Settings Screen
The Settings screen contains exactly Theme and Undo duration.

### 16.1 Theme Options

Provide three options:

- System
- Light
- Dark

System follows the operating system or browser appearance preference.

Light and Dark explicitly override the system preference.

### 16.2 Theme Behavior

- Default to System.
- Persist the user's selection.
- Apply the selected theme consistently across all screens.
- When System is selected, respond to operating-system theme changes.
- Switching themes must not alter application data or navigation state.

### 16.3 Undo Duration

Provide an adjustable control that allows 10 through 100 seconds.

The default is 10 seconds.

- Persist the selected duration in AppSettings.
- The control is available before the user performs an undoable operation.
- A duration change affects later operations only.
- A running Undo opportunity retains the duration selected when that operation began.

## 17. Application Startup and Empty Setup

### 17.1 Startup Branch Selection

On startup:

1. Load the application and its local data.
2. Check the last-used branch reference.
3. If the referenced branch still exists, make it the active shopping branch.
4. If no valid branch is available, prompt the user to select a store and branch.

Do not silently select another branch when the previous one is unavailable.

### 17.2 No Stores or Branches

The application remains usable even when there are no stores or branches.

The user can navigate to Stores and create the required setup.

The Shopping screen explains that a store and branch must be selected before shopping can begin.

### 17.3 Last Branch or Store Deleted

If the last-used branch is deleted, clear the last-used branch reference.

If a store is deleted and its branches include the last-used branch, clear that reference as well.

The next attempt to use Shopping must prompt the user to select an available branch.

Do not automatically choose another branch.

## 18. Offline and PWA Experience

The application is designed to work locally after its first successful online load.

### 18.1 Offline Use

Before claiming offline readiness, the application shell and every screen must be successfully cached.
While the initial shell is loading or caching, show clear loading/setup status.
If caching fails, explain the failure, offer retry, and allow online use where possible.
Do not claim offline readiness before all required assets are available.

After the application shell has been successfully cached:

- The application can be reopened without an internet connection.
- Existing local data remains available.
- Normal shopping-list operations work offline.
- Store and branch management works offline.
- Grocery catalog operations work offline.
- Theme and Undo-duration preferences remain available.

The initial successful online load and required caching must occur before offline startup can be guaranteed.

### 18.2 Installation

Support installation where the browser and platform provide the required capabilities:

- Android browser installation.
- iOS Safari Add to Home Screen.
- Desktop Chrome and Edge installation.

The application remains fully functional in a normal browser even when installation is unavailable.

### 18.3 Application Updates

When an application update is available:

- Prepare the update in the background.
- Notify the user when it is ready.
- Allow the user to apply it at a convenient time.
- Do not force an interruption during active use.
- Reload in a controlled manner when the user accepts the update.
- Preserve local data.

If database compatibility blocks an upgrade, explain the block and do not reset or discard local data.

### 18.4 Storage Limitations

The application should request persistent browser storage where supported.

If storage is unavailable, full, or cannot be persisted, communicate the problem clearly.

Never claim that an operation succeeded when its data could not be saved.

The user must be informed that browser storage can still be cleared manually by the user or the browser.

## 19. Multiple Browser Instances

The MVP uses a best-effort single-active-instance approach within a browser profile or device.

Where browser locking capabilities are supported:

- The active instance holds the appropriate lock.
- A second instance detects that another instance is active.
- The second instance displays a message asking the user to close the other instance before continuing.

Where the locking capability is unavailable, warn that exclusivity cannot be assured, use a safe fallback, and remain usable.
Do not claim multi-tab synchronization or conflict resolution.

The MVP does not support simultaneous editing across multiple tabs.

The experience should make it clear when the user needs to return to the active instance.

## 20. Accessibility Requirements

The application targets WCAG 2.2 Level AA.

Accessibility is a cross-cutting requirement, not a final polish task.

The interface must provide:

### 20.1 Visual Accessibility

- Sufficient text and interface contrast.
- Clear focus indicators.
- Readable text sizing.
- Visual distinction that does not rely on color alone.
- Clear purchased and unpurchased states.
- Accessible progress information.

### 20.2 Keyboard Accessibility

- All interactive elements must be keyboard accessible.
- Focus order must follow the visual and logical order.
- Dialogs and menus must manage focus appropriately.
- Focus must return to a sensible location when an overlay closes.
- No keyboard traps.

### 20.3 Screen Reader Support

- Buttons, controls, and form fields must have meaningful accessible names.
- Shopping item purchased state must be announced.
- Progress must be available as accessible text and, where appropriate, a semantic progress indicator.
- Validation errors must be associated with their fields.
- Dynamic status updates must be announced appropriately without excessive interruptions.
- Dialogs must expose their purpose and available actions.
- Undo availability, countdown status at appropriate intervals, successful completion, and expiration must be announced appropriately.
- Do not announce a countdown every second.
- WCAG 2.2 Success Criterion 2.2.1 (Timing Adjustable) is addressed by a 10–100 second Undo duration control available before the user performs an undoable operation, with a 10-second default.
- WCAG 2.2 Success Criterion 4.1.3 (Status Messages) applies to the meaningful Undo availability, countdown status, successful completion, and expiration announcements.

### 20.4 Touch Accessibility

- Touch targets should target applicable WCAG 2.2 AA target-size requirements or qualifying spacing exceptions.
- Adjacent actions must be distinguishable.
- The three-dot item menu must not be confused with the row's check/uncheck interaction.
- Floating actions must not obscure content.

### 20.5 Forms and Errors

- Required fields must be identified.
- Optional fields must be distinguishable.
- Validation messages must explain how to correct the problem.
- Errors must not be communicated through color alone.
- Focus should move appropriately when submission fails.

## 21. Responsive Behavior

The application is mobile-first, but all functionality must remain usable on larger screens.

### Mobile

- Use bottom primary navigation.
- Prioritize vertical content flow.
- Keep shopping rows compact and easy to scan.
- Keep the Add item action accessible above navigation.
- Avoid unnecessary multi-column layouts.
- Ensure dialogs and menus fit the viewport.

### Desktop

- Keep all primary navigation destinations accessible.
- Use available screen space sensibly.
- Avoid stretching narrow forms and controls unnecessarily.
- Preserve the same information hierarchy and interaction behavior.
- Desktop visual optimization is not an MVP requirement.

Supported browsers:

- Chrome on Android.
- Safari on iPhone and iPad.
- Chrome and Edge on desktop.
- Core workflows remain usable in regular browser tabs without installation.
- Browser-specific installation and optional capabilities are progressive enhancements.
- Platform limitations must be explained rather than presented as unsupported guarantees.
- Core workflows must be validated in real browsers.

The application must not require a mobile device to function.

## 22. Deferred UX Features

The following user-facing capabilities are outside the MVP:

- Manual data export and import.
- Cross-device transfer workflow.
- Cloud synchronization and shared lists.
- Multiple shopping lists and shopping history.
- Learned shopping routes and automatic route optimization.
- Custom grocery categories.
- Custom shopping departments.
- Branch configuration copying.
- Product pricing and budget management.
- Actual purchased quantities.
- Unit conversion.
- Multi-tab synchronization.
- Left-handed layout customization.
- Advanced desktop optimization.

These features may be considered later through the product decision process.

## 23. UX Acceptance Principles

The following principles apply across all screens and workflows:

1. The user must always be able to identify the active store and branch when shopping.
2. Branch-specific information must never be confused with global grocery catalog information.
3. Switching branches must never mix or discard their independent shopping lists.
4. Shopping-list quantity and unit must remain independent of global defaults.
5. Checking and unchecking items must be immediate and reversible.
6. Purchased entries must remain visible until the user chooses a completion action or removes them.
7. Shopping-area order must reflect the current trip without requiring manual reordering.
8. Adding an existing item must never silently create a duplicate or modify an existing entry.
9. Undo must restore the exact previous state of the affected records.
10. Permanent deletion must clearly communicate its scope and consequences.
11. The user must not lose existing data because of an application update or ordinary navigation.
12. All core workflows must remain usable on a mobile screen and meet accessibility requirements.

## 24. Authority and Change Management

This document defines the approved user-facing experience for the Grocery List PWA.

`docs/product/decisions.md` remains authoritative for product behavior and scope.

`docs/architecture/data-model.md` defines the logical data structures that support the experience.

If a UX detail conflicts with an approved product decision, Product Decisions takes precedence.

Changes to this document should be evaluated for their impact on:

- Product Decisions.
- Data Model.
- Application Architecture.
- Technical Decisions.
- Accessibility.
- Automated tests and acceptance criteria.

Changes that alter product behavior or scope must be reflected in Product Decisions before implementation.

The UX specification should evolve alongside the product, but previously approved behavior should not be changed implicitly.
