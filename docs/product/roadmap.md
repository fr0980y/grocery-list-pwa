# Grocery List PWA — Product Roadmap

## 1. Purpose

This roadmap defines the planned implementation sequence for the Grocery List PWA, from its current scaffold through a completed MVP.

Milestones are organized around coherent capabilities that can be implemented, tested, and verified independently. Each milestone establishes a usable foundation for the next.

This document governs implementation sequencing. It does not replace the product requirements, design specifications, architecture documentation, or technical decisions.

## 2. Roadmap principles

Implementation will follow these principles:

- **Build foundations first.** Establish reliable persistence, domain rules, and data integrity before building substantial user workflows.
- **Deliver coherent capabilities.** Each milestone should produce a meaningful, testable increment rather than an arbitrary collection of tasks.
- **Preserve data.** Database migrations, destructive operations, and related multi-record changes must protect existing user data.
- **Test domain behavior independently.** Important business rules should be testable without requiring the full user interface.
- **Build for local-first operation.** Normal application operations use local browser storage and must not depend on a network connection.
- **Treat accessibility as ongoing work.** Accessibility requirements apply throughout implementation, not only during final release testing.
- **Avoid premature enhancements.** Post-MVP ideas should not expand milestone scope unless a requirement is explicitly approved.
- **Validate the actual repository.** Before implementation begins, inspect the current repository and reconcile its real state with the planned milestone. Do not assume an earlier implementation or dependency is still present.

## 3. MVP milestone overview

| Milestone | Name | Primary outcome |
|---|---|---|
| 1 | Persistence and Domain Foundation | Reliable local database and tested core domain operations |
| 2 | Application Shell and Store/Branch Management | Usable application structure with store and branch lifecycle management |
| 3 | Grocery Catalog and Branch-Specific Item Management | Complete global catalog and branch-specific item configuration |
| 4 | Shopping Workflow and Current-Trip Route Capture | Complete end-to-end grocery shopping experience |
| 5 | PWA, Offline Readiness, and MVP Release Hardening | Installable, offline-launchable, accessible, release-ready application |

The intended dependency sequence is Milestone 1 → 2 → 3 → 4 → 5.

Some cross-cutting work, particularly accessibility, error handling, and test infrastructure, will span multiple milestones.

---

## 4. Milestone 1 — Persistence and Domain Foundation

### Goal

Establish the reliable local data foundation and core domain behavior needed by every subsequent feature.

This milestone should prove that the application can create, retrieve, and update its core records safely, with data persisting across application sessions. It also establishes the foundational shopping-list entry-removal operation without introducing the later management workflows for deleting stores, branches, catalog items, or branch associations.

### Scope

**Technical foundation**

- Configure and verify the existing Next.js application for the intended static-export deployment.
- Establish the database layer using Dexie.js and IndexedDB.
- Define the initial database schema and indexes.
- Establish database initialization and readiness handling.
- Establish stable record ID and timestamp conventions.
- Implement controlled database versioning and migration foundations.
- Establish the test infrastructure, including Vitest and Fake IndexedDB.
- Add React Testing Library only where component-level tests justify it.

**Core domain model**

Establish the initial entities and their relationships:

- Store
- StoreBranch
- GroceryItem
- StoreItemAssociation
- ShoppingList
- ShoppingListEntry

The final schema must follow the approved data-model document. In particular, it must use the current location model rather than the obsolete shared `StoreAreaDefinition` and `areaId` design.

**Core domain rules**

- A store may have multiple branches.
- A branch has its own independent shopping list.
- Grocery items are global catalog records.
- Store-item associations contain branch-specific location and regular-item information.
- Shopping-list quantities and units are independent of catalog defaults.
- Quantity and unit are independently optional.
- Any supplied quantity must be finite, greater than zero, and have no more than two decimal places.
- Shopping-list purchase state and purchase sequence follow the approved rules.
- Related multi-record database operations must be transactional where necessary.
- Database constraints and domain validation must prevent invalid or duplicate relationships.

**Initial domain operations**

Implement and test the foundational operations needed to demonstrate the model:

- Create and retrieve stores, branches, grocery items, associations, lists, and entries.
- Update applicable records.
- Add a shopping-list entry.
- Edit an entry's quantity and unit independently.
- Check and uncheck an entry.
- Maintain purchase sequence metadata.
- Remove an individual shopping-list entry without deleting or modifying its global grocery item or branch association.
- Create and retrieve the branch's independent active list.
- Perform representative multi-record operations transactionally.

This milestone does not require the complete user-facing workflows for these operations.

Deletion of stores, branches, global grocery items, and branch associations, including their relationship-aware lifecycle behavior, belongs to the later milestones that introduce those management workflows.

Purchase-state and purchase-sequence behavior established here does not include current-trip route capture, route-history management, or the user-facing purchase-time destination-assignment workflow. Those capabilities belong to Milestone 4.

### Dependencies

- Approved product requirements.
- Approved architecture and data-model decisions.
- Verified repository baseline and development tooling.

### Completion criteria

- The database initializes successfully and is ready before database-dependent application functionality is used.
- The schema represents the approved entities and relationships without obsolete area-model structures.
- Core records can be created, retrieved, and updated.
- Shopping-list entry removal preserves its global grocery item and branch association.
- Data persists across reloads and browser sessions.
- Independent branches have independent shopping lists.
- Domain validation rejects invalid quantities and invalid relationships.
- Purchase sequence behavior is covered by automated tests.
- Related multi-record operations cannot leave partially updated data.
- Database migrations have a controlled versioning foundation.
- Automated tests run successfully.
- Linting and production build pass.
- Existing data is not silently reset or discarded if initialization or migration fails.

### Out of scope

- Complete store, branch, and catalog user interfaces.
- Deletion workflows for stores, branches, global grocery items, and branch associations.
- Full shopping screen.
- Current-trip route capture and route-history management.
- Purchase-time destination-assignment workflow.
- PWA installation and offline app-shell launch.
- Service-worker update workflow.
- Cloud sync, accounts, or backend services.
- Advanced multi-tab synchronization.

---

## 5. Milestone 2 — Application Shell and Store/Branch Management

### Goal

Create the usable application structure and implement the store and branch management workflows that establish the context for grocery shopping.

At the end of this milestone, a user should be able to create and manage stores and branches, select a branch for shopping, and return to the same branch on a subsequent visit.

### Scope

**Application shell and navigation**

- Establish the primary application layout.
- Implement the three primary destinations:
  - Shopping
  - Stores
  - Grocery Catalog
- Provide a separate Settings destination.
- Implement the mobile-first navigation structure.
- Establish shared layout and interaction patterns.
- Implement the general Settings screen with the approved theme options:
  - System
  - Light
  - Dark
- Persist the theme preference and respond to system theme changes when System is selected.
- Implement the persisted Undo-duration preference with a 10-second default and an adjustable 10–100 second range.
- Apply the Undo-duration setting to subsequently started undoable operations, without changing an active countdown.

**Store management**

- List stores alphabetically.
- Display each store's name and branch count.
- Create a store using a required name.
- Rename a store.
- Delete a store with the required confirmation and cascade behavior.
- Enforce case-insensitive, trimmed store-name uniqueness.
- Support stores that do not yet have branches.
- Provide the approved empty state.

**Branch management**

- Display a selected store's branches alphabetically.
- Create a branch using a required name.
- Rename a branch.
- Delete a branch with the required confirmation and cascade behavior.
- Enforce branch-name uniqueness within its parent store, ignoring capitalization and leading/trailing whitespace.
- Allow different stores to have branches with the same name.
- Create new branches as blank slates, without copying associations, locations, or regular-item designations.
- Provide the approved branch-list empty state.

**Branch selection**

- Implement the store/branch selector accessible from the Shopping screen header.
- Remember one globally last-used branch.
- Automatically select the last-used branch when it remains available.
- Prompt the user to select a branch if the remembered branch is unavailable.
- Immediately select and remember a newly created branch.
- Allow branch switching without changing or clearing the other branch's shopping list.
- Keep branch management navigation separate from active shopping-branch selection.

**Deletion and data integrity**

- Confirm branch deletion before removing branch-specific records.
- Confirm store deletion before removing its branches and branch-specific records.
- Preserve global GroceryItem records when a branch or store is deleted.
- Ensure deletion operations do not leave orphaned branch-specific records.

### Dependencies

- Milestone 1 database and domain foundation.
- Approved store/branch lifecycle and selection requirements.
- Approved navigation and theme decisions.

### Completion criteria

- The application shell and primary navigation work on supported mobile and desktop browsers.
- Users can create, view, rename, and delete stores and branches.
- Store and branch ordering and uniqueness rules are enforced.
- Branches are created independently, without copied branch-specific data.
- The active shopping branch can be selected and switched.
- The last-used branch is remembered and restored when available.
- Deleting the last-used branch results in the approved branch-selection state.
- Switching branches preserves each branch's independent shopping list.
- Store and branch deletion preserves global catalog records and removes the appropriate branch-specific data.
- Theme selection works and persists.
- Undo duration defaults to 10 seconds, accepts only the 10–100 second range, persists in AppSettings, and affects subsequent undoable operations without changing an active countdown.
- Empty states and confirmation flows match the approved UX specification.
- Automated tests cover lifecycle, selection, uniqueness, and deletion behavior.
- Linting and production build pass.

### Out of scope

- Full grocery catalog management.
- Branch-specific grocery item management.
- Full shopping workflow.
- PWA installation and offline app-shell launch.
- Branch copying or configuration templates.

---

## 6. Milestone 3 — Grocery Catalog and Branch-Specific Item Management

### Goal

Implement the global grocery catalog and the branch-specific item configuration that determines how grocery items are organized and used at each store.

At the end of this milestone, users should be able to maintain their grocery catalog, associate items with individual branches, and configure each item's shopping location and regular-item designation.

### Scope

**Global grocery catalog**

- List global GroceryItem records alphabetically.
- Create grocery items.
- Edit grocery item information.
- Delete grocery items globally with the required strong confirmation.
- Search the catalog using immediate, case-insensitive partial-name matching.
- Support the approved predefined categories.
- Allow each item to have zero or one category.
- Support optional default quantity and default unit.
- Validate duplicate names on submission, ignoring capitalization and leading/trailing whitespace.
- Prevent duplicate global grocery item names.
- Keep category management limited to the predefined MVP categories.

**Branch-specific item associations**

- Associate existing global grocery items with a branch.
- Automatically create new associations as Unassigned and not regular.
- List all items associated with a branch alphabetically.
- Display each item's location and regular-item designation.
- Search branch items using immediate, case-insensitive partial-name matching.
- Provide the Regular, Non-regular, and All items filters.
- Allow users to configure an item's branch-specific location.
- Support numeric aisle locations and predefined department locations.
- Enforce positive whole-number aisle values without a configured maximum.
- Remember the last-used aisle number separately for each branch when assigning aisle locations.
- Allow users to designate an item as regular.
- Require explicit Save and support Cancel for branch item settings.

**Item information and editing context**

- Provide global item information in the catalog context.
- Provide global and branch-specific item information in the branch context.
- Keep global fields on GroceryItem and branch-specific fields on StoreItemAssociation.
- Ensure global edits are reflected wherever the item is displayed.
- Keep branch-specific actions and information scoped to the relevant branch.
- Do not expose management of all branch associations from the global catalog context.

**Removal and deletion behavior**

- Remove an item from one branch without deleting its global catalog record or other branch associations.
- Remove the corresponding active shopping-list entry when an association is removed.
- Provide the approved Undo behavior for branch association removal.
- Globally delete a GroceryItem and all its associations and shopping-list entries as one all-or-nothing operation.
- Clearly explain the full deletion scope in the global deletion confirmation.
- Do not allow partial deletion that leaves inconsistent records.

### Dependencies

- Milestone 1 database and domain foundation.
- Milestone 2 application shell and store/branch management.
- Approved category, location, association, and deletion rules.

### Completion criteria

- Users can create, search, edit, and globally delete catalog items.
- Catalog name uniqueness and quantity validation are enforced.
- Predefined categories are available and can be assigned to items.
- Users can associate global catalog items with individual branches.
- Branch item lists display and filter the correct associations.
- Aisle numbers and department locations follow the approved rules.
- Aisle defaults are remembered independently per branch.
- Regular-item designations are branch-specific.
- Global and branch-specific item information are edited in the correct context.
- Removing a branch association does not affect the global catalog item or other branches.
- Undo restores the association and any affected active-list entry to their prior state.
- Global deletion removes all affected records atomically and requires explicit confirmation.
- Automated tests cover catalog operations, association rules, location validation, and deletion behavior.
- Linting and production build pass.

### Out of scope

- Shopping-list creation and completion workflows.
- Automatic route optimization.
- Custom category creation.
- Custom shopping department creation.
- Branch copying.
- Catalog import/export.

---

## 7. Milestone 4 — Shopping Workflow and Current-Trip Route Capture

### Goal

Implement the complete shopping experience, from adding items to the active list through checking them off, capturing the current trip's route, and completing or regenerating the list.

This is the milestone that delivers the core user-facing purpose of the application.

### Scope

**Reconciled implementation sequence**

Implement the shopping purchase and route lifecycle in this order:

1. **Purchase transition and route capture:** Extend the purchase, unpurchase, and repurchase metadata operations established in Milestone 1 with current-trip route capture. A purchase in an Aisle or Department creates a route visit only when that logical location has not previously been visited by the list. Unassigned purchases remain allowed; their optional destination-assignment flow is handled separately in the next step.
2. **Unassigned purchase resolution:** If the optional purchase-time prompt is dismissed or skipped, complete the purchase atomically with normal purchase metadata and the incremented `nextPurchaseSequence`, leave the entry Unassigned, and create no route snapshot. If a destination is selected, revalidate the relevant records and state within the purchase read/write transaction, apply the association and optional regular designation changes, allocate the purchase sequence, update purchase metadata, and create a route snapshot only if the selected Aisle or Department is not already visited. Commit both destination and dismissed-prompt purchase paths atomically; keep this behavior separate from unpurchase. Purchase and route history are independent: an entry purchase is recorded even when no route visit is recorded.
3. **Removal and Clear/Undo:** Preserve route history during individual entry removal and snapshot/restore exact entries, sequence counters, and route history for Clear Undo.
4. **Default-items regeneration:** Perform merge-and-regenerate atomically, reset route history only after that operation succeeds, and preserve `nextPurchaseSequence` without decrementing or resetting it.

**Shopping screen**

- Display the selected store and branch in the Shopping header.
- Allow the header to open the branch selector.
- Display the approved no-branch-selected state.
- Display the empty-list state when the active list has no entries.
- Group shopping-list entries by their branch-specific shopping locations.
- Display each populated area's item count.
- Expand populated areas by default.
- Allow temporary expand/collapse interaction.
- Display the shopping progress summary only when the list contains at least one item.
- Display the purchased count and total item count in the approved format.
- Display the thin progress bar beneath the header and above the shopping areas.
- Provide the persistent Add item action.

**Adding items**

- Search the global catalog from the Shopping screen.
- Display all global catalog items, including items not yet associated with the active branch.
- Support immediate, case-insensitive partial-name search.
- Display search results alphabetically.
- Display category and Already on list status where applicable.
- Select an existing item to add it to the active list.
- Automatically create a missing branch association as Unassigned and not regular.
- Prevent duplicate active-list entries for the same branch-associated grocery item.
- Display the approved duplicate dialog without modifying the existing entry.
- Offer Edit existing item when practical.
- Create a new grocery item from the Add item workflow.
- Support optional category, default quantity, and default unit.
- Validate duplicate global names on submission.
- Create the global item, branch association, and shopping-list entry as one user action.
- Preserve the search text when cancelling new-item creation.
- Clear the search field after a successful addition.
- Provide the approved non-blocking success feedback.

**Shopping-list entries**

- Display item name, optional current quantity/unit, purchased indicator, and contextual menu.
- Allow the whole row to check or uncheck an item, excluding the contextual menu.
- Keep purchased entries visible.
- Display purchased items with subdued styling and no strikethrough.
- Allow quantity and unit to be edited independently.
- Do not expose item name, location, regular designation, or catalog defaults in the shopping-list entry editor.
- Preserve purchased status and purchase sequence when quantity or unit is edited.
- Support immediate removal from the shopping list.
- Provide Undo for removal and restore the exact previous entry state.
- Ensure the progress summary updates with visible removal and Undo.

**Current-trip route capture and ordering**

- Initially order unpurchased items by predefined shopping-area order.
- Preserve original add order among unpurchased items within an area.
- Move purchased items above unpurchased items within their area.
- Order purchased items by purchase sequence.
- Move an area above unvisited areas when its first item is purchased.
- Order visited areas by the purchase sequence of the first purchased item in each area.
- Preserve the relative order of unvisited areas.
- Keep Unassigned at the bottom regardless of purchase state.
- Preserve route ordering when returning to an already visited area.
- Preserve purchase sequence when an item's location changes.
- Immediately reposition entries when their branch-specific location changes.
- Prompt for a location when an Unassigned item is purchased.
- Offer the optional Make this a regular item checkbox in that prompt.
- Preserve Unassigned status if the prompt is dismissed.
- Remember an assigned location for future shopping trips.

**Item contextual actions**

- Provide Item settings, Item information, and Remove from shopping list.
- Return to Shopping after saving or cancelling item settings or information.
- Reflect global and branch-specific changes immediately.
- Preserve the shopping-list entry's independent quantity/unit and purchase state.
- Reposition an entry only when its location changes.

**Shopping-list completion and regeneration**

- Detect when the final unchecked entry is checked.
- Display the completion prompt with:
  - Default items
  - Clear list
  - Cancel / Exit
- Preserve the completed list unchanged when the user cancels.
- Clear all entries when Clear list is selected, with Undo.
- Generate a new list from regular items when Default items is selected.
- Provide Default items as an explicit Shopping-screen action for empty, partially completed, and fully completed lists.
- Require confirmation before Default items regeneration only when purchased entries will be discarded.
- Do not require confirmation for an empty or unchecked-only list.
- Implement merge-and-regenerate behavior:
  - Retain existing unchecked entries and their current quantity/unit.
  - Discard purchased entries.
  - Add regular items not already represented by retained entries.
  - Use global default quantity/unit when available.
  - Leave unspecified values blank.
  - Ensure all resulting entries are unchecked.
  - Preserve the existing entry for a regular item already represented by an unchecked entry.
- Preserve route history as actual branch/list visit progress, retaining visit order during the trip.
- Reset route history after successful Default items regeneration.
- Successful Default items regeneration clears route history without resetting or decrementing `nextPurchaseSequence`; subsequent purchases continue from the existing counter.
- Restore exact route history when Clear list is undone.
- Avoid repeatedly showing the completion prompt simply because a completed list is revisited.
- Allow a newly added unchecked item to make a completed list active again.

**Undo and destructive-operation safety**

- Implement the approved deferred-deletion behavior for shopping-list removal and Clear list.
- Keep removed records available during the Undo window.
- Cancel pending deletion when Undo is selected.
- Complete deletion when the Undo window expires.
- Ensure removal of an association and its active-list entry is handled consistently.
- Ensure destructive multi-record operations cannot leave partial or orphaned data.

### Dependencies

- Milestone 1 persistence and domain foundation.
- Milestone 2 application shell and branch selection.
- Milestone 3 catalog and branch-specific item management.
- Approved shopping interaction, ordering, completion, and Undo requirements.

### Completion criteria

- A user can complete the normal shopping workflow without leaving the Shopping destination for routine item operations.
- Users can search and add existing catalog items.
- Users can create and add new catalog items.
- Duplicate entries are prevented without changing the existing entry.
- Quantity and unit can be independently edited and cleared.
- Checking and unchecking entries follows the approved purchase sequence rules.
- Purchased and unpurchased entries are displayed and ordered correctly.
- Current-trip route capture updates area ordering as purchases occur.
- Location assignment and the optional regular-item designation work as specified.
- Item settings and information changes are reflected immediately without losing shopping-list state.
- Removal and Clear list support the approved Undo behavior.
- Completion choices behave correctly.
- Default items remains available on empty, partially completed, and fully completed lists.
- Default items confirmation occurs only when purchased entries are discarded.
- Persistent route history retains the trip's visit order, resets after successful regeneration, and restores exactly through Clear Undo.
- Existing shopping lists migrate with `routeVisits: []` without reconstructing history from current purchase state or changing shopping-list identities or existing table indexes.
- Route snapshot validation accepts only valid Aisle or Department identities and rejects `Unassigned` snapshots.
- Logical location identities are unique within a shopping list.
- `firstPurchaseSequence` is positive, unique within the list, and less than `nextPurchaseSequence`; route visits are ordered by ascending `firstPurchaseSequence`.
- Unpurchase, repurchase, and individual removal preserve existing route history.
- Clear resets route history and Clear Undo restores the exact previous route history and sequence counters.
- Successful Default items regeneration resets route history while preserving and continuing `nextPurchaseSequence`; cancellation or failure preserves route history.
- Default items generation implements merge-and-regenerate rather than full replacement.
- Progress counts and the progress bar reflect the current visible list state.
- Shopping area expansion/collapse behavior matches the approved temporary-state rules.
- Automated tests cover shopping operations, duplicate prevention, ordering, route capture, regeneration, completion, and Undo.
- End-to-end tests cover the most important user journeys where practical.
- Linting and production build pass.

### Out of scope

- Learned route optimization across shopping trips.
- Automatic route suggestions based on historical behavior.
- Actual purchased-quantity tracking.
- Price tracking or budget management.
- Multiple simultaneous shopping lists per branch.
- Shopping history or archived trips.
- Multi-device synchronization.

---

## 8. Milestone 5 — PWA, Offline Readiness, and MVP Release Hardening

### Goal

Prepare the completed application for reliable everyday use as a local-first Progressive Web App.

This milestone completes the PWA capabilities required for MVP, validates supported browsers and devices, and establishes release readiness.

Normal application data operations should already work offline by the end of earlier milestones. This milestone adds reliable offline app launch, installation, service-worker lifecycle management, and final operational hardening.

### Scope

**PWA and app-shell caching**

- Implement the service worker and app-shell caching strategy.
- Cache the application shell after the first successful online load.
- Cache every navigable screen and required application asset before reporting offline readiness.
- Show clear setup/loading status while required assets are cached.
- If complete caching fails, explain that offline readiness is not established, offer retry, and allow online use where possible.
- Support closing and reopening the application while offline after successful initial caching.
- Support normal navigation and application startup offline.
- Avoid caching strategies that can silently serve incompatible application assets or corrupt application state.

**Service-worker updates**

- Check for application updates when online.
- Download and prepare updates in the background.
- Notify the user when an update is ready.
- Allow the user to apply the update at a convenient time.
- Perform a controlled reload.
- Do not forcibly interrupt an active shopping session.
- Preserve IndexedDB data across application updates.

**Installation and supported browsers**

- Verify PWA installation where supported:
  - Android browser installation.
  - iOS Safari Add to Home Screen.
  - Chrome and Edge desktop installation.
- Ensure the application remains fully functional when used in a regular browser without installation.
- Validate the supported browser targets:
  - Chrome on Android.
  - Safari on iPhone and iPad.
  - Chrome and Edge on desktop.

**Local storage reliability**

- Request persistent browser storage where supported.
- Handle unavailable, full, or failed storage gracefully.
- Preserve existing user data when operations fail.
- Validate database migration behavior against representative existing data.
- Ensure migration failures do not silently reset or overwrite the database.

**Concurrent application instances**

- Implement the approved best-effort single-active-instance behavior.
- Use Web Locks where supported.
- Detect an already active instance and display the approved message in another instance.
- Provide a safe fallback for browsers without Web Locks.
- Do not implement multi-tab synchronization or conflict resolution as part of MVP.

**Privacy and network behavior**

- Verify that normal application data remains local to the browser/device.
- Confirm there are no accounts, login requirements, analytics, tracking, advertisements, cloud sync, or third-party data collection/transmission.
- Ensure network access is limited to application delivery, updates, and other explicitly approved technical needs.

**Accessibility and release hardening**

- Complete an accessibility review against WCAG 2.2 Level AA.
- Verify keyboard operation, focus management, screen-reader labels, contrast, touch targets, and accessible status/error communication.
- Review empty states, dialogs, form validation, and destructive confirmations.
- Test critical workflows on supported mobile and desktop browsers.
- Review storage failure, database failure, and network interruption behavior.
- Verify the production static export and Cloudflare Pages deployment.
- Complete a final regression pass across all MVP capabilities.

### Dependencies

- Milestones 1–4 complete.
- Approved static deployment and PWA architecture.
- Verified service-worker strategy.
- Completed primary shopping and management workflows.

### Completion criteria

- The application can be installed where supported.
- The application works in a normal browser without installation.
- After a successful initial online load, the app shell can launch offline.
- After a successful initial online load, every navigable screen is cached before offline readiness is reported.
- Cache-failure handling shows setup/loading status, explains the failure, offers retry, and permits online use where possible.
- All normal shopping, catalog, store, and branch operations work offline.
- Service-worker updates are prepared in the background and applied with user control.
- Application updates do not erase or corrupt IndexedDB data.
- Persistent storage is requested where supported.
- Database migrations preserve existing user data.
- The single-active-instance behavior works where supported and fails safely where it is not.
- Storage and operational failures produce understandable feedback without falsely reporting success.
- WCAG 2.2 Level AA review is completed and identified issues are addressed or explicitly documented.
- Critical user journeys pass on the supported browser/device targets.
- Static production build and Cloudflare Pages deployment succeed.
- No prohibited backend, tracking, analytics, advertising, or third-party data collection has been introduced.
- All MVP requirements have been verified or have an explicitly documented, approved exception.

---

## 9. Post-MVP enhancements

The following ideas are intentionally outside the MVP milestones. They should not be implemented unless separately prioritized and approved.

### Data portability

- Manual data export and backup.
- Manual data import and restore.
- Validation and confirmation before replacing existing local data.
- Support for transferring data between browsers or devices through user-managed backup files.

### Store and branch enhancements

- Copying branch configuration from another branch.
- Templates for store and branch setup.
- Additional branch-management convenience features.

### Shopping organization

- User-defined categories.
- User-defined shopping departments or locations.
- Custom shopping-area ordering.
- Advanced route optimization.
- Learning preferred routes from historical shopping trips.
- Route suggestions based on previous trips.

### Shopping history and tracking

- Multiple shopping lists per branch.
- Shopping-trip history and archives.
- Actual purchased-quantity tracking.
- Price tracking, price comparisons, and budget features.

### Interaction enhancements

- Research and usability testing for optional left-handed interaction layouts.
- Additional accessibility and convenience improvements beyond MVP requirements.

### Synchronization and shared use

- Multi-tab synchronization and conflict resolution.
- Cross-device synchronization.
- Shared lists and multi-user support.

These capabilities would require revisiting the local-only product principle and, where appropriate, approving a new product direction before implementation.

---

## 10. Cross-milestone engineering requirements

The following requirements apply throughout implementation and are not deferred to Milestone 5.

### Data integrity

- Use database transactions for related changes that must succeed or fail together.
- Do not leave orphaned records.
- Do not silently discard existing data when an operation fails.
- Destructive operations must follow the confirmation and Undo rules defined in the product requirements.
- Database migrations must preserve existing data.

### Testing

- Test domain logic independently of UI components.
- Test database behavior with an IndexedDB-compatible test environment.
- Cover validation, relationships, ordering, deletion, and other important business rules.
- Add integration or end-to-end tests where they provide meaningful confidence in user workflows.
- Do not defer all testing until the end of a milestone.

### Accessibility

- Target WCAG 2.2 Level AA throughout development.
- Do not rely on color alone to communicate state.
- Support keyboard navigation and visible focus.
- Provide accessible labels and status communication.
- Maintain usable mobile touch targets.

### User experience

- Follow the approved User Experience Specification.
- Keep the interface mobile-first.
- Use consistent interaction patterns for forms, dialogs, contextual menus, and Undo feedback.
- Avoid adding features or settings that have not been approved.

### Privacy and local-first operation

- Keep user data local to the browser/device.
- Do not introduce accounts, cloud sync, analytics, tracking, advertisements, or third-party data collection/transmission.
- Ensure normal application data operations do not depend on an internet connection.

---

## 11. Implementation planning and milestone control

This roadmap defines milestone outcomes and boundaries. It is not a substitute for detailed implementation planning or operational work tracking.

Before starting a milestone:

1. Verify the current repository state, including dependencies, scripts, tests, and existing implementation.
2. Review the relevant product requirements, UX specification, architecture, data model, and technical decisions.
3. Confirm the milestone's approved scope, dependencies, and completion criteria.
4. Identify independently manageable implementation work that requires durable ownership, authorization, coordination, or verification.
5. Create or update GitHub Issues for work that requires formal tracking. Define each Issue's objective, bounded scope, acceptance criteria, dependencies, accountable owner, and required verification.
6. Define appropriate automated tests and identify migration, data-integrity, accessibility, and security implications before implementation.

GitHub Issues are the authoritative operational records for individually tracked work. The GitHub Project organizes and displays that work, including its status, type, priority, size, and relationships.

Implementation authorization must be explicitly recorded in the relevant Issue before implementation begins. Issue Status does not independently authorize implementation; it is managed by GitHub automation and is read-only to AI-SDT. Parent Issue authorization does not authorize independently managed child Issues.

Not every implementation step requires a separate Issue. Work that does not need durable ownership, scheduling, acceptance criteria, findings, or cross-session coordination may be handled through the approved adaptive workflow. Do not create Issues for every routine task or handoff.

Managed implementation work must follow the approved workflow for planning, authorization, implementation, independent quality gates, findings, correction cycles, and completion. The Engineering Manager coordinates Issue records and verifies automation-managed Issue Status and GitHub Issue state without changing either. Specialists provide progress reports, findings, and verification evidence through their handoffs.

Milestone documents remain authoritative for milestone scope and completion criteria. GitHub Issues do not redefine milestone scope, and the GitHub Project is not a replacement for this roadmap.

A milestone is complete only when its completion criteria are satisfied, required quality gates and automated checks pass, and the resulting implementation has been accepted through the approved workflow.

A milestone may be divided into smaller implementation phases or pull requests when that improves reviewability and reduces risk. Such subdivision does not change the milestone's approved scope or completion criteria.

### Scope changes

If implementation reveals a missing requirement, architectural issue, or necessary dependency:

- Document the issue in the appropriate GitHub Issue or implementation handoff.
- Determine whether it affects product requirements, design, architecture, or implementation sequencing.
- Obtain the required product-owner approval before changing established product scope or behavior.
- Update the authoritative repository document before relying on changed requirements or decisions.
- Record material product and technical decisions in the appropriate decisions document.
- Update this roadmap if milestone scope, order, or dependencies change.

Do not silently expand a milestone to include unrelated enhancements.

---

## 12. Current implementation baseline

The repository's implementation state must be verified before beginning or continuing milestone work.

Historical descriptions of the repository are not authoritative evidence of its current state. Previous implementation reports, plans, and milestone documents must not be treated as proof that code, dependencies, tests, or configuration remain present.

Before preparing implementation work:

- Inspect the current Git branch and working-tree state.
- Review `package.json`, project configuration, source files, tests, and relevant documentation.
- Confirm which milestone capabilities are already implemented and verified.
- Identify incomplete, unverified, or outdated implementation.
- Retain existing work that is present and valid.
- Do not recreate or remove dependencies based solely on historical descriptions.
- Reconcile the proposed work with the actual repository state and current approved milestone scope.

The GitHub Issues and Project provide the current operational view of tracked implementation work. The repository, its tests, and its Git history provide the evidence of actual implementation and delivery.

Do not maintain a separate active-work table or duplicate individual Issue status and execution details in this roadmap.

No milestone should be considered started or completed solely because an earlier planning document described its intended work.

---

## 13. MVP completion

The Grocery List PWA MVP is complete when all five milestones have been completed, all approved MVP requirements have been implemented and verified, and the application meets the release criteria in Milestone 5.

The MVP should provide a reliable, installable, local-first grocery shopping application that supports:

- Store and branch management.
- A global grocery catalog.
- Branch-specific item locations and regular-item designations.
- Independent shopping lists for each branch.
- Adding, editing, checking, and removing shopping-list entries.
- Current-trip route capture and location-based ordering.
- Completion, clearing, and merge-and-regenerate workflows.
- Offline application launch and normal offline operation.
- Safe local persistence and controlled application updates.

Features listed in the post-MVP section are not required for MVP completion.
