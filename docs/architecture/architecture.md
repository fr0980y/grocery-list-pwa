# Grocery List PWA — Application Architecture

## 1. Purpose

This document defines the application architecture for the Grocery List PWA.

It describes the major technical layers, their responsibilities, how they interact, the organization of the codebase, and the architectural requirements that guide implementation.

The architecture must support the approved product behavior documented in:

- `docs/product/decisions.md`
- `docs/product/requirements.md`
- `docs/architecture/data-model.md`
- `docs/design/user-experience.md`

It also establishes the foundation for implementation planning, automated testing, deployment, offline operation, and future maintenance.

This document describes the intended architecture rather than every implementation detail. Specific technical choices and implementation constraints are recorded in `docs/architecture/technical-decisions.md`.

## 2. Architectural Goals

The architecture must support the following goals:

1. **Local-first operation:** Application data remains local to the user's browser and device.
2. **Offline functionality:** Core application workflows operate without an internet connection after the initial successful load and caching.
3. **Data integrity:** Multi-record operations, deletions, migrations, and Undo behavior must not leave inconsistent data.
4. **Separation of concerns:** Presentation, application workflows, domain rules, and persistence must have clearly defined responsibilities.
5. **Maintainability:** Features should be organized so that related functionality can evolve without unnecessary coupling.
6. **Testability:** Business rules and application operations must be testable independently of the user interface.
7. **Accessibility:** The architecture targets WCAG 2.2 AA throughout the application.
8. **Static deployment:** The application must be compatible with static export and deployment to Cloudflare Pages.
9. **Progressive enhancement:** Browser capabilities must be detected and handled gracefully rather than assumed.
10. **Controlled evolution:** Database migrations and application updates must preserve existing user data.

## 3. Technology Stack

The application uses the following technology direction.

| Area | Technology | Responsibility |
|---|---|---|
| Framework | Next.js App Router | Application structure, routing, and static build. |
| UI library | React | Component-based user interface. |
| Language | TypeScript | Application and domain type safety. |
| Styling | Tailwind CSS | Responsive styling and design implementation. |
| Local database | IndexedDB | Persistent application data in the browser. |
| Database abstraction | Dexie.js | IndexedDB schema, queries, transactions, and migrations. |
| Hosting | Cloudflare Pages | Static application deployment. |
| Unit and integration testing | Vitest | Automated testing of domain logic and application behavior. |
| IndexedDB testing | fake-indexeddb | Simulated IndexedDB environment for database tests. |
| Component testing | React Testing Library | User-oriented component and interaction testing where needed. |

The application must not require a backend service, application server, account system, or remote database.

### 3.1 Technology Constraints

- Use the approved stack unless a concrete requirement justifies reconsideration.
- Avoid introducing additional libraries when native browser capabilities or existing dependencies are sufficient.
- Do not add dependencies solely to make implementation more convenient when they introduce unnecessary complexity.
- Keep the application compatible with static export.
- Keep browser-only functionality out of server-rendered execution paths.
- Treat browser API availability as variable and handle unsupported capabilities gracefully.

### 3.2 Deferred Technology Choices

The following choices are not established as mandatory dependencies:

- Dexie React Hooks.
- Zod or another general-purpose schema-validation library.
- A particular service-worker framework.
- Playwright for the initial automated test suite.
- A global state-management library.
- A dependency-injection framework.

These may be introduced if implementation demonstrates a clear need. They should not be added preemptively.

## 4. High-Level Architecture

The application uses a feature-oriented structure with separation between presentation, application workflows, domain logic, and persistence.

The principal architectural layers are:

1. Presentation
2. Application
3. Domain
4. Data access
5. Persistence and browser integration

Each layer has a defined responsibility.

### 4.1 Presentation Layer

The presentation layer is responsible for:

- Rendering screens and components.
- Displaying application data.
- Capturing user input.
- Managing temporary interface state.
- Displaying validation and operation feedback.
- Providing accessible interactions.
- Invoking application operations.

The presentation layer must not directly implement complex business rules or manipulate IndexedDB records.

React components should use application-facing functions or hooks that delegate to the application layer.

### 4.2 Application Layer

The application layer coordinates user-facing workflows and business operations.

Responsibilities include:

- Adding grocery items.
- Creating and managing stores and branches.
- Associating global grocery items with branches.
- Adding and editing shopping-list entries.
- Checking and unchecking items.
- Generating a list from regular items.
- Removing entries and associations.
- Managing Undo operations.
- Deleting global items, branches, and stores.
- Coordinating operations that involve multiple domain entities.
- Returning results that the presentation layer can use.

Application operations enforce workflow rules and coordinate domain logic with data access.

An application operation should represent a meaningful user action or use case rather than simply exposing an arbitrary database update.

### 4.3 Domain Layer

The domain layer contains the application's business rules and calculations.

Responsibilities include:

- Validating domain values.
- Enforcing business invariants.
- Applying shopping-list generation rules.
- Calculating shopping progress.
- Determining purchased and unpurchased ordering.
- Deriving shopping-area order from purchase history and branch locations.
- Determining whether an item is already associated with a branch or present on a list.
- Applying name normalization rules for uniqueness comparisons.
- Representing domain concepts and operation results.

Domain logic should be independent of React, Dexie, IndexedDB, and browser-specific APIs wherever practical.

Pure domain functions are preferred when a calculation or rule does not require persistent data.

### 4.4 Data Access Layer

The data access layer provides controlled access to application records.

Responsibilities include:

- Retrieving records.
- Creating and updating records.
- Deleting records.
- Querying relationships.
- Providing transaction-aware data operations.
- Encapsulating Dexie queries and schema-specific details.

The application layer should not need to construct arbitrary IndexedDB queries throughout the user interface.

Data access functions should expose operations and queries that reflect the application's domain rather than leaking database implementation details.

### 4.5 Persistence and Browser Integration Layer

This layer manages browser-specific infrastructure.

Responsibilities include:

- Initializing the Dexie database.
- Defining database versions and migrations.
- Accessing IndexedDB.
- Managing persistent browser storage requests.
- Coordinating service-worker registration and updates.
- Managing offline application-shell behavior.
- Handling browser locks where supported.
- Detecting browser capabilities.
- Providing safe fallbacks for unsupported features.

Browser-specific behavior must be isolated so that domain logic and most application workflows can be tested without a real browser.

## 5. Architectural Dependency Rules

Dependencies should flow toward the domain and application abstractions rather than allowing lower-level implementation details to spread throughout the application.

Source-code dependencies and runtime calls are distinct. The intended source dependency direction is:

```text
Presentation --> Application-facing abstractions
Application --> Domain rules
Application --> Data Access abstractions
Data Access implementation --> Persistence / Browser Integration
```

Domain logic must not depend on React, Dexie, or browser APIs.
This diagram represents source-code dependency direction, not a prohibition on runtime calls in the reverse presentation direction.

The following rules apply:

- Presentation components must not directly manipulate Dexie tables.
- Domain logic must not import React or browser APIs.
- Domain functions should not depend on Dexie record structures when a domain-oriented input is sufficient.
- Application operations coordinate domain rules and data access.
- Data access owns database-specific query and transaction details.
- Browser APIs should be accessed through appropriately isolated infrastructure modules.
- Shared utilities should remain small and focused rather than becoming a miscellaneous location for business logic.

A feature may contain code from several architectural layers, but the responsibilities must remain distinct.

## 6. Codebase Organization

The codebase should use feature-oriented organization.

Related functionality should be grouped by application feature rather than placing all components, hooks, services, and utilities into large global directories.

The following structure is the intended organizational direction:

```text
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── shopping/
│   ├── stores/
│   ├── catalog/
│   └── settings/
│
├── features/
│   ├── shopping/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── domain/
│   │   └── types/
│   │
│   ├── stores/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── domain/
│   │   └── types/
│   │
│   ├── catalog/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── domain/
│   │   └── types/
│   │
│   └── settings/
│       ├── components/
│       ├── hooks/
│       ├── services/
│       └── types/
│
├── components/
│   ├── layout/
│   ├── navigation/
│   └── ui/
│
├── db/
│   ├── database.ts
│   ├── schema/
│   ├── repositories/
│   └── migrations/
│
├── domain/
│   ├── shared/
│   └── types/
│
├── lib/
│   ├── browser/
│   ├── validation/
│   └── utilities/
│
└── types/
```

This is a logical organization, not a requirement to create every directory immediately.

Directories should be introduced when implementation needs them.

### 6.1 Application Routes

The App Router owns the application's route structure.

The primary destinations are:

- Shopping.
- Stores.
- Grocery Catalog.
- Settings.

Nested routes may represent branch management, item editing, and other contextual screens.

Route structure should reflect user-facing navigation and should not become a substitute for feature organization.

### 6.2 Feature Ownership

Each feature owns its presentation components, feature-specific hooks, application-facing services, domain logic, and types where appropriate.

For example:

- Shopping owns shopping-list interactions and trip-order calculations.
- Stores owns store, branch, and branch-association workflows.
- Catalog owns global grocery item management.
- Settings owns application preference workflows.

Cross-feature operations should use clearly defined application services or shared domain functions rather than importing internal implementation details from unrelated features.

### 6.3 Shared Components

The shared components area contains genuinely reusable interface elements.

Examples include:

- Application shell.
- Primary navigation.
- Dialogs.
- Contextual menus.
- Form controls.
- Buttons.
- Loading and error presentation.

A component should not be moved into the shared directory merely because it is used in more than one file.

Shared components should have a stable, reusable responsibility.

## 7. Data Architecture

### 7.1 Local Database

IndexedDB is the persistent data store.

Dexie.js provides the application-facing database abstraction.

The database contains the entities defined in `docs/architecture/data-model.md`:

- Store.
- StoreBranch.
- GroceryItem.
- StoreItemAssociation.
- ShoppingList.
- ShoppingListEntry.
- AppSettings.

The logical data model is authoritative for entity responsibilities and relationships.

The physical Dexie schema must preserve those relationships and enforce the required uniqueness and integrity constraints as reliably as possible.

### 7.2 Database Initialization

Database initialization must be centralized.

The application must not independently create database instances in individual screens or feature components.

The database module is responsible for:

- Defining the database instance.
- Registering the schema.
- Applying versioned migrations.
- Providing controlled access to the database.
- Preventing inappropriate access before initialization.

Database initialization must occur in a browser-safe manner.

The application must not attempt to access IndexedDB during server-side rendering or static generation.

### 7.3 Repository Responsibilities

Repositories encapsulate database access for the entities or domain areas they serve.

They should provide focused operations such as:

- Retrieve a store and its branches.
- Retrieve a branch's associated items.
- Retrieve the active shopping list and entries.
- Retrieve global catalog search results.
- Retrieve application settings.
- Persist entity changes.
- Perform transaction-aware deletion and update operations.

Repositories should not become a second application layer containing arbitrary workflow rules.

A repository may provide transaction-aware primitives, but the application operation remains responsible for coordinating the complete user workflow.

### 7.4 Data Relationships

The database must preserve the logical relationships defined in the Data Model.

In particular:

- A branch belongs to one store.
- A global grocery item may be associated with multiple branches.
- An association belongs to one branch and one global grocery item.
- Each branch has exactly one active shopping list.
- A shopping-list entry belongs to one list and references one global grocery item.
- The branch of an entry is derived through its shopping list.
- Application settings may reference the last-used branch.
- Every active shopping-list entry must reference an existing global grocery item and exactly one association matching the entry's owning branch and grocery item.
- Persistent route-history state belongs to the individual branch and shopping list and must not be reconstructed solely from current purchase state.

The database must prevent duplicate branch associations and duplicate shopping-list entries for the same grocery item.

### 7.5 Global and Branch-Specific Information

Global grocery item information belongs to `GroceryItem`.

Branch-specific location and regular-item designation belong to `StoreItemAssociation`.

Shopping-list quantity, unit, and purchased state belong to `ShoppingListEntry`.

These responsibilities must remain separate.

The application may combine information from multiple records for presentation, but it must not duplicate fields merely to simplify a screen.

## 8. Domain and Application Operations

Application operations coordinate the user's actions with domain rules and persistence.

They should be designed around meaningful use cases.

Examples include:

### Store and Branch Operations

- Create store.
- Create branch with its empty shopping list and last-used branch update as one atomic operation.
- Rename store.
- Delete store.
- Create branch.
- Rename branch.
- Delete branch.
- Select active shopping branch.
- Retrieve branch management information.

### Grocery Catalog Operations

- Create grocery item.
- Update global grocery item information.
- Delete global grocery item.
- Search global grocery items.
- Retrieve catalog entries.

### Branch Association Operations

- Associate an existing grocery item with a branch.
- Update branch-specific item settings.
- Remove an item from a branch.
- Retrieve branch-associated items.
- Filter and search branch-associated items.

### Shopping Operations

- Add an existing item to the active list.
- Create and add a new item.
- Edit shopping-list quantity and unit.
- Mark an item purchased.
- Mark an item unpurchased.
- Record and preserve persistent branch/list route visits without rewriting them for item rechecks or location moves.
- Assign a destination visit when an Unassigned purchase is assigned through the approved prompt.
- Remove an item from the shopping list.
- Clear the active list.
- Generate a list from regular items.
- Reset route history after successful list regeneration.
- Restore exact prior route history when a Clear list operation is undone.
- Calculate shopping progress.
- Derive shopping-area and item ordering.

### Settings Operations

- Retrieve application settings.
- Update the theme preference.
- Retrieve and update the persisted Undo-duration preference.
- Validate Undo duration within the inclusive `10`–`100` second range.
- Capture the configured duration when an undoable operation begins; preserve that operation's captured deadline if the setting changes.
- Update the last-used branch reference.

### 8.1 Operation Boundaries

Operations involving multiple records must be treated as one logical unit.

For example, Create and Add from Shopping includes:

1. Creating a global grocery item.
2. Creating its association with the active branch.
3. Creating its shopping-list entry.

If any step fails, the operation must not leave a partially created item.

Similarly:

- Removing an item from a branch must also remove its corresponding active-list entry when present.
- Deleting a global grocery item must remove all related associations and shopping-list entries.
- Deleting a branch must remove its associations and shopping-list data.
- Deleting a store must remove all branch-specific data belonging to its branches.

These operations require appropriate database transaction boundaries.

## 9. Transaction and Data Integrity Strategy

Dexie transactions are the primary mechanism for maintaining consistency across related IndexedDB records.

Transactions must be used whenever a user operation modifies multiple records that must succeed or fail together.

### 9.1 Atomic Operations

The following operations require atomic behavior:

| Operation | Records involved |
|---|---|
| Create and Add from Shopping | GroceryItem, StoreItemAssociation, ShoppingListEntry, and `ShoppingList.nextAddSequence` |
| Create branch | StoreBranch, ShoppingList, and relevant AppSettings last-used branch update |
| Add existing item to a branch and shopping list | StoreItemAssociation, ShoppingListEntry, and `ShoppingList.nextAddSequence` |
| Remove shopping-list entry | Entry snapshot/removal and pending-Undo state/deadline |
| Remove from this store | StoreItemAssociation, optional ShoppingListEntry snapshot/removal, and pending-Undo state/deadline |
| Restore shopping-list or branch-association Undo | Affected snapshots, pending-Undo state, and exact route-history state where relevant |
| Delete global grocery item | GroceryItem, all related associations and entries |
| Delete branch | StoreBranch, associations, ShoppingList, entries, relevant settings |
| Delete store | Store, branches, associations, lists, entries, relevant settings |
| Generate default items | Existing entries, newly generated entries, `ShoppingList.nextAddSequence`, and branch/list route-history reset |
| Clear shopping list | All active entries, route-history snapshot/restoration state, and Undo lifecycle state |
| Finalize an Undoable removal | All records belonging to the pending deletion operation |
| Assign Unassigned purchase destination | StoreItemAssociation location and regular designation, `StoreBranch.lastUsedAisleNumber` when an aisle is assigned, persistent route-history update, and entry purchase metadata |
| Purchase item | `ShoppingList.nextPurchaseSequence`, ShoppingListEntry purchase metadata, and persisted route-history state if this is the area's first visit |
| Unpurchase item | ShoppingListEntry purchase metadata only; route-history state remains unchanged |

The exact transaction scopes and implementation should be established alongside the corresponding application operations.

### 9.2 Transaction Failure

If a transaction fails:

- No partial state should be reported as successful.
- Existing data must remain consistent.
- The application must display a user-friendly error.
- The user should be able to retry when appropriate.
- Technical database details should be logged or handled internally, not exposed directly in the interface.

The application must not continue as though an operation succeeded when persistence failed.

### 9.3 Validation

Validation occurs at appropriate boundaries:

- User input is validated before an operation is submitted.
- Domain rules validate values independently of presentation components.
- Data access operations must not assume that every caller has supplied valid data.
- Multi-record operations validate their required relationships before committing changes.

Validation logic should be centralized where practical so that the same rule is not implemented differently in multiple screens.

Zod is not a required dependency. The implementation may use TypeScript types and focused validation functions unless a concrete need justifies a schema-validation library.

## 10. Undo and Deferred Deletion Architecture

Undoable operations must be reliable rather than merely hiding an item temporarily in React state.

The application must support:

- Removing an entry from a shopping list.
- Removing a branch association and its corresponding entry.
- Clearing an active shopping list.

### 10.1 Logical Requirements

When an undoable operation occurs:

1. The affected records immediately disappear from normal application views.
2. The application displays a temporary Undo opportunity.
3. The affected records remain recoverable during the Undo period.
4. Undo restores the exact prior state.
5. Expiration permanently finalizes the deletion.
6. The opportunity belongs to one global most-recent slot across the application.

Related records removed by one operation must share one logical Undo action.
The deadline duration is captured from `AppSettings.undoDurationSeconds` when the operation begins.
Subsequent setting changes must not alter a running opportunity.
Elapsed time includes time spent in the background.

Only one undoable action may occupy the global slot. A new undoable action replaces the prior opportunity after the prior action is finalized.
Branch switching and unrelated operations do not replace or invalidate the slot.
An operation that conflicts with pending recovery work must finalize that work before proceeding.

### 10.2 Persistence Requirements

Undo state must not exist only in component state or another temporary in-memory structure.

The implementation must account for:

- Close or reload finalizing pending work.
- Unexpected termination finalizing pending work on startup.
- Interrupted application sessions.
- Expired Undo operations discovered during startup.
- No cross-session Undo opportunity.

A pending deletion must have enough information to identify and restore or finalize every affected record.
For Clear list, pending recovery must include sufficient state to restore the exact list entries and exact route history.
If finalization fails, the pending operation and all affected recoverable data remain available, conflicting mutations are blocked, the user receives understandable failure and retry status, and no partial finalization is reported as successful.
Restoration or finalization of the pending operation and every related record must use the same atomic transaction boundary.

### 10.3 Implementation Decision

The physical representation of pending deletions remains an implementation decision.

Possible approaches include:

- A dedicated pending-deletion record or table.
- A deletion marker and associated metadata on affected records.
- Another transaction-safe representation that provides equivalent behavior.

The chosen design must preserve atomicity, restore exact prior state, and support expiration after interruptions.

The 10-second default and inclusive 10–100 second range are approved product decisions.
The architecture must persist the configured duration in `AppSettings` and capture an operation-specific duration/deadline when the opportunity begins.
The countdown must not require guaranteed browser unload callbacks.

Permanent global item, branch, and store deletions bypass this lifecycle and require confirmation.

## 11. State Management

The application distinguishes persistent domain data from temporary interface state.

### 11.1 Persistent State

Persistent state belongs in IndexedDB and includes:

- Stores.
- Branches.
- Global grocery items.
- Branch associations.
- Shopping lists.
- Shopping-list entries.
- Theme preference.
- Undo-duration preference.
- Last-used branch reference.
- Any durable metadata required for pending Undo operations.

React component state must not become the authoritative source for this information.

### 11.2 Temporary UI State

Temporary state belongs in React or feature-level UI state.

Examples include:

- Open menus.
- Open dialogs.
- Current form input.
- Search queries.
- Selected branch-list filter.
- Expanded or collapsed shopping areas.
- Temporary loading and error indicators.
- Current screen interaction state.

Temporary state should not be persisted unless Product Decisions or UX explicitly requires it.

### 11.3 Derived State

Values that can be calculated reliably from persistent records should generally be derived rather than stored separately.

Examples include:

- Shopping progress.
- Total and purchased item counts.
- Purchased and unpurchased groupings.
- Shopping-area ordering.
- Item ordering within an area.
- Whether a grocery item is already on the active list.
- Branch item counts.
- Store branch counts.

Avoid storing redundant derived values that can become inconsistent with their source records.

### 11.4 Database Reactivity

The UI must update when relevant persistent data changes.

The application may use Dexie's observable/query integration or a small feature-level subscription abstraction.

Dexie React Hooks are not mandatory.

The chosen approach should:

- Keep database subscriptions out of low-level presentation details where practical.
- Avoid unnecessary full-screen refreshes.
- Update affected lists and counts after successful operations.
- Clean up subscriptions when components unmount.
- Avoid introducing a global state-management library without a demonstrated need.

## 12. Browser-Only Execution and Rendering

The application uses Next.js static export, but several important capabilities are browser-only.

These include:

- IndexedDB.
- Service-worker registration.
- Browser locks.
- Persistent storage requests.
- Browser theme preference detection.
- Certain PWA installation capabilities.

### 12.1 Browser-Safe Initialization

Browser-only modules must not access browser globals during server-side rendering or static generation.

Use an explicit browser initialization boundary.

Database access should occur only after the application is executing in the browser.

### 12.2 Hydration

The application must avoid rendering mismatches caused by browser-specific state.

Examples include:

- Theme preference.
- Last-used branch.
- IndexedDB-backed records.
- Browser capability detection.

The initial render must not assume that browser-only information is available.

Use a controlled initialization/loading state where necessary.

The interface should not display misleading empty states while local data is still loading.

### 12.3 Static Export Compatibility

Application routes and components must remain compatible with the static export configuration.

Do not introduce server-dependent features that require runtime rendering or server-side data access.

The application must not rely on Next.js server actions, API routes, or server-side persistence for core functionality.

## 13. Offline and PWA Architecture

Offline behavior and installability are MVP requirements.

### 13.1 Application Shell

The service worker is responsible for making the application shell available after the first successful online load.

The application shell should include the resources necessary to:

- Launch the application.
- Render the primary navigation.
- Load the core screens.
- Access locally stored data.
- Perform normal application operations offline.

The application must distinguish between an initial load that has not yet been cached and a subsequent offline launch.

Offline readiness must not be reported until the complete application shell and every navigable screen are cached successfully, including screens never visited.
The initial UI must show setup/loading state while required assets are cached.
If caching fails or remains incomplete, explain that offline readiness is not established, offer retry, and allow normal online use where possible.

### 13.2 Local Data Operations

Normal application operations use IndexedDB through Dexie.

They must not depend on network access.

This includes:

- Store and branch management.
- Grocery catalog operations.
- Branch associations.
- Shopping-list operations.
- Theme preference.
- Undo-duration preference.
- Undo operations.

No cloud service or remote API is part of the MVP data path.

### 13.3 Service Worker

The service worker manages application-shell caching and application updates.

The specific service-worker implementation technology remains subject to the technical decision record.

The architecture must support:

- Application-shell caching.
- Appropriate cache versioning.
- Safe update preparation.
- Background update availability checks when online.
- User notification when an update is ready.
- Controlled activation and reload after user acceptance.
- No forced interruption during active use.
- Database/application compatibility checks before activation.
- Clear reporting and no automatic reset if a database upgrade or migration is blocked.

The service worker must not silently replace application resources in a way that disrupts an active session.

### 13.4 Cache Strategy

Caching must be limited to resources required by the application.

The application must not cache unnecessary third-party resources or introduce remote dependencies into normal shopping operations.

Cache invalidation and update behavior must be tested as part of release hardening.

### 13.5 PWA Installation

The application must provide the appropriate installability support for platforms that support it.

Platform-specific installation behavior must be treated as a browser capability, not assumed to be identical across Android, iOS, and desktop browsers.

The application remains usable through a normal browser even when installation is unavailable.

The formally supported targets are Chrome on Android, Safari on iPhone and iPad, and Chrome and Edge on desktop.
Browser-specific installation and optional capabilities remain progressive enhancements. Unsupported capabilities must not prevent core application use in the supported targets.

## 14. Browser Storage and Data Protection

### 14.1 Persistent Storage Request

The application should request persistent browser storage where supported.

This is a best-effort request and does not guarantee that browser data can never be cleared.

The application must communicate relevant storage limitations without overstating the protection provided.

### 14.2 Storage Errors

The application must handle:

- IndexedDB unavailable.
- Database initialization failure.
- Storage quota exhaustion.
- Failed writes.
- Failed transactions.
- Migration failure.
- Browser storage restrictions.

When persistence is unavailable, the application must not falsely report that user changes were saved.

Errors should be presented clearly and without exposing internal database details.

### 14.3 No Remote Data Collection

The application must not transmit personal grocery-list data to external services.

The architecture excludes:

- Accounts and authentication.
- Cloud synchronization.
- Analytics.
- Tracking.
- Advertising.
- Data monetization.
- Third-party data collection.

Static hosting and required application resource delivery are separate from transmitting user data.

## 15. Database Versioning and Migrations

Dexie database versioning must be used to manage schema evolution.

### 15.1 Migration Requirements

Every persistent schema change must be evaluated for its effect on existing user data.

Migrations must:

- Be versioned.
- Be deterministic.
- Preserve valid existing data.
- Avoid unnecessary destructive transformations.
- Handle invalid or unexpected legacy records safely.
- Be tested against representative prior database states.

Migrating legacy records must preserve referential integrity and the logical data-model constraints.
Where the correct recovery of ambiguous or inconsistent data cannot be determined, the migration must be blocked and the problem reported clearly. It must not silently discard valid data, manufacture route history, or proceed with an unsafe database state.
The exact repair, recovery, and blocking strategy remains an implementation decision.

### 15.2 Migration Failure

A failed migration must not silently reset, delete, or overwrite the user's database.

The application must:

- Detect and report the failure.
- Avoid proceeding as though the new schema is ready.
- Preserve the original data wherever possible.
- Provide a safe recovery path where practical.

A database reset must never be used as an automatic fallback for migration failure.

### 15.3 Schema Ownership

The database schema and its migration history are maintained centrally.

Feature implementations must not independently introduce database versions or modify schema definitions outside the central database structure.

## 16. Multi-Instance Access

The MVP uses a best-effort single-active-instance approach within a browser profile or device.

### 16.1 Locking

Where supported, use the browser Web Locks API to coordinate access.

The active application instance holds the appropriate lock.

A second instance should detect that another instance is active and display a message asking the user to close the other instance before continuing.

### 16.2 Unsupported Browsers

The Web Locks API is not universally available.

The architecture must provide a safe fallback for browsers that do not support it.

The fallback must not claim that multi-tab synchronization or conflict resolution exists.

When exclusive access cannot be established reliably, warn the user that concurrent use may cause conflicts, but keep the application usable.

The precise fallback mechanism must be evaluated during implementation and documented in the relevant technical decision.

### 16.3 Scope

The MVP does not support:

- Simultaneous editing across multiple tabs.
- Cross-tab synchronization.
- Conflict resolution.
- Concurrent independent application instances.

This limitation must be communicated clearly when another instance is detected.

## 17. Accessibility Architecture

Accessibility must be supported by shared components, screen structure, and interaction patterns.

The architecture targets WCAG 2.2 AA.

Architectural requirements include:

- Semantic HTML where appropriate.
- Consistent accessible form controls.
- Reusable accessible dialog and menu behavior.
- Keyboard-accessible navigation.
- Visible focus indicators.
- Screen-reader-compatible status and progress information.
- Accessible validation and error messages.
- Adequate touch targets.
- Focus management for overlays and navigation transitions.
- Keyboard-operable Undo controls.
- Meaningful assistive-technology announcements for Undo availability, countdown status at appropriate intervals, successful completion, and expiration.
- No per-second countdown announcements.
- The Undo duration control is available before the user performs an undoable operation. It is adjustable from 10 through 100 seconds, with a 10-second default.

Accessibility behavior should be implemented and tested as components and workflows are developed, not postponed until final release.

## 18. Error Handling and Logging

The application must provide consistent error handling.

### 18.1 User-Facing Errors

Errors should:

- Explain what happened in understandable language.
- Avoid unnecessary technical detail.
- Preserve existing data.
- Identify whether an operation succeeded or failed.
- Provide a retry or recovery action when appropriate.

The application must not display success feedback before persistence has succeeded.

### 18.2 Internal Diagnostics

Internal error handling may capture useful diagnostic information during development and testing.

However:

- Do not transmit user data to an external logging service.
- Do not introduce analytics or tracking.
- Do not expose stack traces or raw database errors in the interface.
- Avoid logging grocery-item contents unnecessarily.

The production architecture must remain consistent with the local-only privacy requirement.

## 19. Testing Architecture

Automated testing must verify domain rules, application workflows, persistence behavior, and important user interactions.

### 19.1 Domain Tests

Use Vitest to test pure domain logic.

Examples include:

- Name normalization.
- Store and branch name uniqueness rules.
- Quantity validation.
- Aisle validation.
- Shopping-list generation.
- Duplicate-entry prevention.
- Purchased and unpurchased ordering.
- Shopping-area ordering.
- Progress calculations.
- Regular-item selection.
- Preservation of retained entry values and ordering.

Domain tests should not require a browser or real IndexedDB.

### 19.2 Data Access and Database Tests

Use Vitest with fake-indexeddb to test database behavior.

Examples include:

- Database initialization.
- Schema constraints.
- Repository queries.
- Create, update, and delete operations.
- Relationship integrity.
- Transaction behavior.
- Atomic multi-record operations.
- Undo persistence and restoration.
- Undo-duration persistence and migration; active countdown snapshots must remain independent of later setting changes.
- Route-history persistence and exact Clear/Undo and Default-items reset/restoration behavior.
- Schema migrations.

Tests should verify failure cases as well as successful operations.

### 19.3 Application Operation Tests

Test complete application operations, especially those that coordinate multiple records.

Examples include:

- Create and Add from Shopping.
- Add an existing catalog item to a branch.
- Remove from this store.
- Delete a global grocery item.
- Delete a branch or store.
- Generate default items.
- Clear a list and Undo.
- Purchase and unpurchase an item.
- Assign a location during purchase.

Verify that failed operations do not leave partial data changes.

### 19.4 Component and Interaction Tests

Use React Testing Library where it provides meaningful value.

Test important user-facing behavior, including:

- Shopping row interactions.
- Contextual menus.
- Dialogs and confirmations.
- Search and filters.
- Form validation.
- Empty states.
- Progress updates.
- Keyboard navigation and focus behavior.
- Accessible labels and status announcements.

Tests should focus on observable user behavior rather than component implementation details.

### 19.5 Browser-Level Tests

Playwright is not a mandatory dependency for the initial implementation.

It may be introduced when the application has sufficient workflows to justify browser-level testing.

Browser-level tests are particularly valuable for:

- PWA installation-related behavior.
- Offline startup.
- Service-worker updates.
- Real browser IndexedDB behavior.
- Browser locking.
- Responsive layout.
- End-to-end shopping workflows.
- Complete offline navigation, including screens not previously visited.
- Service-worker update compatibility and blocked-upgrade recovery.
- Storage failures and recovery guidance.
- Instance detection and fallback behavior.

The absence of Playwright in the initial test setup does not remove the requirement to validate these behaviors before release.

### 19.6 Migration Testing

Every schema migration must be tested against representative previous database versions.

Tests must verify:

- Existing records remain available.
- Relationships remain valid.
- New fields receive appropriate values.
- Removed or changed fields are handled safely.
- Migration failure does not silently reset the database.
- Migration tests cover representative existing settings, valid and invalid data states, referential integrity, sequence preservation or safe blocking, route-history preservation or no-invention, and pending-Undo reconciliation or finalization.

## 20. Deployment Architecture

The application is deployed as a static site to Cloudflare Pages.

### 20.1 Build

The Next.js application must use static export.

The build produces a static output suitable for Cloudflare Pages deployment.

No server runtime is required for application functionality.

### 20.2 Hosting

Cloudflare Pages serves:

- Static HTML.
- JavaScript bundles.
- CSS.
- Images and icons.
- PWA resources.
- Service-worker assets.

The hosting platform does not store or process the user's grocery data.

### 20.3 Environment Separation

Development and production must use appropriate configuration.

The application should not require production secrets or backend credentials.

Build and deployment configuration should remain minimal.

### 20.4 Release Validation

Before a release, validate:

- Static export succeeds.
- The deployed application loads correctly.
- IndexedDB initializes correctly.
- Existing data remains available after an application update.
- Offline startup works after successful caching.
- Service-worker updates behave as intended.
- PWA installation works on supported platforms.
- Core shopping operations work without network access.
- Accessibility and responsive behavior remain acceptable.
- The formal support targets are validated on Chrome on Android, Safari on iPhone and iPad, and Chrome and Edge on desktop.

## 21. Security and Privacy Considerations

Although the application has no account system or backend, local data and browser execution still require appropriate security practices.

The architecture must:

- Avoid transmitting user data.
- Avoid third-party scripts and unnecessary external dependencies.
- Validate user-supplied values.
- Render user-entered text safely.
- Avoid unsafe HTML injection.
- Use appropriate content security policies and deployment headers.
- Keep dependencies maintained and limited.
- Protect destructive operations through the approved confirmation and transaction behavior.
- Avoid exposing database internals or user data through diagnostic output.

Security configuration must be compatible with the static deployment environment.

## 22. Performance Considerations

The application should remain responsive as the user's catalog, stores, branches, and shopping lists grow.

The architecture should:

- Query only the data needed for a screen or operation.
- Avoid loading the entire database unnecessarily for every interaction.
- Use IndexedDB indexes appropriate to common queries.
- Avoid unnecessary React rendering.
- Derive display values efficiently.
- Keep the application shell reasonably small.
- Avoid excessive dependencies.
- Avoid introducing premature caching or complex state-management layers.

Performance optimization should be guided by measured needs rather than speculative complexity.

## 23. Architectural Boundaries and Non-Goals

The MVP architecture does not include:

- Backend application services.
- Remote databases.
- User authentication.
- Account management.
- Cloud synchronization.
- Analytics or tracking infrastructure.
- Advertising infrastructure.
- Server-side grocery data.
- Third-party grocery catalog integrations.
- Cross-device synchronization.
- Multi-tab conflict resolution.
- A general-purpose plugin system.
- Premature microservice or distributed-system architecture.

The architecture should remain intentionally small and understandable.

Future capabilities may justify architectural changes, but they should not introduce unnecessary complexity into the MVP.

## 24. Architectural Acceptance Criteria

The architecture is considered correctly implemented when:

1. Presentation, application, domain, data access, and persistence responsibilities are clearly separated.
2. Feature code is organized around application functionality.
3. React components do not directly manipulate Dexie tables.
4. Domain rules can be tested independently of React and browser APIs.
5. Multi-record operations use appropriate transaction boundaries.
6. Failed operations do not leave partially updated records.
7. Undo operations restore or safely finalize exactly once, survive startup recovery as needed, and never offer cross-session Undo.
8. IndexedDB schema changes use controlled migrations.
9. Migration failure does not silently reset user data.
10. Browser-only APIs are not accessed during static generation or server-side rendering.
11. Core application operations work offline after the initial successful load and caching.
12. Application updates do not force an interruption during active use.
13. The application remains compatible with static export and Cloudflare Pages.
14. Browser capabilities are detected and unsupported features have safe fallbacks.
15. The architecture targets WCAG 2.2 AA.
16. Automated tests cover domain rules, persistence, and critical workflows.
17. The application does not transmit user data or introduce prohibited tracking and analytics.
18. The architecture remains minimal and maintainable without unnecessary dependencies or abstractions.

## 25. Authority and Change Management

This document defines the intended application architecture for the Grocery List PWA.

The authoritative supporting documents are:

- `docs/product/decisions.md` — approved product behavior and scope.
- `docs/architecture/data-model.md` — logical entities, relationships, and data integrity.
- `docs/design/user-experience.md` — screens, interactions, and user-facing workflows.
- `docs/architecture/technical-decisions.md` — specific technical choices and their rationale.

If an architectural detail conflicts with an approved product decision, Product Decisions takes precedence.

Changes to the architecture must be evaluated for their impact on:

- Product behavior.
- Data integrity.
- User experience.
- Offline functionality.
- Privacy and security.
- Accessibility.
- Testing and maintainability.
- Existing user data and database migrations.

Architecture changes should be documented when they materially affect the application's structure, dependencies, persistence, or operational behavior.

The architecture should provide a dependable foundation without making the MVP unnecessarily complicated.
