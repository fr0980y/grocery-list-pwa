# Grocery List PWA — Product Decisions

## 1. Purpose

This document records approved product decisions for the Grocery List PWA.

It provides a durable reference for decisions that affect product scope, user-facing behavior, workflows, and MVP boundaries.

The document is intended to prevent previously settled questions from being repeatedly reopened and to give design and implementation work a consistent source of truth.

## 2. Authority and related documentation

The following documents have distinct responsibilities:

| Document | Authority |
|---|---|
| `docs/product/requirements.md` | What the application must do |
| `docs/product/decisions.md` | Why important product behaviors and scope choices were settled |
| `docs/product/roadmap.md` | The order in which capabilities will be implemented |
| `docs/design/user-experience.md` | Screens, interactions, presentation, and user flows |
| `docs/architecture/architecture.md` | Application structure and technical architecture |
| `docs/architecture/data-model.md` | Persistent entities, fields, relationships, and data lifecycle |
| `docs/architecture/technical-decisions.md` | Approved technical choices and their rationale |

If a detailed requirement or design specification appears to conflict with a decision recorded here, the conflict must be resolved rather than silently choosing one interpretation.

This document records product decisions. It does not prescribe implementation details unless those details are themselves part of an approved user-facing behavior.

## 3. Decision status

Decisions in this document are considered approved unless explicitly marked otherwise.

- **Approved:** Settled product decision. Implementation and design should follow it.
- **Deferred:** Deliberately excluded from MVP or postponed for later consideration.
- **Superseded:** An earlier decision that has been replaced. Superseded decisions are retained only when needed to explain the history of a significant change.

New decisions should be added when a material product question is resolved. Minor implementation choices do not need entries here.

---

# 4. Product direction and scope

## PDR-001 — Local-first application

**Status:** Approved

The application is a local-first grocery shopping tool.

- User data is stored locally in the browser/device.
- Each browser/device maintains its own independent data.
- The application does not require an account or login.
- There is no cloud synchronization.
- Normal application functionality must not depend on an internet connection after the application has been loaded and prepared for offline use.

The product must not introduce analytics, tracking, advertisements, data monetization, or third-party collection/transmission of user data.

## PDR-002 — No account or synchronization system in MVP

**Status:** Approved

MVP does not include:

- User accounts.
- Login or registration.
- Cloud storage.
- Cross-device synchronization.
- Shared shopping lists.
- Multi-user collaboration.

A new browser or device starts with an independent, empty local database.

Manual backup and restore may be considered after MVP.

## PDR-003 — Mobile-first experience

**Status:** Approved

The primary use case is grocery shopping on a mobile device.

The application must be designed and tested with mobile use as the priority. Desktop browsers must remain fully functional, but desktop-specific optimization is not an MVP objective.

## PDR-004 — MVP settings remain minimal

**Status:** Superseded in part by PDR-069

The following is retained as history. Only the theme-only restriction is superseded; the theme choices remain approved.

The only general application setting in MVP is the theme preference.

Theme choices:

- System (default).
- Light.
- Dark.

Additional nonessential settings are deferred.

## PDR-005 — Three primary destinations

**Status:** Approved

The application has three primary destinations:

1. Shopping.
2. Stores.
3. Grocery Catalog.

Settings is a separate destination rather than a fourth primary navigation item.

## PDR-006 — Accessibility target

**Status:** Approved

The MVP targets WCAG 2.2 Level AA.

Accessibility is an ongoing product requirement, not a post-MVP enhancement.

---

# 5. Store and branch decisions

## PDR-007 — Stores and physical branches are separate concepts

**Status:** Approved

A Store represents a retailer. A StoreBranch represents a specific physical location belonging to that retailer.

A store can have multiple branches.

Each branch has its own independent shopping list and branch-specific item configuration.

## PDR-008 — Branches start as blank slates

**Status:** Approved

Creating a branch does not copy configuration from another branch.

A new branch begins with:

- No associated grocery items.
- No assigned shopping locations.
- No regular-item designations.
- An empty shopping list.

The global grocery catalog remains available for associating items with the new branch.

Branch configuration copying is deferred.

## PDR-009 — Store and branch creation requirements

**Status:** Approved

Creating a store requires only a name.

Branches are created separately and require only a name.

Stores may exist without branches. Branches may exist without associated grocery items.

Shopping cannot begin until a branch is selected.

## PDR-010 — Store and branch name uniqueness

**Status:** Approved

Store names must be unique globally.

Branch names must be unique within their parent store.

Uniqueness checks ignore capitalization and leading/trailing whitespace.

Different stores may have branches with the same name.

Names are trimmed and validated on submission. During editing, exclude the current record from the uniqueness check; capitalization-only changes are allowed and persisted. If no field changed, avoid an unnecessary write; a name that is unchanged must not prevent other edited fields from being saved.

## PDR-011 — Store and branch renaming

**Status:** Approved

Stores and branches may be renamed at any time.

Renaming does not change associated data, shopping lists, or relationships.

Renaming does not require confirmation.

## PDR-012 — Store and branch deletion

**Status:** Approved

Deleting a branch permanently deletes its branch-specific associations and shopping-list data.

Deleting a store permanently deletes all of its branches and their branch-specific data.

Neither operation deletes global GroceryItem records.

Both operations require confirmation that clearly identifies the affected store or branch and explains the scope of deletion.

These operations do not offer Undo.

## PDR-013 — One globally remembered last-used branch

**Status:** Approved

The application remembers one last-used branch across all stores.

On launch:

- Select the remembered branch if it still exists.
- If it is unavailable or has been deleted, prompt the user to select an available branch.
- Do not automatically choose another branch based on history.

Creating a branch immediately selects it and makes it the remembered branch.

Selecting a branch through the Shopping selector updates the remembered branch.

## PDR-014 — Branch switching preserves independent lists

**Status:** Approved

Users may switch branches at any time.

Switching branches does not clear, replace, or otherwise modify the previous branch's shopping list.

There is no warning or confirmation when switching with unchecked items.

## PDR-015 — Stores navigation and shopping selection are separate

**Status:** Approved

The Stores destination is used to manage stores and branches.

Selecting a branch from the Stores management screens opens that branch's management view. It does not change the active shopping branch.

The active shopping branch is changed through the selector accessible from the Shopping screen header.

## PDR-016 — Store and branch management presentation

**Status:** Approved

- Stores are listed alphabetically.
- Each store row displays its name and branch count.
- Selecting a store opens a dedicated branch list.
- Branches are listed alphabetically.
- The active shopping branch is visually identified.
- Store and branch lists do not use expandable store rows.
- Store and branch lists do not include search in MVP.
- Branch management provides normal back navigation to its parent branch list and Stores screen.

---

# 6. Grocery catalog and item decisions

## PDR-017 — Global grocery catalog

**Status:** Approved

GroceryItem records are global catalog entries, not copies of items owned by individual stores.

A grocery item has:

- A required name.
- An optional category.
- An optional default quantity.
- An optional default unit.

The catalog is available to all branches.

## PDR-018 — Global item names must be unique

**Status:** Approved

The application prevents duplicate global grocery item names.

Duplicate validation:

- Ignores capitalization.
- Ignores leading and trailing whitespace.
- Occurs when the user submits a create or edit operation.
- Does not continuously validate while the user is typing.

When a duplicate is found, the user is informed and offered the existing item rather than creating another record.

Trim names, exclude the current record while editing, and allow and persist capitalization-only changes. Avoid a write when nothing changed, but preserve other edited fields when the name is unchanged.

## PDR-019 — Categories are global and predefined

**Status:** Approved

Each GroceryItem may have zero or one category.

Categories are global catalog organization, not store-specific shopping locations.

MVP uses predefined categories.

Users cannot create, edit, or delete custom categories in MVP. The fixed built-in categories have stable internal IDs and these user-facing labels:

Produce, Meat & Seafood, Dairy & Eggs, Bakery, Deli, Frozen Foods, Pantry, Breakfast & Cereal, Baking Supplies, Condiments & Sauces, Beverages, Snacks & Candy, Household, Personal Care, Health & Wellness, Baby, and Pet Supplies.

The catalog provides All categories, individual category, and No category filters, combined with text search.

Categories do not determine shopping-list area ordering or current-trip route capture.

## PDR-020 — Default quantity and unit are optional

**Status:** Approved

Catalog default quantity and default unit are independently optional.

Possible combinations include:

- Neither specified.
- Quantity only.
- Unit only.
- Both specified.

The application must not assume a quantity of one when no default quantity exists.

## PDR-021 — Global item information and branch-specific information are separate

**Status:** Approved

Global GroceryItem information consists of:

- Name.
- Category.
- Default quantity.
- Default unit.

Branch-specific StoreItemAssociation information consists of:

- Shopping location.
- Regular-item designation.

Global information must not be duplicated in branch associations.

Changing global item information is reflected wherever that item appears.

## PDR-022 — Branch associations are independent

**Status:** Approved

A GroceryItem can be associated with multiple branches.

Each branch association independently stores the item's location and regular-item designation.

Associating an item with one branch does not automatically associate it with any other branch.

## PDR-023 — Selecting an unassociated catalog item

**Status:** Approved

When a user adds a global catalog item to a branch that does not yet have an association for it, the application automatically creates a branch association with:

- Location: Unassigned.
- Regular item: No.

The user is not prompted to assign a location immediately.

Location assignment is prompted when the item is first purchased while still Unassigned.

## PDR-024 — New item creation from Shopping

**Status:** Approved

The Shopping Add item workflow allows a user to create a new global catalog item without leaving the active shopping list.

Creating an item through this workflow requires only its name. Category, default quantity, and default unit are optional.

A successful Create and Add operation:

1. Creates the global GroceryItem.
2. Creates the active branch's association as Unassigned and not regular.
3. Adds the item to the active shopping list.

These actions are presented as one user operation and must be atomic. Successful Create and Add follows the return, search-clearing, and scrolling behavior in PDR-046.

## PDR-025 — New item creation from the global catalog

**Status:** Approved

Creating a GroceryItem from the global catalog creates only the global catalog record.

It does not automatically create an association with any branch or add the item to a shopping list.

## PDR-026 — Branch item list and filtering

**Status:** Approved

Branch management displays all items associated with that branch, including regular and non-regular items.

The list:

- Is alphabetical by item name, ignoring capitalization.
- Displays the item's location.
- Displays a compact regular-item indicator.
- Supports immediate, case-insensitive partial-name search.
- Supports All items, Regular, and Non-regular filters.
- Allows search and filters to work together.

The default filter is All items.

An Unassigned location is displayed explicitly, without warning styling.

---

# 7. Shopping location decisions

## PDR-027 — Shopping locations consist of aisles and predefined departments

**Status:** Approved

A branch-specific shopping location has one of three distinct types:

- Aisle, identified by a user-entered positive whole number.
- Department, identified by a predefined department ID.
- Unassigned, the special fallback when no location has been assigned.

The old shared StoreAreaDefinition model is not the approved product model.

## PDR-028 — Aisle numbers are positive whole numbers

**Status:** Approved

Aisle numbers must be positive whole numbers.

Examples of valid values:

- 1
- 3
- 27

Examples of invalid values:

- 0
- Negative numbers.
- Decimal numbers.
- Alphanumeric values such as 3A or 12B.

There is no configured maximum aisle number and no fixed aisle count.

Users do not configure the number of aisles in a branch.

## PDR-029 — Aisle numbers are branch-specific location values

**Status:** Approved

Multiple items may share the same aisle number.

An aisle number identifies a shopping location, not a unique item assignment.

Aisle values are independent between branches.

## PDR-030 — Remember the last-used aisle number per branch

**Status:** Approved

When assigning an aisle location, the application remembers the last-used aisle number for that branch and prefills it when assigning another item's aisle.

This preference is independent for each branch.

## PDR-031 — Shopping location ordering

**Status:** Approved

Shopping locations are ordered as follows:

1. Aisles in ascending numeric order.
2. Predefined departments in alphabetical order.
3. Unassigned at the bottom.

Users cannot create custom departments or reorder departments in MVP.

The fixed built-in departments have stable internal IDs and these user-facing labels: Produce, Meat, Seafood, Deli, Bakery, Dairy, Frozen, Floral, Pharmacy, Health & Beauty, Prepared Foods, and Seasonal.

## PDR-032 — Location changes immediately affect shopping-list position

**Status:** Approved

Changing an item's branch-specific location immediately changes its displayed shopping-list area and position.

The change does not clear the item's purchased status or purchase sequence.

The new location is retained for future shopping trips.

Moving either a purchased or an unpurchased item does not create or rewrite route visits.

---

# 8. Shopping-list decisions

## PDR-033 — One independent active list per branch

**Status:** Approved

Each StoreBranch has one independent active shopping list.

Switching branches displays that branch's list.

MVP does not support multiple lists per branch or shopping-trip history.

Every active ShoppingListEntry references an existing GroceryItem and exactly one matching StoreItemAssociation in its list's owning branch. Related creation and deletion must be atomic.

## PDR-034 — Shopping-list quantities and units are independent of defaults

**Status:** Approved

When an item is added to a shopping list, its current quantity and unit are initialized from the global defaults when available.

If a default is absent, the corresponding shopping-list value remains blank.

The shopping-list values are independent of catalog defaults and can be edited without changing those defaults.

## PDR-035 — Shopping-list quantity validation

**Status:** Approved

A supplied shopping-list quantity must be:

- Numeric.
- Finite.
- Greater than zero.
- Limited to two decimal places.

Quantity and unit are independently optional.

Users may clear either field independently.

Units are optional free text in MVP.

## PDR-036 — Shopping-list entry editing is deliberately limited

**Status:** Approved

The shopping-list entry edit screen exposes exactly two editable fields:

- Quantity.
- Unit.

It does not expose:

- Item name.
- Shopping location.
- Regular-item designation.
- Catalog default quantity.
- Catalog default unit.

Item name and branch configuration are managed through the appropriate item settings and information screens.

## PDR-037 — Duplicate active-list entries are prevented

**Status:** Approved

The same branch-associated GroceryItem cannot appear more than once in the active shopping list, whether the existing entry is purchased or unpurchased.

When a duplicate add is attempted:

- No new entry is created.
- The existing entry is not modified.
- Its quantity, unit, and purchased state remain unchanged.
- A dialog explains that the item is already on the list and was not added.
- The dialog always provides a Close/OK action.
- The dialog should offer Edit existing item when practical.

Selecting Edit existing item opens the existing shopping-list entry editor.

An option to uncheck an already-purchased duplicate is deferred.

## PDR-038 — Shopping-list row interaction

**Status:** Approved

The shopping-list row is the primary check/uncheck interaction.

The entire row is a touch target except for its contextual menu.

The row includes:

- Item name.
- Optional current quantity and unit.
- Visible purchased indicator.
- Three-dot contextual menu.

The contextual menu is positioned separately so opening it does not toggle the purchased state.

## PDR-039 — Check and uncheck are immediate

**Status:** Approved

Checking or unchecking an item requires no confirmation.

An accidental check can be reversed by tapping the row again.

When checked:

- The item immediately displays purchased styling.
- It moves into the purchased portion of its area.
- Its purchase sequence is recorded.
- Its area is visited according to PDR-048.

When unchecked:

- The purchased state is cleared.
- Purchase metadata is cleared.
- The item returns to the unpurchased portion of its area.
- Its quantity and unit are preserved.
- The area's recorded route visit remains unchanged.

No blocking animation or confirmation toast is required.

## PDR-040 — Purchased items remain visible

**Status:** Approved

Purchased items remain visible in the shopping list.

They are not automatically hidden or filtered out.

Purchased items use subdued styling and a checked indicator. They do not use strikethrough text.

Quantity and unit remain visible.

## PDR-041 — Purchased and unpurchased item ordering

**Status:** Approved

Within each shopping area:

- Purchased items appear before unpurchased items.
- Purchased items are ordered by purchase sequence.
- Unpurchased items retain their original add order.

Changing quantity or unit does not affect purchase state or sequence.

Changing location does not clear purchase state or sequence.

## PDR-042 — Shopping progress summary

**Status:** Approved

When the active list contains at least one item, the Shopping screen displays:

- Purchased item count.
- Total item count.
- A thin green progress bar.

The text format is:

`5 of 12 items purchased`

The summary is positioned directly below the store/branch header and above the shopping areas.

The progress summary and bar are hidden when the list is empty.

No additional shopping statistics are included in MVP.

## PDR-043 — Shopping-area headers and expansion

**Status:** Approved

Each populated shopping area displays:

- Its area name.
- Its total item count, including purchased and unpurchased items.
- An expand/collapse control.

All populated areas are expanded by default.

Users may temporarily collapse or expand areas.

Expansion state is not persisted. Navigating away and returning resets populated areas to expanded.

Purchasing an item in a collapsed area does not automatically expand it.

## PDR-044 — Add item remains readily available

**Status:** Approved

The Shopping screen provides a prominent Add item action.

It remains available whenever a shopping branch is selected, including when the list is empty or long.

The action is a floating control near the bottom-right of the screen, above the bottom navigation, using a plus icon and the label Add item.

It must not obscure list content or navigation controls.

## PDR-045 — Shopping Add item search

**Status:** Approved

The Add item workflow searches the entire global catalog, including items not yet associated with the active branch.

Search behavior:

- Immediate partial-name matching.
- Case-insensitive.
- Leading and trailing whitespace ignored.
- Alphabetical results.
- Category displayed when available.
- Already on list indicator displayed when applicable.

An empty search field displays the entire catalog alphabetically.

Already-on-list results remain selectable so the duplicate dialog can explain the situation.

When no matches exist, display No items found and provide Create new item.

There is no separate shopping-list search field in MVP.

## PDR-046 — Add item success and cancellation behavior

**Status:** Approved

After a successful addition:

- Show brief non-blocking confirmation.
- Clear the Add item search field.
- Return to the Shopping list.
- Scroll to the newly added entry.

Cancelling the Add item workflow makes no changes.

Reopening Add item starts with a blank search field.

Cancelling new-item creation returns to the Add item search and preserves the search text.

---

# 9. Current-trip route capture decisions

## PDR-047 — Basic current-trip route capture is MVP

**Status:** Approved

The final arrangement of shopping areas during a trip represents the route taken through the store.

The application progressively captures this route as items are purchased.

Basic current-trip route capture is an MVP feature.

Learning routes across multiple trips and automatic route optimization are deferred.

## PDR-048 — Visited-area ordering

**Status:** Approved

When an area is first visited by a purchase during the current trip:

- That area moves above unvisited areas.
- Its position records when that area was first visited in the current trip.

Subsequent purchases in the same area do not change its position.

Returning to a previously visited area does not change its position.

Unvisited areas preserve their predefined relative order.

Unassigned remains at the bottom regardless of purchase state.

Route history is independent per branch/list and represents actual shopping progress. Unchecking the first purchased item, later purchases, and moving purchased or unpurchased items do not erase, create, or rewrite an area's visit. Route history must persist and cannot be derived solely from currently purchased entries. Clear resets it and Undo restores it exactly; Default items regeneration resets it.
Individual entry removal does not erase or rewrite route history.

## PDR-049 — Unassigned purchase prompt

**Status:** Approved

When a user purchases an item whose branch-specific location is Unassigned, the application prompts the user to assign a location.

The prompt includes an optional, initially unchecked Make this a regular item option.

If the user saves a location:

- The branch association is updated.
- Checking Make this a regular item marks it regular; leaving it unchecked does not remove an existing regular designation.
- The location is remembered for future shopping trips.
- The assigned destination becomes visited.

If the user dismisses the prompt:

- The item remains Unassigned.
- Its purchased state remains.
- Its existing regular-item designation is preserved.

Items that already have a location do not prompt for location assignment when purchased.

When this purchase completes the list, resolve the location prompt before displaying the completion prompt.

## PDR-050 — Regular-item designation changes only through approved workflows

**Status:** Approved

The regular-item designation can be changed through:

- Branch-specific Item settings.
- The purchase-time Unassigned location prompt.

There is no separate quick action for toggling regular status from the shopping list or branch item list.

---

# 10. Shopping-list completion and regeneration

## PDR-051 — Completion prompt

**Status:** Approved

When the final unchecked shopping-list item is checked, the application displays a completion prompt with three choices:

1. Default items.
2. Clear list.
3. Cancel / Exit.

The prompt is triggered by the completion event, not simply by opening or revisiting a completed list.

## PDR-052 — Cancel preserves the completed list

**Status:** Approved

Choosing Cancel / Exit dismisses the completion prompt and leaves the completed shopping list unchanged.

The completed list remains available for review.

## PDR-053 — Default items uses merge-and-regenerate

**Status:** Approved

Choosing Default items generates the next shopping list from the branch's regular items while retaining relevant unchecked entries from the current list.

The operation follows these rules:

1. Retain existing unchecked entries, including non-regular items.
2. Preserve the current quantity and unit of retained entries.
3. Discard purchased entries.
4. Add regular items that are not already represented by retained unchecked entries.
5. Initialize newly added entries from global default quantity and unit when available.
6. Leave unspecified quantity or unit values blank.
7. Ensure all resulting entries are unchecked.
8. Do not duplicate a regular item already represented by a retained unchecked entry.

Default items is also an explicit Shopping-screen action when the list is empty, partially completed, or fully completed. Confirmation is required only when purchased entries will be discarded; no confirmation is required for an empty or unchecked-only list.

Cancelling the confirmation leaves the list unchanged.

Only successful merge-and-regeneration resets the current-trip route history. A cancelled or failed operation leaves route history unchanged.
Successful regeneration clears route history but does not reset or decrement `nextPurchaseSequence`. It also does not reuse purchase-sequence values; subsequent purchases continue from the existing counter.

This decision supersedes the earlier full-replacement approach.

## PDR-054 — Clear list

**Status:** Approved

Choosing Clear list removes all entries from the visible shopping list immediately.

Clear list does not require a confirmation dialog.

The application displays brief feedback with an Undo option.

The original records and exact route history are recoverable during the global Undo opportunity defined in PDR-069. Clear resets route history; Undo restores it along with the prior list. Otherwise the pending deletion is finalized under PDR-069.

## PDR-055 — A completed list can become active again

**Status:** Approved

If a user adds a new item after dismissing the completion prompt:

- The new item is unchecked.
- Previously purchased entries remain purchased.
- The list becomes active again.

The completion prompt appears again when the new unchecked item is purchased and the list becomes complete.

---

# 11. Item information and contextual actions

## PDR-056 — Shopping-list contextual menu

**Status:** Approved

Each shopping-list entry has a contextual menu containing:

- Item settings.
- Item information.
- Remove from shopping list.

The menu is a compact popup anchored beside the three-dot control, not a bottom sheet.

## PDR-057 — Item settings context

**Status:** Approved

Item settings in a branch context expose:

- Shopping location.
- Regular-item designation.

Both fields are saved explicitly through Save.

Cancel discards changes.

Saving returns the user to the originating context.

## PDR-058 — Item information context

**Status:** Approved

Item information from a branch context displays global and branch-specific information in separate sections.

Both sections can be edited through one Save/Cancel workflow.

Item information from the global catalog displays only global information.

The global catalog does not provide management of all branch associations.

## PDR-059 — Return behavior after editing

**Status:** Approved

When Item settings or Item information is opened from Shopping:

- Saving returns to Shopping.
- Cancelling returns to Shopping.
- Changes are reflected immediately.
- Existing shopping-list quantity and unit are preserved.
- Purchased status and purchase sequence are preserved.
- The entry is repositioned only if its location changes.

Saving without changes returns normally without an unnecessary database update or warning.

## PDR-060 — Remove from shopping list

**Status:** Approved

Remove from shopping list removes the entry from the visible list immediately, regardless of purchased state.

No confirmation is required.

The application provides brief feedback with Undo.

Undo restores the exact previous entry state, including its position, quantity, unit, purchased status, and purchase sequence.

Removing a shopping-list entry does not modify the global GroceryItem or branch association.

## PDR-061 — Remove from this store

**Status:** Approved

Removing an item from a branch deletes only that branch's StoreItemAssociation.

If the item is present in that branch's active shopping list, the corresponding entry is also removed.

The visible removal is immediate and uses one Undo action.

Undo restores both records to their previous state.

The branch association and corresponding entry are finalized under the global Undo lifecycle in PDR-069.

The global GroceryItem and associations with other branches remain untouched.

## PDR-062 — Global GroceryItem deletion

**Status:** Approved

Deleting a GroceryItem globally permanently deletes:

- The global GroceryItem.
- All StoreItemAssociation records for that item.
- All corresponding ShoppingListEntry records.

The operation must be all-or-nothing.

The confirmation must identify the item by name, explain the full deletion scope, and state that the operation cannot be undone.

The confirmation provides explicit Cancel and Delete item actions.

This is a destructive global operation and must be visually distinct from ordinary remove actions.

## PDR-063 — Branch and store deletion do not use Undo

**Status:** Approved

Branch and store deletion require explicit confirmation.

The confirmation explains the branch-specific data that will be permanently removed.

Global GroceryItem records remain when a branch or store is deleted.

These operations do not provide Undo.

---

# 12. Offline and application behavior

## PDR-064 — Offline application use is an MVP requirement

**Status:** Superseded in part by PDR-070

The following offline requirement remains approved. The browser-support portion below is superseded by PDR-070.

After the first successful online load and complete caching of the application shell and all screens, including screens not yet visited, users must be able to close and reopen the application and navigate offline.

Normal application operations must work offline, including:

- Managing stores and branches.
- Managing the grocery catalog.
- Managing branch associations.
- Adding and editing shopping-list entries.
- Checking and unchecking items.
- Assigning shopping locations.
- Completing and regenerating shopping lists.

The first successful application load and initial caching require internet access.

Show clear initial setup/loading until all required assets are cached; do not claim offline readiness earlier. Explain caching failures, offer retry, and allow online use where possible.

Formal browser-support targets are established by PDR-070; this offline requirement remains applicable to every formally supported target.

The following browser-compatibility text is historical and is superseded by PDR-070:

Target the current stable and previous major versions of Chrome, Edge, Firefox, and Safari on desktop and mobile where the required APIs are available. Browser-specific capabilities and installability are progressive enhancements; document platform limitations.

## PDR-065 — PWA installation is an MVP requirement

**Status:** Approved

The application should be installable as a PWA where supported.

Target installation experiences include:

- Android browser installation.
- iOS Safari Add to Home Screen.
- Chrome and Edge desktop installation.

The application must remain fully functional in a regular browser without installation.

## PDR-066 — Controlled application updates

**Status:** Approved

Application updates should be downloaded and prepared in the background.

When an update is ready, notify the user and allow them to apply it by choosing to reload at a convenient time.

Do not force an interruption during an active shopping session.

Applying an update must preserve existing local data and maintain compatibility. Explain a blocked upgrade and never silently reset data.

## PDR-067 — Persistent local storage

**Status:** Approved

The application requests persistent browser storage where supported.

The application cannot guarantee that users or browsers will never clear local data, but it must handle storage failures and communicate them clearly.

## PDR-068 — Best-effort single active instance

**Status:** Approved

MVP uses a best-effort single-active-instance model for a browser profile/device.

Prefer Web Locks where supported; otherwise use best-effort detection.

An additional instance should explain that another instance is active and ask the user to close it.

MVP does not provide multi-tab synchronization or conflict resolution.

When exclusivity cannot be assured, warn the user of that uncertainty and remain usable. Do not claim stronger guarantees than the available capability provides.

## PDR-069 — Accessible global Undo duration

**Status:** Approved

This decision supersedes only PDR-004's restriction that theme is the sole general setting. Settings contains Theme and Undo duration only; System (default), Light, and Dark remain the theme choices.

Use one global, most-recent Undo opportunity for shopping-list entry removal, branch association removal, and Clear list. The user can set its duration before an operation from 10 to 100 seconds; the default is 10 seconds. Persist the setting in AppSettings. A change affects subsequent operations, not a timer already running.

Undo must be keyboard operable. Appropriately announce availability, countdown, completion, and expiration status to assistive technology under WCAG 2.2 success criterion 4.1.3 without disruptive per-second announcements. The adjustable duration addresses success criterion 2.2.1.

Measure elapsed real time, including background suspension. A new undoable action anywhere replaces the previous opportunity, which must first be finalized. Branch switching and unrelated operations do not invalidate it; an operation that conflicts with the pending action must first finalize it.

Close or reload finalizes the pending operation. Unexpected termination finalizes it on the next startup; Undo does not cross sessions. Durable recovery must not depend on guaranteed browser unload callbacks. If finalization fails, preserve recoverable data, block conflicting changes, explain the failure, and offer retry.

The duration is user-adjustable to provide an accessible opportunity without introducing unrelated settings.

## PDR-070 — Formal browser support targets

**Status:** Approved

This decision supersedes only the browser-compatibility portion of PDR-064 and establishes the formal MVP browser-support targets:

- Chrome on Android.
- Safari on iPhone and iPad.
- Chrome and Edge on desktop.

Firefox and other browser/platform combinations are not formal MVP support commitments.

The application must remain usable through regular browser access; installation is not required.

Browser-specific installation and optional capabilities remain progressive enhancements. Platform-specific installation, storage, background, and API limitations must be handled and documented appropriately.

PDR-064's offline-operation requirement remains fully approved and applies to the formal support targets.

No browser-version range is established by this decision.

**Rationale:**

- Focuses implementation and validation on the product's approved mobile and desktop targets.
- Avoids implying formal support commitments for Firefox or additional browser/platform combinations.
- Preserves regular-browser use and graceful progressive enhancement.

---

# 13. Explicitly deferred product capabilities

The following capabilities are not part of MVP unless separately approved.

| Capability | Status |
|---|---|
| Manual data export and backup | Deferred |
| Manual data import and restore | Deferred |
| Cross-device data transfer | Deferred |
| Cloud synchronization | Deferred; would require revisiting local-only product direction |
| User accounts and login | Deferred; would require revisiting local-only product direction |
| Shared lists and multi-user collaboration | Deferred |
| Multiple shopping lists per branch | Deferred |
| Shopping-trip history and archives | Deferred |
| Learned route preferences across trips | Deferred |
| Automatic route optimization | Deferred |
| Custom categories | Deferred |
| Custom shopping departments and locations | Deferred |
| Branch configuration copying | Deferred |
| Price tracking and budget management | Deferred |
| Actual purchased-quantity tracking | Deferred |
| Multi-tab synchronization | Deferred |
| Advanced left-handed interaction layout | Deferred pending research |
| Custom unit conversion | Deferred |

Deferred does not mean rejected permanently. It means the capability must not enter MVP implementation without an explicit scope decision.

---

# 14. Superseded decisions and historical notes

The following earlier approaches are no longer authoritative:

| Earlier approach | Current decision |
|---|---|
| PDR-004 theme-only settings restriction | Superseded in part by PDR-069: Settings contains Theme and Undo duration; the theme choices remain unchanged. |
| PDR-064 browser-compatibility portion | Superseded in part by PDR-070: offline-operation requirements remain approved, while formal browser targets are now Chrome on Android, Safari on iPhone/iPad, and Chrome and Edge on desktop. |
| Shared StoreAreaDefinition model for all shopping locations | Numeric aisle locations plus predefined departments |
| Fixed or configurable aisle count | User-entered positive whole-number aisle values, with no configured maximum |
| Full replacement when generating default items | Merge-and-regenerate |
| Suggest location based on the most recently purchased item's location | Prompt for location when an Unassigned item is purchased |
| Location prompt without regular-item option | Prompt includes optional Make this a regular item |
| No removal of shopping-list entries | Removal is supported with Undo |
| No editing of shopping-list quantities | Quantity and unit are independently editable |
| Purchased items use strikethrough | Purchased items use subdued styling without strikethrough |
| Shopping areas automatically collapse after completion | Areas are expanded by default and can be temporarily collapsed by the user |
| Last-used branch remembered separately per retailer | One globally remembered last-used branch |
| Branch management selection changes active shopping branch | Branch management and active shopping selection are separate |
| Basic current-trip route capture deferred | Basic current-trip route capture is an MVP requirement |
| Offline app launch and PWA installation deferred beyond MVP | Offline app launch and installability are MVP requirements |

Historical planning documents may contain these earlier approaches. They must not be used as implementation authority where they conflict with this document or the current requirements and design specifications.

---

# 15. Changing approved decisions

An approved decision should be changed only when there is a clear reason.

When changing a decision:

1. Identify the existing decision.
2. Explain the reason for changing it.
3. Record the new approved behavior.
4. Mark the previous decision as superseded when its history is useful.
5. Update affected requirements, UX, architecture, data-model, and roadmap documents.
6. Ensure implementation plans and tests no longer rely on the old behavior.

Do not silently rewrite settled decisions or leave contradictory versions in different documents.

The goal of this decision log is to preserve the reasoning and approved product behavior as the application evolves.
