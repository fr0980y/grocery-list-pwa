# Architecture and Design Decisions

This document records important product, technical, and architectural decisions made during the design of the Grocery List PWA.

Its purpose is to preserve the reasoning behind these decisions so future development does not unintentionally reverse established choices or introduce previously rejected complexity.

Decisions may be revisited when requirements change or implementation experience reveals a compelling reason to do so.

## 1. Application Architecture

### DEC-001: Feature-Oriented Project Organization

**Decision:** Organize application code by feature, supported by shared components and infrastructure.

**Rationale:**
- Keeps related functionality together.
- Makes features easier to develop and maintain independently.
- Prevents the application from becoming organized entirely around technical file types.
- Provides room for future growth without requiring a complex modular framework.

**Alternatives considered:**
- Organizing the entire application by technical layer.
- Putting all components, services, and hooks into global folders.

### DEC-002: Separate Presentation, Business Logic, Data Access, and Persistence

**Decision:** Use distinct conceptual layers for React presentation, application services, data access, and database persistence.

**Rationale:**
- Keeps business rules out of UI components.
- Makes application behavior independently testable.
- Prevents feature code from becoming tightly coupled to Dexie.js.
- Makes future changes to persistence easier.

**Alternatives considered:**
- Accessing the database directly from React components.
- Placing all application logic in hooks or components.

### DEC-003: Dexie.js for Local Persistence

**Decision:** Use IndexedDB through Dexie.js.

**Rationale:**
- Supports structured, relational-style application data.
- Provides indexed queries and database transactions.
- Supports schema versioning and migrations.
- Simplifies IndexedDB interaction without requiring a backend.
- Fits the local-first, offline-capable application design.

**Alternatives considered:**
- Browser localStorage, which is less suitable for structured relational data.
- Native IndexedDB, which requires more low-level implementation code.

### DEC-004: Dexie Live Queries for Persistent React State

**Status:** Deferred unless implementation demonstrates a genuine need.

**Decision:** Dexie React Hooks, particularly `useLiveQuery`, are not approved for Milestone 1 or the settled MVP implementation baseline.

**Rationale:**
- The application can start with narrower repository and React integration patterns.
- A live-query dependency is unnecessary until a demonstrated synchronization or UI pattern requires it.
- Keeping it deferred avoids introducing a framework integration without a concrete need.

Temporary interface state remains in React state.

### DEC-005: Zod for Runtime Validation

**Status:** Deferred unless implementation demonstrates a genuine need.

**Decision:** Zod is not approved for Milestone 1 or the settled MVP implementation baseline.

**Rationale:**
- TypeScript alone cannot validate runtime input.
- Shared validation schemas help enforce consistent application rules.
- Validation at application boundaries protects persisted data.

**Alternatives considered:**
- Relying exclusively on TypeScript types.
- Implementing separate custom validation logic throughout the application.

Use custom application or repository validation for the settled quantity and data-integrity rules. Reconsider Zod only if implementation demonstrates a concrete need.

### DEC-006: Dexie Transactions for Related Data Changes

**Decision:** Use database transactions when multiple related changes must succeed or fail together.

**Rationale:**
- Protects referential consistency.
- Prevents partially completed destructive operations.
- Is particularly important for cascading deletion and related shopping-list operations.

## 2. Application Platform and Infrastructure

### DEC-007: Static Next.js Deployment

**Decision:** Use Next.js static export hosted on Cloudflare Pages.

**Rationale:**
- Provides free static hosting.
- Avoids requiring a backend or server runtime.
- Supports the application's local-first design.
- Provides automatic deployments through GitHub integration.

**Alternatives considered:**
- Server-hosted Next.js.
- Cloudflare Workers or other backend infrastructure.

These alternatives are unnecessary for the MVP.

### DEC-008: Local-First, Offline-Capable Design

**Decision:** Local data operations must work without network access after the application loads. Offline launch/reload, service-worker caching, and installability are separate Milestone 5 behavior.

**Rationale:**
- Grocery shopping should not depend on network availability.
- Local persistence provides immediate updates.
- Eliminates backend hosting and operational costs for the MVP.
- Keeps application behavior simple and predictable.

**Trade-offs:**
- Data is tied to the browser and device.
- Clearing browser data or losing the device can result in data loss.
- Cross-device synchronization and automatic backup are unavailable.

Cloud synchronization, accounts, and backup functionality are deferred.

### DEC-009: PWA Service-Worker Selection Remains Open

**Status:** Candidate/proposed only.

**Decision:** Milestone 5 owns PWA and service-worker implementation. Serwist and a native service worker are candidates to evaluate; neither is currently approved.

**Rationale:**
- The application needs installability and offline app-shell caching.
- The implementation must remain compatible with static hosting.
- PWA infrastructure should not introduce a larger framework than necessary.

## 3. Data Modeling Decisions

### DEC-010: Global Grocery Catalog with Store-Specific Associations

**Decision:** Maintain one global GroceryItem catalog and associate items with individual StoreBranch records through StoreItemAssociation.

**Rationale:**
- Avoids duplicating grocery item definitions across stores.
- Allows one grocery item to be associated with multiple branches.
- Keeps global item properties separate from branch-specific properties.
- Supports independent shopping habits at different branches.

### DEC-011: Separate Stores from Physical Branches

**Decision:** Model a retailer and its physical locations separately.

**Rationale:**
- Different physical locations of the same retailer may have different layouts.
- Each branch maintains independent item associations and shopping lists.
- Shared retailer identity should not require duplicating branch-specific information.

### DEC-012: Shared StoreArea Definitions with Branch-Specific Ordering

**Status:** Superseded for the MVP.

**Historical Decision:** Earlier design proposed reusable StoreAreaDefinition records plus StoreBranchArea records for branch-specific configuration and ordering.

**Replacement:** Use shared predefined `StoreAreaDefinition` records only. Store area assignment belongs to `StoreItemAssociation.areaId`, with `null` representing Unassigned. The MVP does not implement branch-specific area-definition or route records and provides no custom area CRUD.

**Rationale:**
- Shared predefined departments and aisles avoid duplicating definitions across branches.
- Keeping assignment on the branch/item association preserves independent branch placement.
- Omitting branch-area-definition records keeps the MVP model and implementation small.

For the MVP, predefined areas are available across branches without requiring users to manually configure or maintain the area catalog.

Custom branch-specific area definitions and naming overrides are deferred.

### DEC-013: Global Categories and Branch-Specific Store Areas

**Decision:** GroceryItem categories are global, while StoreArea assignments are branch-specific.

**Rationale:**
- Categories describe what an item is.
- Store areas describe where an item is found at a particular location.
- The two concepts serve different purposes and should not be conflated.

### DEC-014: Separate Regular Items from Shopping-List Membership

**Decision:** StoreItemAssociation contains a branch-specific regular-item designation.

Adding or removing an item from a shopping list does not change whether it is regularly purchased at that branch.

**Rationale:**
- Regular items provide a reusable starting point for future shopping lists.
- Occasional purchases should not automatically become regular purchases.
- Removing an item from today's list should not change long-term shopping habits.

### DEC-015: Shopping Lists Belong to Physical Branches

**Decision:** Maintain one independent active shopping list per StoreBranch for the MVP.

**Rationale:**
- Switching branches should not affect another branch's list.
- Each branch has its own regular items and shopping layout.
- A separate shopping-session or named-list system is unnecessary for the initial application.

The database enforces at most one ShoppingList per branch with a unique `branchId` index.

### DEC-016: Hard Deletion with Cascade Cleanup

**Decision:** Use hard deletion for grocery items, store associations, branches, and stores, with appropriate cleanup of dependent records.

**Rationale:**
- Avoids orphaned records and inconsistent references.
- Keeps the MVP data model straightforward.
- Historical recovery and archival functionality are not required initially.

Deleting a global GroceryItem removes its branch associations and shopping-list entries. Deleting a branch removes its branch-specific data but does not affect global grocery definitions or other branches.

Soft deletion, archives, and historical shopping records are deferred.

## 4. Shopping Behavior Decisions

### DEC-017: Generate Lists from Regular Items by Replacement

**Decision:** Generating a shopping list from regular items completely replaces the branch's existing list.

The operation requires confirmation when replacing an existing list.

**Rationale:**
- Provides predictable behavior.
- Avoids ambiguity about which existing entries or checked states should be preserved.
- Keeps initial list-generation logic simple.

**Deferred enhancement:** Offer a choice between replacing the list and merging regular items into it.

### DEC-018: Shopping-List Quantities Are Independent of Catalog Defaults

**Decision:** GroceryItem stores default quantity and unit. ShoppingListItem stores its own quantity and unit, initialized from the default when added or generated.

**Rationale:**
- Allows shopping-list quantities to differ from normal purchasing quantities.
- Prevents temporary shopping changes from modifying catalog defaults.
- Keeps quantities and units structured rather than storing them as combined text.

Quantities must be finite numbers greater than zero and support at most two decimal places. Values with more than two decimal places must be rejected, not silently rounded. Units are optional free-text strings. Unit conversion and a predefined unit catalog are outside the MVP scope, and no arbitrary unit-length limit is a product requirement.

### DEC-019: Learn Shopping Order from Check-Off Activity

**Status:** Split: current-trip sequencing is established; route learning is deferred.

**Current-trip decision:** Use `ShoppingList.nextPurchasedSequence` and `ShoppingListItem.purchasedSequence` to order purchased items chronologically within their area.

Purchased items appear before unpurchased items within an area. Unpurchased items retain independent relative order. A sequence starts at `1`, increments only on an unchecked-to-checked transaction, is not decremented or reused for the list instance, and is unchanged by repeated check actions or uncheck actions.

**Deferred future-list behavior:** Learned preferred item and area ordering, route aggregation, and supporting schema are Milestone 4 work. The exact algorithm, default transition, and persistence model remain unresolved.

The current-trip sequence is presentation state and must not be confused with future route-learning preferences.

### DEC-020: Progressive StoreArea Assignment

**Status:** Future UX decision; not implemented in Milestone 1.

**Decision:** When implemented, if a user checks off an item without a known StoreArea, the application may suggest the area of the most recently purchased item.

The user must confirm or select an alternative before the assignment is saved.

**Rationale:**
- Items are often purchased in groups within the same area.
- Recent purchase activity provides a useful contextual suggestion.
- Requiring confirmation avoids silently assigning incorrect locations.

Assignments will be saved to the branch-specific StoreItemAssociation.areaId. `areaId: null` remains Unassigned.

### DEC-021: No Item Removal or Quantity Adjustment During Shopping

**Status:** Superseded for Milestone 1 quantity editing.

**Historical decision:** The shopping experience would not allow item removal or quantity adjustment.

**Replacement:** Milestone 1 requires independent entry quantity and unit editing, while full item removal and catalog workflows remain milestone-bounded. Final shopping UX may keep edit controls separate from the primary check-off action.

**Rationale:**
- Keeps the shopping interface fast and uncluttered.
- Avoids unnecessary interactions while shopping.
- Catalog and store-management screens remain responsible for editing item information.

Users can leave an item unchecked if it is not needed.

### DEC-022: Timestamp Representation

**Decision:** Store all timestamp fields as JavaScript `number` values containing Unix milliseconds.

**Rationale:**
- Unix milliseconds provide an unambiguous numeric representation.
- JavaScript number values work directly with the application's TypeScript and IndexedDB model.
- A consistent timestamp representation avoids mixing date strings and alternative timestamp formats across entities.

## 5. Scope and Deferred Enhancements

The following capabilities are deliberately outside the MVP unless implementation reveals that one is essential:

- User accounts and authentication.
- Cloud synchronization and multi-device support.
- Automated data backups and restoration.
- Multiple named shopping lists per branch.
- Shopping history and archived lists.
- Manual item and area sorting.
- Custom user-defined grocery categories.
- Custom branch-specific StoreArea definitions and naming overrides.
- Advanced autocomplete ranking based on frequency and recency.
- Shopping-list merge generation.
- Unit conversion.
- Pricing, budgeting, and price comparisons.
- Advanced shopping-order learning algorithms.

These are potential future enhancements, not commitments to implement.

## 6. Revisiting Decisions

Decisions should be reconsidered when:

- A new requirement makes the current approach inadequate.
- Implementation reveals a significant technical limitation.
- A simpler approach becomes available without compromising the product.
- User feedback demonstrates that an existing behavior is undesirable.

When a decision changes, update this document and the relevant requirements, data-model, UX, or architecture documentation so they remain consistent.
