# Grocery List PWA — Technical Decisions

## 1. Purpose

This document records approved technical and architectural decisions for the Grocery List PWA.

It preserves the reasoning behind technology choices, application structure, infrastructure constraints, persistence strategies, and engineering practices.

The document is intended to:

- Establish a consistent technical implementation baseline.
- Preserve the rationale behind important engineering choices.
- Identify technical constraints that implementation must respect.
- Distinguish settled decisions from implementation questions that remain open.
- Prevent previously settled technical questions from being repeatedly reopened without a compelling reason.

This document does not replace the other authoritative project documents:

| Document | Authority |
|---|---|
| `docs/product/decisions.md` | Approved product behavior, scope, and MVP boundaries |
| `docs/architecture/data-model.md` | Logical data entities, relationships, and data integrity rules |
| `docs/architecture/architecture.md` | Application structure, architectural layers, and system boundaries |
| `docs/architecture/technical-decisions.md` | Technical choices, their rationale, and their status |
| `docs/product/requirements.md` | Product and system requirements |
| `docs/product/roadmap.md` | Planned implementation sequence and milestone boundaries |

When a technical decision affects product behavior, the relevant product decision must also be updated.

Technical decisions use the `TDR` prefix to distinguish them from Product Decision Records (`PDR`).

### Decision Statuses

Each decision has one of the following statuses:

- **Accepted:** Approved technical direction. Implementation must follow it unless the decision is formally superseded.
- **Deferred:** No implementation choice has been approved. The question must be resolved when the relevant implementation need arises.
- **Superseded:** A previous decision has been replaced by a newer decision. It remains in the historical record.

A deferred decision is not permission to introduce an arbitrary implementation. The implementation team must evaluate the available options against the established requirements and architecture.

---

## 2. Application Architecture and Organization

### TDR-001: Feature-Oriented Project Organization

**Status:** Accepted

**Decision:**

Organize application code by feature, supported by shared components and infrastructure.

Features should own their relevant components, application services, hooks, domain-specific logic, and types where appropriate.

Shared functionality belongs in appropriately scoped shared directories rather than being duplicated across features.

**Rationale:**

- Keeps related functionality together.
- Makes features easier to develop and maintain independently.
- Prevents the application from becoming organized entirely around technical file types.
- Provides room for future growth without requiring a complex modular framework.

**Alternatives considered:**

- Organizing the entire application exclusively by technical layer.
- Placing all components, services, and hooks into global folders.

### TDR-002: Separation of Architectural Responsibilities

**Status:** Accepted

**Decision:**

Use distinct conceptual layers for:

1. Presentation
2. Application services and workflows
3. Domain logic
4. Data access
5. Persistence and browser integration

The separation is conceptual rather than a requirement that every operation pass through a rigid sequence of layers.

Presentation components must not directly manage complex business rules or access Dexie.js as their primary data-access mechanism.

Application services coordinate meaningful workflows and the operations required to complete them.

Domain logic should remain independent of React, Dexie.js, and browser-specific APIs wherever practical.

Data-access code encapsulates database queries and persistence details.

Persistence and browser-integration code handles database initialization, migrations, service-worker integration, storage capabilities, and other browser-specific responsibilities.

Source-code dependency arrows are distinct from runtime calls: presentation depends on application-facing abstractions; application workflows use domain logic and data-access abstractions; data-access and browser implementations depend on the abstractions they implement. Domain logic does not depend on data access or browser infrastructure. At runtime an application workflow may call data access and persistence; that call direction does not reverse the source dependency rule.

**Rationale:**

- Keeps business rules out of UI components.
- Makes application behavior independently testable.
- Prevents feature code from becoming tightly coupled to Dexie.js.
- Makes changes to persistence and browser integration easier to manage.
- Establishes clear responsibilities without requiring an unnecessarily elaborate architecture.

### TDR-003: Pure Domain Logic

**Status:** Accepted

**Decision:**

Domain rules and calculations should be implemented as pure, independently testable logic wherever practical.

Domain logic must not require React components, React hooks, Dexie database instances, or browser APIs to execute.

Operations involving persistence should be coordinated by application services rather than embedded in domain functions.

**Rationale:**

- Makes business rules easier to test.
- Reduces coupling between application behavior and infrastructure.
- Allows domain behavior to be reused by different features.
- Helps prevent UI and database implementation details from determining product behavior.

### TDR-004: Feature-Level Application Services

**Status:** Accepted

**Decision:**

Use application services or use-case functions to coordinate meaningful feature workflows.

Examples include:

- Creating a grocery item and adding it to the active shopping list.
- Adding an item to a branch and its shopping list.
- Removing a branch association and its corresponding shopping-list entry.
- Deleting a global grocery item and its dependent records.
- Generating the default shopping list.
- Clearing a shopping list.
- Deleting a store or branch and its dependent data.

Application services are responsible for coordinating the required validation, domain logic, data-access operations, and transaction boundaries.

They should not become a general-purpose framework or introduce unnecessary abstraction.

**Rationale:**

- Keeps multi-step workflows out of presentation components.
- Provides identifiable places to enforce business rules.
- Makes transaction boundaries explicit.
- Improves testability and consistency.

### TDR-005: Data-Access Encapsulation

**Status:** Accepted

**Decision:**

Use focused repositories or equivalent data-access modules to encapsulate Dexie.js queries and persistence details.

Repositories should provide the data-access operations required by application services.

Business workflows, product rules, and transaction orchestration must not be scattered across repositories.

Avoid introducing elaborate generic repository abstractions without a demonstrated need.

**Rationale:**

- Prevents application features from becoming tightly coupled to database implementation details.
- Centralizes query and persistence behavior.
- Keeps the architecture understandable and appropriately lightweight.

---

## 3. Technology Stack and Platform

### TDR-006: Next.js Application Framework

**Status:** Accepted

**Decision:**

Use Next.js with the App Router as the application framework.

The application must remain compatible with static export and must not depend on Next.js server functionality at runtime.

**Rationale:**

- Provides an established React application framework.
- Supports the project's static deployment requirements.
- Provides a suitable structure for feature-oriented application development.
- Avoids requiring a server runtime for the MVP.

### TDR-007: React

**Status:** Accepted

**Decision:**

Use React for the application interface and component-based presentation.

React state should manage temporary interface state. Persistent application data belongs in IndexedDB.

Avoid introducing a separate global state-management library unless implementation demonstrates a concrete need.

**Rationale:**

- Fits the Next.js application framework.
- Provides a suitable component model for the interface.
- Avoids introducing unnecessary state-management infrastructure.

### TDR-008: TypeScript

**Status:** Accepted

**Decision:**

Use TypeScript throughout the application.

Define explicit types for domain entities, application operations, data-access contracts, and component interfaces.

Use runtime validation where data crosses application boundaries or where type information alone cannot enforce required constraints.

**Rationale:**

- Improves maintainability and code clarity.
- Helps detect invalid assumptions during development.
- Makes data relationships and application contracts more explicit.
- Complements, but does not replace, runtime validation.

### TDR-009: Tailwind CSS

**Status:** Accepted

**Decision:**

Use Tailwind CSS for application styling.

Reusable visual patterns should be implemented consistently through shared components and appropriate styling conventions.

Avoid introducing an additional component library or styling framework without a concrete benefit.

**Rationale:**

- Fits the selected application stack.
- Supports responsive, mobile-first development.
- Provides a consistent styling approach without requiring a large UI framework.

### TDR-010: Static Next.js Deployment on Cloudflare Pages

**Status:** Accepted

**Decision:**

Use Next.js static export hosted on Cloudflare Pages.

The production application must be deployable as static files without requiring:

- A Next.js server runtime.
- API routes or server actions.
- Backend application services.
- A database hosted remotely by the application.
- Cloudflare Workers or equivalent backend infrastructure.

**Rationale:**

- Provides static hosting without requiring a server runtime.
- Avoids backend infrastructure and associated operational costs.
- Fits the local-first application design.
- Integrates with GitHub-based deployment workflows.

**Alternatives considered:**

- Server-hosted Next.js.
- Cloudflare Workers or other backend infrastructure.

These alternatives are unnecessary for the current MVP requirements.

### TDR-011: Dexie.js for Local Persistence

**Status:** Accepted

**Decision:**

Use IndexedDB through Dexie.js for persistent application data.

Dexie.js is the approved database abstraction for the MVP.

The application must not use localStorage as its primary application database.

**Rationale:**

- Supports structured application data and indexed queries.
- Provides database transactions.
- Supports schema versioning and migrations.
- Simplifies IndexedDB interaction without requiring a backend.
- Fits the local-first, offline-capable application design.

**Alternatives considered:**

- Browser localStorage, which is less suitable for structured relational data.
- Native IndexedDB, which requires more low-level implementation code.

### TDR-012: Dexie Transactions for Related Data Changes

**Status:** Accepted

**Decision:**

Use Dexie database transactions whenever multiple related database changes must succeed or fail together.

Transactions are required for operations such as:

- Creating a grocery item, branch association, and shopping-list entry as one operation.
- Adding a branch association and corresponding shopping-list entry.
- Removing a branch association and its corresponding shopping-list entry.
- Deleting a global grocery item and all dependent records.
- Deleting a branch or store and its dependent data.
- Generating or clearing a shopping list.
- Finalizing or restoring an undoable operation when multiple records are involved.

The transaction must include all relevant tables needed to preserve the operation's integrity.

An operation must not report success unless all required changes have succeeded.

Every active ShoppingListEntry must reference an existing GroceryItem and exactly one matching StoreItemAssociation in its list's owning branch. Related creation and deletion must be atomic, including when a pending Undo is finalized or restored.

**Rationale:**

- Protects referential consistency.
- Prevents partially completed operations.
- Makes related data changes predictable.
- Supports the atomicity requirements established in the Data Model and Product Decisions documents.

### TDR-013: Unix Millisecond Timestamps

**Status:** Accepted

**Decision:**

Store timestamp fields as JavaScript `number` values containing Unix milliseconds.

Use this representation consistently for persisted timestamps.

**Rationale:**

- Provides an unambiguous numeric representation.
- Works directly with TypeScript and IndexedDB.
- Avoids mixing date strings and alternative timestamp formats across entities.
- Supports straightforward sorting and comparison.

### TDR-014: Stable Entity Identifiers

**Status:** Accepted

**Decision:**

Persistent entities must use stable identifiers that are independent of display names, array positions, sorting order, and other mutable attributes.

Renaming or repositioning an entity must not change its identifier.

The specific identifier-generation mechanism is an implementation detail that must be selected before database implementation.

**Rationale:**

- Supports reliable relationships between records.
- Prevents renaming from breaking references.
- Avoids relying on mutable or position-dependent values.
- Supports future schema evolution.

### TDR-015: Centralized Database Schema and Migrations

**Status:** Accepted

**Decision:**

Define the Dexie database schema, version declarations, and migration logic in a centralized database module.

All persistent schema changes must be introduced through controlled Dexie versioning and migrations.

A migration must not silently reset, overwrite, or discard existing user data.

If a migration cannot complete safely:

- Preserve existing data wherever possible.
- Report the failure in understandable language.
- Do not present the application as successfully migrated.
- Do not automatically replace the database with an empty one.

**Rationale:**

- Local data is the user's primary copy in the MVP.
- There is no cloud backup or synchronization mechanism.
- Database upgrades must not create avoidable data loss.
- Centralized schema management makes future changes easier to review and test.

### TDR-016: Browser-Only Database Initialization

**Status:** Accepted

**Decision:**

Initialize and access browser-dependent persistence functionality only in the browser.

IndexedDB, service-worker registration, browser storage APIs, Web Locks, and other browser-specific capabilities must not be assumed to exist during server rendering or static generation.

The application must avoid hydration mismatches caused by reading browser-specific state during initial rendering.

Where browser initialization is required, the interface must handle the initialization period appropriately.

**Rationale:**

- Maintains compatibility with Next.js static export.
- Prevents server-side or build-time access to unavailable browser APIs.
- Avoids hydration inconsistencies.
- Establishes a clear boundary between browser functionality and application presentation.

---

## 4. Database Integrity and Recovery

### TDR-017: Multi-Record Operations Must Preserve Consistency

**Status:** Accepted

**Decision:**

Any operation affecting related persistent records must preserve their integrity.

Use transactions or another appropriately safe mechanism to prevent partial updates.

This includes operations that create, update, or remove GroceryItems, StoreItemAssociations, ShoppingLists, and ShoppingListEntries.

The application must not report success unless the required changes have succeeded.

**Rationale:**

- Prevents orphaned records.
- Keeps the logical data model consistent.
- Makes destructive and multi-step operations reliable.
- Protects the user's locally stored data.

### TDR-018: Undoable Deletions Must Survive Application Interruption

**Status:** Superseded by TDR-033

The following decision and rationale are retained as history and are not current implementation instructions.

**Decision:**

Undoable deletions must retain sufficient persisted information to restore the affected records if the application is reloaded or closed during the Undo period.

Undo functionality must not depend solely on transient React state.

The implementation must define how pending deletions are:

- Recorded persistently.
- Restored when the user selects Undo.
- Finalized when the Undo opportunity expires.
- Reconciled after an interrupted session.

A pending deletion must not be finalized prematurely simply because the application was closed or reloaded.

The exact persistence representation and finalization mechanism remain implementation details.

**Rationale:**

- Preserves the promised Undo behavior across application interruptions.
- Prevents unexpected data loss during the recovery window.
- Ensures related records can be restored consistently.
- Keeps recovery behavior independent of the lifetime of an individual component.

### TDR-019: Preserve User Data When Operations Fail

**Status:** Accepted

**Decision:**

Errors involving persistence, storage, migrations, and multi-record operations must be handled without silently losing existing user data.

The application must:

- Provide understandable error feedback.
- Avoid reporting success when an operation fails.
- Avoid exposing raw database internals or stack traces to ordinary users.
- Preserve existing data wherever possible.
- Avoid automatic destructive recovery behavior.

**Rationale:**

- The local database is the user's primary data store.
- Users must be able to trust application success and failure messages.
- Silent data loss is unacceptable.

### TDR-020: Request Persistent Browser Storage

**Status:** Accepted

**Decision:**

Request persistent browser storage where supported.

The application must handle browser storage limitations and must not imply that data is guaranteed against manual clearing, device loss, or browser-enforced eviction.

If storage is unavailable or an operation fails because of storage limitations, communicate the problem clearly and preserve existing data wherever possible.

**Rationale:**

- Local data is essential to the application.
- Persistent storage can reduce the risk of browser-initiated eviction.
- Browser storage guarantees vary by platform.

---

## 5. Offline Operation and Application Updates

### TDR-021: Service-Worker Technology Requires Evaluation

**Status:** Deferred

**Decision:**

The MVP requires a service worker capable of supporting the approved offline application-shell caching, installation, and controlled-update behavior.

Serwist and a native service worker are candidates.

Neither is approved as a mandatory dependency until implementation evaluation establishes the simplest suitable solution.

The selected approach must:

- Work with Next.js static export.
- Cache the complete application shell and all screens, including unvisited screens, for offline navigation after the first successful online load.
- Show setup/loading until all required assets are cached, without claiming readiness early; explain failure, offer retry, and permit online use where possible.
- Avoid unnecessary runtime dependencies.
- Support controlled application updates.
- Preserve persisted user data when an update is activated.

**Rationale:**

- Offline launch and installation are MVP requirements.
- PWA infrastructure should not introduce a larger framework than necessary.
- The implementation must support the approved update experience.

**Resolution criteria:**

Evaluate candidate approaches against compatibility, maintenance burden, caching behavior, update control, and testability.

### TDR-022: Controlled Service-Worker Updates

**Status:** Accepted

**Decision:**

Application updates must not unexpectedly interrupt an active shopping session.

When a new version is available:

1. Download and prepare the update in the background when online.
2. Notify the user when the update is ready.
3. Allow the user to apply the update at a convenient time.
4. Perform a controlled reload to activate it.

The update mechanism must preserve persisted user data and compatibility. Explain blocked upgrades and never silently reset data.

**Rationale:**

- Avoids interrupting shopping.
- Keeps the application maintainable.
- Separates downloading an update from activating it.
- Supports the approved user-controlled update experience.

### TDR-023: Best-Effort Single Active Application Instance

**Status:** Accepted

**Decision:**

The MVP uses a best-effort single-active-instance approach within a browser profile.

Use the Web Locks API where supported to coordinate access.

If another active instance is detected, display an understandable message asking the user to close the other instance.

Where Web Locks are unavailable, use best-effort detection rather than assuming the API exists. Warn when exclusivity is uncertain and remain usable.

The MVP does not implement multi-tab synchronization or conflict resolution.

The exact fallback mechanism must be determined during implementation and must not imply stronger coordination guarantees than it can provide.

**Rationale:**

- Avoids concurrent modifications to local data where browser capabilities permit.
- Keeps the persistence model and UI behavior simpler.
- Acknowledges differences in browser API support.
- Establishes a practical boundary for MVP concurrency behavior.

### TDR-024: Browser Compatibility Must Be Explicit

**Status:** Superseded in part by TDR-034

Only the broad browser/version matrix below is superseded. Ordinary browser access and progressive enhancement remain approved requirements.

The following browser/version text is retained as historical context and is no longer current authority:

**Decision:**

The application targets the current stable and previous major versions of Chrome, Edge, Firefox, and Safari on desktop and mobile where required APIs are available.

The application must remain usable in a regular browser without requiring installation.

Browser-specific capabilities and installability are progressive enhancements. Platform-specific differences in PWA installation, storage, background behavior, and browser APIs must be handled or documented rather than assuming identical capabilities.

**Rationale:**

- The primary experience is mobile shopping.
- Users should not be forced to install the application.
- Browser capabilities differ across platforms.
- The application must provide a usable experience even when a platform does not support every optional capability.

### TDR-034: Formal Browser and Platform Targets

**Status:** Accepted

**Decision:**

Supersede TDR-024's broad browser compatibility matrix. The formal technical support targets are:

- Chrome on Android.
- Safari on iPhone and iPad.
- Chrome and Edge on desktop.

Firefox and other browser/platform combinations are not formal MVP support commitments.

The application must remain usable in a regular browser without requiring installation.

Browser-specific installation and optional capabilities remain progressive enhancements. Service-worker installation, persistent storage, background behavior, and browser APIs must be handled gracefully and their platform-specific limitations documented.

No browser-version range is established by this decision.

**Rationale:**

- Aligns implementation and validation with PDR-070 and PDR-065.
- Keeps browser compatibility commitments narrow and verifiable.
- Preserves offline, PWA installation, regular-browser access, and progressive-enhancement requirements.

---

## 6. Testing and Quality Engineering

### TDR-025: Vitest for Automated Testing

**Status:** Accepted

**Decision:**

Use Vitest as the primary automated test runner.

Use it for domain logic, application services, data-access behavior, and other appropriate unit and integration tests.

**Rationale:**

- Fits the selected TypeScript and modern JavaScript development stack.
- Supports focused unit and integration testing.
- Avoids requiring a separate testing framework for the initial implementation.

### TDR-026: fake-indexeddb for Database Testing

**Status:** Accepted

**Decision:**

Use fake-indexeddb for automated tests that require IndexedDB behavior.

Use it to test relevant database operations, including:

- Schema creation.
- Database migrations.
- Repository behavior.
- Transactions.
- Related-record creation and deletion.
- Data integrity and recovery behavior.

Tests must verify meaningful outcomes rather than merely confirming that database methods execute without throwing errors.

**Rationale:**

- Allows database behavior to be tested without requiring a real browser for every test.
- Supports repeatable automated tests.
- Helps validate persistence and transaction behavior.

### TDR-027: React Component Testing

**Status:** Deferred

**Decision:**

React Testing Library is an appropriate candidate for component interaction and presentation tests.

It is not mandatory for every component or feature.

Introduce it where component behavior, accessibility interactions, or integration with application services benefits from automated testing.

**Rationale:**

- Supports tests based on user-visible behavior.
- Can complement domain and database tests.
- Avoids requiring component tests that provide little additional confidence.

### TDR-028: End-to-End Testing

**Status:** Deferred

**Decision:**

Playwright is an appropriate candidate for end-to-end testing.

It is not required as a mandatory dependency for the initial database and domain foundation.

Evaluate its introduction when complete user workflows or browser behavior require browser-level validation. Real-browser validation is required for IndexedDB, migrations, offline navigation, service-worker updates, storage failures, instance behavior, and recovery guidance; a particular automation tool is not mandated.

**Rationale:**

- Browser-level testing can validate behavior that unit and database tests cannot.
- Deferring it initially avoids adding infrastructure before it is useful.
- Browser-specific persistence, PWA, and recovery behavior cannot be established by simulated database tests alone.

### TDR-029: Automated Testing Must Protect Data Integrity

**Status:** Accepted

**Decision:**

Tests must cover important data-integrity and failure scenarios, not only successful user workflows.

At a minimum, relevant tests must verify:

- Atomic multi-record operations.
- Cascade deletion behavior.
- Database migration safety.
- Undo restoration of related records.
- Preservation of independent branch data.
- Shopping-list generation and clearing behavior.
- Validation of persisted data constraints.
- Persistent route history, including unchecking, moving items, Clear and Undo, and Default items regeneration.
- Real-browser IndexedDB, migrations, offline navigation, service-worker updates, storage failures, instance behavior, and recovery guidance.

Testing must be expanded as implementation introduces additional persistence and recovery behavior.

**Rationale:**

- Local data is the user's primary application data.
- Data corruption can affect the entire usefulness of the application.
- Testing only successful paths provides insufficient confidence for destructive and multi-record operations.

---

## 7. Dependency and Infrastructure Policy

### TDR-030: Minimize Dependencies and Infrastructure

**Status:** Accepted

**Decision:**

Prefer browser-native capabilities and the existing application stack over adding dependencies or external services.

Introduce a new dependency only when it provides a concrete benefit that justifies its maintenance, compatibility, security, and complexity costs.

Avoid adding:

- A global state-management library without a demonstrated need.
- A dependency-injection framework.
- A general-purpose application framework layered on top of Next.js.
- Backend infrastructure.
- External services that are unnecessary for the approved product requirements.

**Rationale:**

- Keeps the application lightweight.
- Reduces maintenance burden.
- Supports static hosting and offline operation.
- Avoids unnecessary architectural complexity.

### TDR-031: Dexie React Hooks and Live Queries

**Status:** Deferred

**Decision:**

Dexie React Hooks, particularly `useLiveQuery`, are not approved as a default MVP dependency or integration pattern.

The application must use the established application and data-access layers for database access.

A database-to-React reactivity approach must be selected during implementation. This may use Dexie's observable capabilities or a smaller subscription abstraction.

Dexie React Hooks may be reconsidered if implementation demonstrates that they materially simplify the application without compromising the established architectural boundaries.

**Rationale:**

- Avoids introducing an integration dependency without a demonstrated need.
- Keeps database and UI responsibilities separate.
- Allows the simplest suitable reactivity approach to be evaluated first.

### TDR-032: Zod Runtime Validation

**Status:** Deferred

**Decision:**

Zod is not approved as a default MVP dependency.

Use focused runtime validation functions at appropriate application boundaries and enforce data-integrity rules through application services and persistence operations.

TypeScript types alone must not be treated as runtime validation.

Reconsider Zod if implementation demonstrates that shared schemas would materially improve consistency, maintainability, or validation coverage.

**Rationale:**

- Avoids unnecessary dependencies.
- Maintains explicit validation at application boundaries.
- Prevents validation logic from becoming scattered throughout the UI.
- Leaves room to adopt a schema-validation library if the application warrants it.

### TDR-033: Global Undo and Durable Finalization

**Status:** Accepted

**Decision:**

Replace TDR-018's cross-session Undo approach with PDR-069's single global most-recent Undo opportunity for list removal, branch association removal, and Clear. Persist the user-selected 10–100 second duration in AppSettings, defaulting to 10 seconds; use the value selected when the operation begins, not subsequent changes. Time elapsed includes background suspension.

Persist enough recovery information to restore the exact affected state, including route history for Clear, or safely finalize the operation. A new undoable action replaces the previous opportunity after finalizing it; branch switches and unrelated operations do not invalidate it. Finalize pending work before a conflicting operation.

Close or reload finalizes pending work; after unexpected termination, finalize it on next startup rather than offering cross-session Undo. Do not rely on browser unload callbacks being guaranteed. If finalization fails, retain recoverable data, block conflicting changes, explain the failure, and offer retry. Related-record restoration and finalization must remain atomic.

The Undo control must be keyboard operable and appropriately announce availability, countdown, completion, and expiration status under WCAG 2.2 4.1.3 without disruptive per-second announcements. The adjustable duration addresses WCAG 2.2 2.2.1.

Route visits are persistent and independent per branch/list. The first purchase in an area records its visit; later purchases, unchecking, and moving purchased or unpurchased items do not rewrite it. Assigning an Unassigned purchased item through the prompt visits its destination. Clear resets history and Undo restores it exactly; Default items regeneration resets history. The route-history physical representation is established by TDR-035. Current purchased entries alone cannot reconstruct this history.

The physical representation of pending operations and the finalization mechanism remain unresolved implementation choices.

**Rationale:**

- Provides a user-adjustable, accessible Undo opportunity without promising cross-session Undo.
- Protects data when finalization is interrupted or fails.
- Preserves actual route progress independently of mutable purchase state.

### TDR-035: Embedded Shopping-List Route History

**Status:** Accepted

**Decision:**

Store route history as an embedded `routeVisits` array on the owning `ShoppingList`. Each array entry is a location snapshot with:

- `location`: an Aisle location identified by positive whole-number `aisleNumber`, or a Department location identified by its stable predefined `departmentId`.
- `firstPurchaseSequence`: the purchase sequence allocated to the entry whose first purchase established the visit.

Department IDs are sufficient for route-history snapshots. Department display labels are not stored because departments are currently application-defined, stable predefined values.

The logical location identity is `Aisle` plus `aisleNumber` or `Department` plus `departmentId`. Aisle and Department identities remain distinct. `Unassigned` has no route-history identity and must not produce a route-visit snapshot.

Within one shopping list, route visits must be unique by logical location identity. The array must not contain duplicate location snapshots. `firstPurchaseSequence` must be unique among route visits in that shopping list, must be a positive integer, and must be less than the list's `nextPurchaseSequence`. Route visits remain ordered by ascending `firstPurchaseSequence`.

Route history is independent of current purchase state. It must not be recomputed from `isPurchased`, entry locations, or current `purchaseSequence` values. Unpurchase, repurchase, and individual entry removal preserve existing visits. Ordinary location changes do not create or rewrite visits.

Purchase prompt resolution occurs before the persistence transaction begins:

1. If the entry's association is Unassigned, resolve the purchase-time location prompt first.
2. If the user selects a location, retain the selected location and optional regular designation as transaction inputs.
3. If the user dismisses the prompt, retain the association as Unassigned and no route snapshot will be created.

Within one read/write transaction, revalidate the relevant shopping list, entry, association, and branch state; apply any selected association changes; allocate the purchase sequence; update purchase metadata; and, for a resolved Aisle or Department that is not already visited, append a route snapshot with the allocated purchase sequence as `firstPurchaseSequence`. Commit all applicable changes atomically.

If the user dismisses the prompt for an Unassigned entry, the transaction purchases the entry while leaving the association Unassigned and creates no route snapshot. Prompt resolution must not occur after purchase metadata has already been committed.

Unpurchase clears only entry purchase metadata and preserves `routeVisits` and `nextPurchaseSequence`. Repurchase consumes a new purchase sequence and creates a route visit only for a location that has not already been visited.

Clear resets `routeVisits` to an empty array atomically with the list-entry removal. Clear Undo restores the exact prior entries, sequence counters, and route snapshots. Individual entry removal does not modify route history.

A successful Default-items merge-and-regeneration operation resets `routeVisits` to an empty array atomically with the resulting entries and counter updates. It does not reset or decrement `nextPurchaseSequence`, and it does not reuse any purchase-sequence value; subsequent purchases continue from the existing counter. Cancellation or failure leaves route history unchanged.

Existing shopping lists migrate with `routeVisits: []`; migration must not derive or reconstruct visits from current purchased entries. A migration must add the field without changing existing table indexes or list identities.

The route-history update must participate in read/write Dexie transactions with the relevant shopping-list, entry, association, and branch records. Purchase and Unassigned-destination assignment must be all-or-nothing. Route reset/restoration must be all-or-nothing with its corresponding list operation.

**Rationale:**

- A route belongs to a branch's one active shopping list and has the same lifecycle as that list.
- Embedding the list-owned collection avoids a separate route-table lifecycle and indexes for a small collection that is always read with its list.
- Stable location snapshots prevent later association changes from rewriting history.
- `firstPurchaseSequence` records the original visit order independently of mutable entry purchase state.
- Embedding route visits permits Clear, Undo, and Default-items operations to snapshot or reset the route in the same persistence transaction as list changes.

**Alternatives considered:**

- **A separate route-visits Dexie table:** Provides independent compound uniqueness and individual querying, but adds a table, indexes, migration, referential lifecycle, and application complexity without a demonstrated current need.
- **Deriving history from current purchased entries:** Rejected because unpurchase, removal, and association changes destroy the evidence needed to preserve historical visits.
- **Referencing mutable associations or entry locations:** Rejected because later association changes could rewrite or invalidate historical visits.
- **Snapshotting department labels:** Rejected because predefined departments are stable and IDs are sufficient for MVP route identity.

---

## 8. Deferred Technical Questions

The following questions remain intentionally unresolved. They must be evaluated when the relevant implementation work begins.

| Topic | Current direction | Resolution criteria |
|---|---|---|
| Identifier generation | Stable opaque identifiers are required. | Select a browser-compatible generation mechanism appropriate for the supported environments. |
| Database-to-React reactivity | Keep database integration behind established application and data-access boundaries. | Choose the simplest reliable subscription or observation approach. |
| Service-worker implementation | Serwist and native service worker remain candidates. | Validate static export compatibility, caching, controlled updates, and maintenance. |
| Undo persistence representation | Recoverable pending state must survive interruption, but Undo does not cross sessions. | Select a persisted pending-operation or equivalent recovery strategy consistent with TDR-033. |
| Undo expiration/finalization | Finalize on expiration, replacement, conflict, close/reload, or startup after unexpected termination. | Define reliable recovery and failure handling without relying on guaranteed unload callbacks. |
| Location representation | Use the logical location model defined in the Data Model document. | Select a concrete TypeScript and IndexedDB representation. |
| Name normalization and uniqueness | Enforce the approved case-insensitive, trimmed uniqueness rules. | Define consistent normalization, indexing, and validation behavior. |
| React component testing | React Testing Library is optional. | Introduce where user interaction and component integration tests provide meaningful value. |
| End-to-end testing | Playwright is optional initially. | Introduce when browser-level workflow and PWA validation becomes necessary. |
| Web Locks fallback | Use Web Locks where supported; otherwise use best-effort detection. | Select a usable fallback that warns of uncertain exclusivity and does not overstate guarantees. |
| Runtime validation library | Focused custom validation initially; Zod deferred. | Reevaluate if validation complexity justifies a shared schema library. |

A deferred question must be resolved before its implementation becomes a dependency of other work.

The selected implementation should be documented in this file when it represents a meaningful technical decision.

---

## 9. Historical and Superseded Technical Decisions

Historical decisions are retained to explain how the technical design evolved. They are not implementation instructions.

| Previous decision or approach | Current disposition |
|---|---|
| Shared `StoreAreaDefinition` entity for branch locations | Superseded. The current Data Model uses branch-specific association locations and predefined department values. |
| `areaId` relationship on branch associations | Superseded. Use the current logical location model defined in the Data Model. |
| Earlier `ShoppingListItem` naming and data-model assumptions | Superseded. Use the current `ShoppingListEntry` model and its approved fields. |
| Earlier full-replacement shopping-list generation | Superseded. Use the merge behavior defined in Product Decisions. |
| Earlier prohibition on removing branch associations or editing shopping-list quantities | Superseded. Use the current approved product behavior. |
| Earlier location suggestion behavior based on the most recently purchased location | Superseded. Use the current purchase-time location prompt behavior. |
| Earlier milestone assumption that offline and PWA capabilities could be deferred beyond the MVP | Superseded. Offline operation and PWA installability are current MVP requirements. |
| TDR-018 cross-session Undo | Superseded by TDR-033. Recoverable pending state persists, but Undo ends on close or reload and interrupted work is finalized on startup. |
| TDR-024 broad browser compatibility matrix | Superseded in part by TDR-034. Formal targets are Chrome on Android, Safari on iPhone/iPad, and Chrome and Edge on desktop; ordinary browser access and progressive enhancement remain approved. |
| Earlier technical document's mixed `DEC` identifiers | Replaced by the `TDR` identifiers in this document. |

The current Product Decisions document contains the authoritative history of superseded product behavior. This section records only the technical and architectural implications of those changes.

---

## 10. Revisiting Technical Decisions

A technical decision should be reconsidered when:

- Implementation reveals a significant technical limitation.
- A simpler approach becomes available without compromising requirements.
- A dependency or service creates unnecessary complexity.
- A product requirement changes and invalidates an existing architectural assumption.
- Testing demonstrates that the current approach is unreliable or unsuitable.
- A browser or platform limitation requires a different implementation strategy.

When a technical decision changes:

1. Identify the existing decision and its rationale.
2. Explain why the decision must change.
3. Document the replacement decision and its consequences.
4. Mark the previous decision as superseded when its historical record is useful.
5. Update the relevant architecture, data-model, requirements, testing, or roadmap documentation.
6. Identify any implementation or migration work required by the change.

Historical decisions must not be silently rewritten.

A technical decision is not changed merely because another approach is available. The replacement must provide a meaningful improvement while continuing to satisfy approved product requirements and architectural constraints.
