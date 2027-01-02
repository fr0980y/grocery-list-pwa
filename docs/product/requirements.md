# Grocery List PWA — Product Requirements

**Document status:** Product requirements baseline — pending review
**Project:** Grocery List PWA
**Document type:** Product requirements
**Primary audience:** Product owner, AI-SDT agents, developers, and QA

---

## 1. Purpose and Authority

This document defines the functional and nonfunctional requirements for the Grocery List PWA.

It establishes what the application must do, the capabilities it must provide, and the constraints it must satisfy.

Related authoritative documents:

- `docs/product/decisions.md` — Records product decisions and their rationale.
- `docs/product/roadmap.md` — Defines implementation milestones, sequencing, and scope.
- `docs/design/user-experience.md` — Defines screens, navigation, interactions, and presentation behavior.
- `docs/architecture/architecture.md` — Defines the technical architecture and engineering constraints.
- `docs/architecture/data-model.md` — Defines persisted entities, relationships, indexes, and data-integrity requirements.
- `docs/architecture/technical-decisions.md` — Records technical and architectural decisions.

If a requirement is changed, the related decision and supporting documentation must also be reviewed for consistency.

This document records the current product requirements baseline, which remains pending review. Its contents describe the intended product direction but must not be treated as an approved requirements baseline until the document's review status is explicitly updated. It does not claim that any particular capability has already been implemented.

---

## 2. Product Overview

The Grocery List PWA is a mobile-first grocery shopping application designed to make grocery shopping easier, faster, and more organized.

Users maintain a reusable global grocery catalog, associate items with individual physical store branches, and maintain an independent shopping list for each branch.

The application organizes shopping lists around store locations and captures the user's shopping route through normal purchase activity.

Rather than requiring users to configure an entire store before shopping, the application allows them to begin with minimal information and progressively enrich their catalog and store-specific item locations.

The application operates locally on the user's device without requiring an account, backend, subscription, or cloud synchronization.

The primary experience is designed for mobile phones, although the application must remain functional on desktop and tablet browsers.

---

## 3. Product Goals

The application must:

1. Make creating and maintaining grocery lists quick and convenient.
2. Organize shopping lists around the physical layout of individual store branches.
3. Capture the user's current shopping route through normal shopping activity.
4. Minimize the information users must enter before they can begin shopping.
5. Maintain a reusable global grocery catalog.
6. Support independent shopping preferences and item locations at different physical branches.
7. Provide reliable local persistence and offline operation.
8. Provide an accessible, understandable, mobile-first experience.
9. Maintain a straightforward architecture that supports future enhancements without unnecessary complexity.

Advanced route learning and automatic optimization of future shopping trips are not MVP requirements.

---

## 4. Core Product Concepts

### 4.1 Store

A Store represents a retailer or store brand.

A store may have zero or more physical branches.

### 4.2 Store Branch

A StoreBranch represents a particular physical location belonging to a store.

Each branch maintains independent:
- Grocery item associations.
- Store-specific item locations.
- Regular-item designations.
- Active shopping list.
- Current-trip shopping activity.

Different branches belonging to the same retailer may have different layouts and shopping preferences.

### 4.3 Grocery Item

A GroceryItem is a reusable global catalog entry.

Global item information consists of:
- Name.
- Optional category.
- Optional default quantity.
- Optional default unit.

A GroceryItem is not owned by an individual store or branch.

### 4.4 Store Item Association

A StoreItemAssociation connects a global GroceryItem to an individual StoreBranch.

It contains branch-specific information:
- Store location.
- Regular-item designation.

An item may be associated with multiple branches. Its location and regular-item designation may differ between branches.

### 4.5 Shopping Location

A shopping location describes where an item is found at a particular branch.

The MVP supports:
- Predefined departments.
- Numerically identified aisles.
- Unassigned, when the location is unknown.

Departments are predefined and shared across branches.
The fixed built-in departments and their stable internal IDs have these exact labels:
- Produce
- Meat
- Seafood
- Deli
- Bakery
- Dairy
- Frozen
- Floral
- Pharmacy
- Health & Beauty
- Prepared Foods
- Seasonal

Departments, their IDs, and aisles are part of the three distinct location types:
- Aisle: a positive whole number.
- Department: a stable predefined department ID.
- Unassigned: the fallback location used when no aisle or department has been assigned.

Built-in departments and the built-in category list are neither user-created nor user-managed. Users cannot add, rename, delete, or reorder them.

Aisle numbers are entered freely as positive whole numbers. There is no configured maximum or fixed aisle count.

Aisle numbers are branch-specific location values, not separately managed aisle entities.

Unassigned is a presentation grouping, not a persisted store location.

### 4.6 Grocery Categories

Categories describe the type of grocery item, not its physical location.

Categories are global and predefined for the MVP.

Each GroceryItem may have zero or one category.

Users cannot create, rename, or delete categories in the MVP.

The fixed built-in categories and their stable internal IDs have these exact labels:
- Produce
- Meat & Seafood
- Dairy & Eggs
- Bakery
- Deli
- Frozen Foods
- Pantry
- Breakfast & Cereal
- Baking Supplies
- Condiments & Sauces
- Beverages
- Snacks & Candy
- Household
- Personal Care
- Health & Wellness
- Baby
- Pet Supplies

### 4.7 Shopping List

Each StoreBranch has at most one active ShoppingList.

The shopping list contains entries referencing grocery items and their branch-specific associations.

Each entry maintains its own:
- Quantity.
- Unit.
- Purchased status.
- Purchase sequence when purchased.

Shopping-list quantity and unit are independent of global defaults.

All timestamps use Unix milliseconds stored as JavaScript numbers.

---

## 5. Store and Branch Management Requirements

### 5.1 Store Management

Users must be able to:
- Create stores.
- Rename stores.
- Delete stores.
- View all existing stores.

Creating a store requires only its name. A store may exist without any branches.

Store names must be unique globally, ignoring capitalization and leading/trailing whitespace.
Names must be trimmed on submission. When editing, the current record must be excluded from the uniqueness check, and capitalization-only changes must be allowed and persisted. If a submitted name is unchanged after normalization, the application must avoid an unnecessary name write while still allowing other edited fields to save.

Renaming a store must not affect its branches, associations, or shopping lists.

Deleting a store must permanently remove its branches and their branch-specific data, including their associations and shopping lists. Global GroceryItems and other stores must remain unaffected.

Store deletion requires explicit confirmation identifying the store and explaining the scope of deletion.

### 5.2 Branch Management

Users must be able to:
- Create branches belonging to a store.
- Rename branches.
- Delete branches.
- View the branches belonging to a store.
- Manage grocery item associations for individual branches.

Creating a branch requires only its name.

Branch names must be unique within their parent store, ignoring capitalization and leading/trailing whitespace. Different stores may have branches with the same name.
Names must be trimmed on submission. When editing, the current record must be excluded from the uniqueness check, and capitalization-only changes must be allowed and persisted. If a submitted name is unchanged after normalization, the application must avoid an unnecessary name write while still allowing other edited fields to save.

A new branch must start with:
- No grocery item associations.
- No aisle or department assignments.
- No regular-item designations.
- An empty active shopping list.

The global grocery catalog remains available for adding items.

Creating a branch immediately selects it as the current shopping branch and makes it the last-used branch.

Copying configuration from another branch is outside the MVP.

Deleting a branch must permanently remove its branch-specific associations, shopping list, and other branch-specific data. Global GroceryItems and data belonging to other branches must remain unaffected.

Branch deletion requires explicit confirmation.

### 5.3 Branch Selection

The application must remember the user's last-used shopping branch.

When the application opens:
- Automatically select the last-used branch if it still exists.
- If the last-used branch is unavailable, prompt the user to select an available branch.
- If no branches exist, provide an appropriate setup state.

Users must be able to switch branches at any time.

Switching branches must not clear, modify, or otherwise affect either branch's shopping list.

Selecting a branch in the Stores management area does not change the active shopping branch. Shopping branch selection occurs through the Shopping screen's branch selector.

Only one last-used branch is remembered. Selection history is not required.

---

## 6. Grocery Catalog Requirements

### 6.1 Global Catalog

The application must maintain a global catalog independent of store associations.

Users must be able to browse and search all GroceryItems, including items not associated with the currently selected branch.

The catalog must support:
- Alphabetical item listing.
- Case-insensitive partial-name search.
- Search that ignores leading and trailing whitespace.
- Filtering by predefined category.
- A No category filter option.
- An All categories default filter.

Search and category filtering must work together.

Each catalog entry must display its item name and category when one exists.

### 6.2 Creating Grocery Items

Creating a GroceryItem requires only a name.

The following fields are optional:
- Category.
- Default quantity.
- Default unit.

Duplicate-name validation must occur when the user submits the creation form.

Comparison must ignore capitalization and leading/trailing whitespace.

If a duplicate exists:
- Do not create another GroceryItem.
- Explain that an existing item has the same name.
- Offer the existing item as an alternative.

Continuous duplicate validation while typing is not required.

Creating an item from the global catalog creates only the global GroceryItem. It must not create a branch association or shopping-list entry.

### 6.3 Editing Grocery Items

Users must be able to edit global item information:
- Name.
- Category.
- Default quantity.
- Default unit.

Changes to global item information must be reflected wherever that GroceryItem is displayed.

Editing global information must not overwrite existing shopping-list entry quantities or units.

Grocery item names must be trimmed on submission and compared case-insensitively for uniqueness.
When editing, exclude the current GroceryItem from the uniqueness check. Capitalization-only changes must be persisted. If the normalized name is unchanged, the application must avoid an unnecessary write and may still save other changed fields.

### 6.4 Deleting Grocery Items

Users must be able to permanently delete a GroceryItem from the global catalog.

Global deletion must also permanently remove:
- All StoreItemAssociation records for the item.
- All corresponding shopping-list entries across affected branches.

The operation must be atomic. Partial deletion is unacceptable.

The application must request strong confirmation identifying the GroceryItem by name and explaining the complete deletion scope. The confirmation must explicitly state that the action cannot be undone.

After deletion, the user remains in the catalog. The deleted item disappears from the displayed results while the current search text and category filter are preserved.

---

## 7. Branch-Specific Grocery Item Management

### 7.1 Associated Item List

Users must be able to view all GroceryItems associated with an individual branch.

The branch item list must include both regular and non-regular items.

Each item must display:
- Item name.
- Assigned shopping location, or Unassigned.
- Regular-item status.

The list must be alphabetically ordered by item name, ignoring capitalization.

Users must be able to:
- Search by partial item name.
- Filter by All items, Regular, or Non-regular.
- Combine search and filtering.
- Add existing global catalog items to the branch.
- Open item settings and information.
- Remove an item from the branch.

Search and filters must work together.

The default filter is All items.

The MVP does not require sorting by shopping location or an Unassigned-only filter.

### 7.2 Adding Items to a Branch

Users must be able to add existing global GroceryItems to a branch.

If an item does not already have an association with the selected branch, create one automatically with:
- Location: Unassigned.
- Regular designation: false.

Adding an item to a branch must not automatically add it to the active shopping list.

### 7.3 Branch-Specific Item Settings

Users must be able to manage an item's branch-specific information:
- Shopping location.
- Regular-item designation.

The two fields must be saved together using an explicit Save action. Cancel discards unsaved changes.

The user must be able to select a predefined department or assign a numeric aisle number.

Aisle numbers must be positive whole numbers. Zero, decimals, and alphanumeric values are invalid. No configured maximum is imposed.

The application must remember the last-used aisle number separately for each branch and use it as the initial value when assigning another item's aisle.

Multiple items may share the same aisle number.

### 7.4 Removing an Item from a Branch

Removing a StoreItemAssociation must not delete its global GroceryItem or associations at other branches.

If the item is on that branch's active shopping list, its corresponding shopping-list entry must also be removed.

The association and corresponding list entry must be treated as one recoverable operation:
- Both disappear from the visible interface immediately.
- One Undo action restores both exact records.
- If Undo expires, both records are permanently deleted.

This operation must not leave dangling references.

---

## 8. Shopping-List Requirements

### 8.1 Independent Active Lists

Each branch must maintain at most one active shopping list.

Each branch's list must persist independently of other branches.

Switching branches must preserve all existing list entries and purchase states.

The database must enforce the one-active-list-per-branch invariant.

Every active ShoppingListEntry must reference an existing GroceryItem and exactly one matching StoreItemAssociation for the active shopping list's owning branch.
Related creation and deletion operations must be atomic.

Multiple named lists, archived lists, and historical shopping sessions are outside the MVP.

### 8.2 Adding Items

Users must be able to add grocery items to the active shopping list without leaving the Shopping screen.

The add workflow must:
- Search the global catalog.
- Allow selection of an existing GroceryItem.
- Allow creation of a new GroceryItem.
- Identify items already present on the active list.
- Automatically create a missing branch association when necessary.

The global catalog must be searchable regardless of whether an item is already associated with the active branch.

Selecting an item without an association for the current branch creates an Unassigned, non-regular association automatically.

### 8.3 Creating and Adding a New Item

From the Shopping screen, creating a new item and adding it to the active list must be one operation from the user's perspective.

The operation must:
1. Create the global GroceryItem.
2. Create its current-branch association as Unassigned and non-regular.
3. Create its active shopping-list entry.

The creation form requires only a name. Category, default quantity, and default unit are optional.

The operation must not partially complete. If a required step fails, the database must not be left with inconsistent related records.

Duplicate-name validation follows the global catalog requirements.

Creating a GroceryItem from the global catalog does not perform these branch or shopping-list operations.

### 8.4 Duplicate Shopping-List Entries

The same store-associated GroceryItem must not appear more than once in the same active shopping list.

This applies whether the existing entry is purchased or unchecked.

When a user attempts to add a duplicate:
- Do not create another entry.
- Do not modify the existing entry.
- Preserve its quantity, unit, purchased state, and purchase sequence.
- Explain that the item is already on the list.
- Provide a Close or OK action.
- Where practical, provide an Edit existing item action.

Automatically unchecking an existing purchased entry is not required.

### 8.5 Shopping-List Quantities and Units

Every shopping-list entry maintains its own optional quantity and optional unit.

When an entry is initially created, available GroceryItem defaults may be copied into it.

If no default quantity or unit exists, the corresponding entry field remains blank. The application must not assume a quantity of one or require a unit.

Quantity and unit are independent:
- Quantity may exist without a unit.
- Unit may exist without a quantity.
- Both may be blank.

Users may independently edit or clear either field.

A specified quantity must:
- Be a finite number.
- Be greater than zero.
- Have no more than two decimal places.

Invalid values must be rejected, not silently rounded.

Units are optional free-text values. A predefined unit catalog, unit conversion, and arbitrary unit-length restrictions are not required.

Editing a shopping-list entry must not modify the GroceryItem's default quantity or unit.

### 8.6 Purchased State

Users must be able to mark an entry purchased or return it to the unchecked state.

No confirmation is required for either action.

Marking an entry purchased must:
- Update purchased status.
- Assign the next purchase sequence.
- Record purchase time.
- Persist the changes atomically.

Repeated check actions on an already-purchased entry must not allocate another sequence.

Unchecking an entry must:
- Clear purchased status.
- Clear its purchase sequence.
- Clear its purchase timestamp.
- Preserve quantity and unit.
- Preserve the list's next purchase sequence counter.
- Preserve route history and the original visit position for every already-visited area.

Rechecking assigns the next sequence.
Rechecking must not change an existing route visit or move an already-visited area.
Removing an entry must not remove or rewrite any route visit.

Editing quantity or unit must not change purchased status or purchase sequence.

The MVP does not track actual quantities purchased.

### 8.7 Shopping-List Ordering

The application must organize the current shopping list using both shopping location and purchase activity.

Within each populated shopping area:
- Purchased items appear before unchecked items.
- Purchased items are ordered by purchase sequence, oldest first.
- Unchecked items retain their original relative add order.

Newly added items appear at the end of the unchecked portion of their area.

Shopping areas must progressively reorder during the trip:
- An area becomes visited when its first item is purchased.
- Visited areas are ordered by the purchase sequence of their first purchased item.
- Additional purchases within an already visited area do not change its position.
- Returning to a previously visited area does not change its position.
- Unvisited areas retain their predefined relative order.
- Unassigned always appears last, including when it contains purchased items.

Route history is persistent, independent per branch and list, and represents actual shopping progress.
Unchecking an item, subsequent purchases, and location moves of purchased or unpurchased items must not erase or rewrite an area's visit.
When an Unassigned purchased item receives a location through the purchase prompt, its assigned destination becomes visited.
Moving an item to or from Unassigned through item settings does not create or rewrite route visits.
Route history must not be derived solely from currently purchased entries.

Changing an item's location immediately changes its displayed position while preserving purchased status and purchase sequence.

### 8.8 Shopping-Area Presentation

Shopping areas must be grouped and presented distinctly.

The predefined department order and numeric aisle ordering must be consistent.

Aisles are ordered numerically. Departments are ordered alphabetically. Unassigned is last.

Populated areas are expanded by default.

Users may collapse and expand areas. Expansion state is temporary and does not need to persist across navigation.

Purchasing an item in a collapsed area must not automatically expand that area.

The application must not automatically collapse an area merely because all of its items have been purchased.

### 8.9 Purchased Item Presentation

Purchased entries must remain visible.

They must be visually distinguished from unchecked entries without relying exclusively on color.

Purchased items must retain their quantity and unit display.

Strikethrough text is not required; purchased text should be visually subdued while remaining readable.

### 8.10 Shopping Progress

When the active shopping list contains at least one entry, display:
- Purchased count.
- Total item count.
- A compact progress indicator.

The text format is, for example, "5 of 12 items purchased."

The progress indicator must be hidden when the list contains zero entries.

Progress must update when items are added, removed, checked, unchecked, or restored through Undo.

---

## 9. Shopping Completion and List Regeneration

### 9.1 Completion Prompt

When the user checks the final unchecked entry, the application must present a completion prompt with three choices:

1. **Default items:** Generate a new list from the branch's regular items.
2. **Clear list:** Remove all entries and leave an empty list.
3. **Cancel or Exit:** Preserve the completed list unchanged.

The completion prompt must not repeatedly appear merely because the user revisits an already completed list.

If the user adds an item after dismissing the completion prompt, the list becomes active again. The new entry starts unchecked. Existing purchased entries remain purchased.

The prompt may appear again when the newly active list becomes fully purchased.

The location assignment prompt for a purchased Unassigned item must be resolved before the completion prompt is displayed.
If the user saves a location, checking Make this a regular item must mark the item regular; leaving it unchecked must preserve an existing regular designation.
If the location prompt is dismissed, the item must remain Unassigned and its existing regular designation must be preserved.

### 9.2 Generate from Regular Items

Generating a new list from regular items must perform a merge-and-regenerate operation:

1. Retain all existing unchecked entries, including non-regular items.
2. Preserve the quantity and unit of retained entries.
3. Discard purchased entries.
4. Add regular items not already represented by retained unchecked entries.
5. Initialize new entries from available global defaults, leaving missing defaults blank.
6. Ensure all resulting entries are unchecked.

A retained unchecked entry representing a regular item must not be duplicated or have its quantity and unit overwritten.

The operation requires confirmation only when purchased entries will be discarded.
It requires no confirmation for an empty or unchecked-only list.
Cancelling a required confirmation leaves the existing list unchanged.

The application must also provide Default items as an explicit Shopping-screen action for an empty, partially completed, or fully completed list.
Require confirmation only when purchased entries will be discarded.
Do not require confirmation for an empty or unchecked-only list.
On confirmation or on an operation that requires no confirmation, apply the merge-and-regenerate rules above.
Cancelling confirmation leaves the list unchanged.
Only successful merge-and-regeneration resets the current-trip route history.
A cancelled or failed regeneration leaves route history unchanged.
Successful regeneration clears route history but does not reset or decrement `nextPurchaseSequence`; subsequent purchases continue from the existing counter.

### 9.3 Clear List

Clearing a list immediately removes all entries from the visible shopping list.

The application must offer Undo without requiring a separate confirmation.

Undo restores the exact previous entries and their states and restores the exact route history.
Clear resets the route history. Default items regeneration resets the route history only after successful atomic regeneration.
Clear Undo restores the exact previous `nextAddSequence`, `nextPurchaseSequence`, entries, and route history.

Permanent deletion occurs after the Undo period expires.

---

## 10. Item Information and Editing

### 10.1 Global Catalog Context

When item information is opened from the global catalog, display only global GroceryItem fields:
- Name.
- Category.
- Default quantity.
- Default unit.

Branch-specific associations must not be presented as a management view in the global catalog context.

### 10.2 Branch Context

When item information is opened from a branch or shopping context, display:
- Global GroceryItem information.
- The selected branch's association information.

The two scopes must be visually distinct.

A single Save action may apply changes to both scopes. Cancel discards unsaved changes.

### 10.3 Shopping Context

After saving item information or branch settings from the Shopping screen:
- Return to the Shopping screen.
- Reflect saved changes immediately.
- Preserve the shopping-list entry's quantity and unit.
- Preserve purchased status and purchase sequence.
- Reposition the entry only when its shopping location changes.

Saving without changes must not cause unnecessary database updates or warnings.

---

## 11. Navigation and General Application Requirements

The application must provide three primary destinations:

1. **Shopping:** Active shopping list and everyday shopping activity.
2. **Stores:** Store, branch, and branch-specific item management.
3. **Grocery Catalog:** Global GroceryItem management.

Settings must be separate from primary navigation.

The mobile experience must use persistent bottom navigation.

Desktop layouts may use an appropriate alternative, such as a sidebar, but all primary functions must remain accessible.

The Shopping screen must provide a clearly accessible store/branch selector and an Add item action.

The user must be able to access Settings without disrupting shopping-list state.

Settings contains exactly two preferences:
- Theme: System, Light, or Dark.
- Undo duration: 10 to 100 seconds, defaulting to 10 seconds and persisted in AppSettings.

Changing the Undo duration affects subsequent undoable operations only.

---

## 12. Theme Requirements

The application must support three theme choices:

- System.
- Light.
- Dark.

System is the default and follows the browser or operating-system color preference.

Light and Dark explicitly override the system preference.

The selected theme must persist across application launches.

When System is selected, changes to the system preference must be reflected automatically.

---

## 13. Offline and Local Data Requirements

### 13.1 Local-First Operation

All application data must be stored locally in the browser.

Normal application operations must not require a network connection after the application has loaded and its local data store is available.

Users must be able to perform normal shopping and management operations offline, including:
- Creating and editing grocery items.
- Adding and removing shopping-list entries.
- Editing quantity and unit.
- Checking and unchecking items.
- Managing stores and branches.
- Managing branch-specific associations and locations.
- Generating and clearing shopping lists.

### 13.2 Offline Launch and Reload

After the first successful online load, the application must cache the necessary application shell so it can be closed and reopened without a network connection.

Offline launch and reload must be supported as part of the PWA implementation.

The initial application load and initial caching require an internet connection.

The complete application shell, including every screen, must be cached before offline readiness is claimed.
During initial loading and caching, show clear setup/loading status.
If required assets cannot be cached, explain the failure, offer retry, and allow online use where possible.
Do not report offline readiness until all required assets are available.

### 13.3 Local Data Isolation

Each browser profile and device maintains an independent local database.

The MVP does not synchronize data across browsers or devices.

A new browser profile or device starts with an empty local database.

Manual data export and import for backup or transfer are future enhancements.

### 13.4 Persistent Storage

The application must request persistent browser storage where supported.

The application must explain that browser data clearing, device loss, or other browser-level events can still result in data loss.

### 13.5 Database Migration Safety

Database schema changes must use controlled migrations.

A migration failure must not silently reset, overwrite, or discard existing data.

If a migration cannot complete safely, the application must preserve existing data and report the problem clearly.

Database updates and application updates must maintain compatibility with existing local data.
If an upgrade is blocked or a migration cannot complete safely, explain the block and preserve the existing database.
The application must never silently reset or discard local data during an upgrade.

### 13.6 Application Updates

New application versions must be prepared in the background when online.

The application must notify the user when an update is ready and allow the user to apply it at a convenient time.

Activating an update must use a controlled reload.

Updates must not unexpectedly interrupt active shopping activity or destroy persisted data.

### 13.7 Concurrent Application Instances

The MVP uses a best-effort single-active-instance approach within a browser profile.

Use the Web Locks API where supported to coordinate access.

If another active instance is detected, explain that the user must close the other instance.

Where Web Locks are unsupported, provide a fallback that warns that exclusivity cannot be assured and remains usable.
Do not claim stronger synchronization or conflict-resolution guarantees than the available browser capability provides.

Multi-tab synchronization and conflict resolution are not MVP requirements.

---

## 14. Nonfunctional Requirements

### 14.1 Usability

The application must prioritize:
- Fast access to everyday shopping functions.
- Minimal required data entry.
- Readable shopping-list items.
- Clear distinction between purchased and unchecked entries.
- Predictable navigation.
- Recoverability for common removal actions.
- Understandable confirmation for permanent destructive actions.

The mobile experience is the primary design target.

### 14.2 Accessibility

The application must target WCAG 2.2 Level AA.

Requirements include:
- Appropriate text and interface contrast.
- Keyboard accessibility.
- Visible keyboard focus.
- Screen-reader labels and understandable control names.
- Adequate touch-target sizes.
- Accessible forms and validation messages.
- Accessible dialogs and confirmation workflows.
- Status communication that does not rely on color alone.

The Undo control must be keyboard operable.
Assistive technology must receive meaningful announcements for Undo availability, countdown status, successful completion, and expiration, but not a countdown every second.
The 10–100 second duration is adjustable to provide an accessible opportunity and address WCAG 2.2 Success Criterion 2.2.1 (Timing Adjustable).
The meaningful Undo availability, countdown status, successful completion, and expiration announcements address WCAG 2.2 Success Criterion 4.1.3 (Status Messages).
Elapsed time must include background suspension.

### 14.3 Undo Lifecycle

The application must use one global, most-recent Undo opportunity for shopping-list entry removal, branch association removal, and Clear list.

- The user may set the opportunity to any duration from 10 through 100 seconds. The default is 10 seconds and the setting persists in AppSettings.
- A change applies only to subsequently started undoable operations; an operation already running keeps the duration selected when it began.
- Measure elapsed real time, including background suspension.
- A subsequent undoable action replaces the previous opportunity only after the previous action is finalized.
- Branch switching and unrelated operations do not invalidate the opportunity.
- An operation that conflicts with pending Undo work must first finalize that work.
- Closing or reloading the application finalizes pending work. Unexpected termination must finalize pending work on startup. Undo must not cross sessions.
- Durable recovery may not depend on guaranteed browser unload callbacks.
- Persist sufficient pending-operation recovery data to restore the exact affected records or safely finalize the operation.
- If finalization fails, preserve recoverable data, block conflicting changes, explain the failure in plain language, and offer retry.
- Restoration and finalization of related records must be atomic.

### 14.4 Responsive Compatibility

The application must be usable on:
- Chrome on Android.
- Safari on iPhone and iPad.
- Chrome and Edge on desktop.

The application must remain functional when used in a regular browser without installation.

Platform-specific limitations involving storage, installation, background behavior, and browser APIs must be handled appropriately.
Unsupported capabilities must progressively enhance rather than prevent core use.
Core workflows must be validated in real browsers, and platform-specific differences must be documented.

### 14.5 Reliability and Data Integrity

The application must preserve data integrity during normal operations and failures.

Related multi-record operations must be atomic or use an equally safe mechanism.

The application must not:
- Leave orphaned records after deletion.
- Report success when required persistence operations fail.
- Silently reset the database.
- Silently discard existing user data.
- Present raw database errors or stack traces to ordinary users.

Storage failures and other operational errors must be communicated in understandable language.

### 14.6 Maintainability

The implementation must:
- Separate presentation, business logic, data access, and persistence.
- Organize application code by feature.
- Use TypeScript appropriately.
- Keep dependencies and infrastructure minimal.
- Support automated testing of important business rules and data operations.
- Avoid unnecessary abstraction and speculative infrastructure.

---

## 15. Explicit MVP Exclusions

The following capabilities are not required for the MVP:

### Account and Synchronization Features
- User accounts.
- Authentication.
- Backend services.
- Cloud database storage.
- Cross-device synchronization.
- Cloud backup.

### Advanced Shopping Features
- Multiple named shopping lists per branch.
- Shopping history and archived lists.
- Actual quantity-purchased tracking.
- Unit conversion.
- Pricing and price comparisons.
- Budgeting and estimated shopping totals.
- Manual item or shopping-area sorting.
- Advanced shopping-route learning.
- Automatic route optimization across shopping trips.
- Advanced autocomplete ranking based on frequency or recency.

### Configuration Features
- Custom grocery categories.
- Custom departments.
- Custom branch-specific department definitions.
- Department reordering.
- Aisle renumbering.
- Copying configuration between branches.
- Left-handed interaction customization.

### Data Management Features
- Soft deletion and archives.
- Historical shopping records.
- Automated backups.
- Manual export and import in the initial MVP.

These are possible future enhancements, not commitments to implement.

---

## 16. Requirement Change Management

A requirement may be changed when:
- User feedback demonstrates that an existing behavior is undesirable.
- A product decision is reconsidered and formally replaced.
- Implementation reveals a significant limitation.
- A requirement conflicts with another approved requirement.
- A simpler approach provides equivalent or better user value.

Requirement changes must be reflected in the relevant product decisions, UX, data-model, architecture, and roadmap documents.

Superseded requirements must not remain presented as current implementation obligations.

The product owner must approve changes to established product scope and behavior.

---

## 17. Relationship to Implementation Planning

This document defines the product requirements, not the implementation sequence.

Milestone scope, dependencies, sequencing, implementation status, and milestone acceptance criteria belong in:

`docs/product/roadmap.md`

Milestones may implement only a subset of the capabilities described here.

A requirement being documented does not mean that it is already implemented or belongs to the current milestone.

Each milestone must identify the requirements it implements and provide verifiable completion criteria.
