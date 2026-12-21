# Grocery List PWA — Milestone 1 Implementation Plan

**Status:** Approved planning baseline
**Target location:** `docs/milestones/milestone-1.md`
**Milestone:** 1 — Persistence and Domain Foundation

---

## 1. Purpose and authority

This document translates the approved Milestone 1 scope into an implementation plan with defined phases, deliverables, verification activities, and completion criteria.

It governs the sequencing and verification of Milestone 1 implementation. It does not replace the project's authoritative product, design, architecture, data-model, or technical-decision documents.

The following documents remain authoritative within their respective areas:

| Document | Authority |
|---|---|
| `docs/product/requirements.md` | Product requirements and expected behavior |
| `docs/product/decisions.md` | Approved product decisions and deferrals |
| `docs/product/roadmap.md` | Milestone sequencing, boundaries, and completion criteria |
| `docs/design/user-experience.md` | User experience and interaction behavior |
| `docs/architecture/architecture.md` | Application and architectural structure |
| `docs/architecture/data-model.md` | Entities, attributes, relationships, and domain rules |
| `docs/architecture/technical-decisions.md` | Approved technical decisions |

If an implementation detail in this plan conflicts with an authoritative document, the authoritative document takes precedence. Resolve material conflicts before implementing the affected behavior.

This plan does not independently authorize implementation, dependency installation, or consequential repository operations. Those actions remain subject to the project's approval workflow.

## 2. Milestone goal

Establish the reliable local data foundation and core domain behavior required by subsequent milestones.

At completion, the application must be able to:

- Initialize and use a local IndexedDB database through Dexie.js.
- Represent the six initial domain entities and their approved relationships.
- Create, retrieve, and update core records.
- Perform foundational shopping-list operations.
- Preserve data across application reloads and browser sessions.
- Enforce important domain validation and relationship-integrity rules.
- Perform related multi-record operations atomically.
- Establish a controlled database versioning and migration foundation.
- Verify the behavior through automated tests.

The milestone is primarily a domain and persistence foundation. It does not deliver the complete user-facing application workflows.

## 3. Scope

### 3.1 Core entities

The initial database must support these six entities:

1. `Store`
2. `StoreBranch`
3. `GroceryItem`
4. `StoreItemAssociation`
5. `ShoppingList`
6. `ShoppingListEntry`

Their attributes, relationships, and domain rules must follow `docs/architecture/data-model.md`.

The initial implementation must not reintroduce obsolete structures such as the former shared `StoreAreaDefinition` and `areaId` model.

### 3.2 Foundational operations

Implement the domain and persistence operations needed to demonstrate the approved model.

**Records and relationships**

- Create and retrieve stores.
- Create and retrieve branches belonging to stores.
- Create and retrieve global grocery catalog items.
- Create and retrieve branch-specific grocery-item associations.
- Create and retrieve the independent shopping list belonging to a branch.
- Create and retrieve shopping-list entries.
- Update applicable records.
- Implement the specific relationship-aware deletion operations required by the foundational domain behavior.

This does not require complete user-facing lifecycle or cascade-deletion workflows. Those are implemented in the milestones that introduce the corresponding management interfaces and interactions.

Deletion operations implemented in this milestone must not be generic, unrestricted record removals. Their allowed behavior and relationship effects must follow the authoritative data model. Where a deletion would invalidate an existing relationship, the operation must either handle the related records atomically according to approved domain rules or reject the operation. Do not invent cascade behavior that has not been approved.

**Shopping-list operations**

- Add an item to a branch's shopping list.
- Edit an entry's quantity independently of its unit.
- Edit an entry's unit independently of its quantity.
- Check and uncheck an entry.
- Maintain the approved purchase-sequence behavior.
- Remove an entry.
- Retrieve the independent list belonging to a branch.

**Domain rules**

- Each store may have multiple branches.
- Each branch has its own independent shopping list.
- Grocery items are global catalog records.
- Store-item associations hold branch-specific location and regular-item information.
- Shopping-list quantities and units are independent of catalog defaults.
- Quantity and unit are independently optional.
- Any supplied quantity must be finite, greater than zero, and have no more than two decimal places.
- Purchase state and purchase sequence must follow the approved data-model rules.
- Invalid relationships and duplicate records must be rejected.
- Related multi-record operations must succeed or fail as a unit.

### 3.3 Explicit exclusions

The following are outside Milestone 1:

| Excluded work | Planned milestone or disposition |
|---|---|
| Complete application shell and navigation | Milestone 2 |
| Store and branch management interfaces | Milestone 2 |
| AppSettings and theme/Undo preference persistence | Milestone 2 |
| Grocery catalog management interface | Milestone 3 |
| Branch-specific item management interface | Milestone 3 |
| Complete shopping screen and shopping workflows | Milestone 4 |
| Full Undo lifecycle and deferred-deletion behavior | Milestone 4 |
| Current-trip route history | Milestone 4 |
| PWA installation and offline app-shell launch | Milestone 5 |
| Service-worker lifecycle and update workflow | Milestone 5 |
| Cloud services, accounts, synchronization, and backend | Excluded from MVP |
| Advanced multi-tab synchronization | Excluded from MVP |
| Manual backup and restore | Post-MVP |

Milestone 1 must not expand into these areas merely because foundational code could be designed to accommodate them.

## 4. Technical implementation baseline

The following approach reflects the technical decisions approved during planning. These are implementation constraints, not permission to introduce unrelated dependencies or infrastructure.

### 4.1 Persistence

- Use Dexie.js as the application's IndexedDB abstraction.
- Maintain one centralized database definition.
- Keep database access and persistence concerns separate from UI components.
- Use Dexie transactions for related changes that must succeed or fail together.
- Do not introduce a remote database, account system, or synchronization service.

### 4.2 Database schema and indexes

Create tables for the six core entities, with string IDs as primary keys.

The following indexes are the proposed starting point:

| Table | Proposed indexes |
|---|---|
| `stores` | Primary key; unique normalized store name |
| `storeBranches` | Primary key; `storeId`; unique `[storeId+normalizedName]` |
| `groceryItems` | Primary key; unique normalized grocery-item name |
| `storeItemAssociations` | Primary key; `storeBranchId`; `groceryItemId`; unique `[storeBranchId+groceryItemId]` |
| `shoppingLists` | Primary key; unique `storeBranchId` |
| `shoppingListEntries` | Primary key; `shoppingListId`; `groceryItemId`; unique `[shoppingListId+groceryItemId]` |

These indexes are a proposed physical implementation of the approved logical relationships and uniqueness rules, not an independently approved final schema. Verify the exact fields, uniqueness constraints, and lookup requirements against the authoritative data model before implementing them. Add indexes only where required by those rules or justified by actual query patterns.

IndexedDB does not provide relational foreign-key enforcement. The application must therefore validate relationships and use transactions to preserve referential integrity. An index can enforce applicable uniqueness constraints, but it does not replace domain-level relationship validation.

### 4.3 IDs and timestamps

- Use browser-compatible `crypto.randomUUID()` through a centralized ID-generation helper.
- Use Unix timestamps in milliseconds.
- Centralize timestamp creation so the convention is consistent.
- Keep ID and timestamp generation independently testable.

### 4.4 Name normalization and uniqueness

Use a centralized normalization helper for names that require case-insensitive uniqueness.

The approved baseline is to trim leading and trailing whitespace and normalize capitalization for comparison.

Apply the appropriate uniqueness scope:

- Store names: globally unique.
- Grocery-item names: globally unique.
- Branch names: unique within their parent store.

Do not use display-name formatting as a substitute for normalized uniqueness. Preserve the intended user-facing name separately from its comparison value.

If implementation reveals a need for additional normalization behavior, document and resolve it before relying on that behavior. Do not silently introduce different normalization rules in different parts of the application.

### 4.5 Location representation

Use a TypeScript discriminated union for the approved location model, representing:

- Aisle
- Department
- Unassigned

The implementation must follow the current data-model definitions and must not use the obsolete shared area-definition model.

### 4.6 Categories and departments

Use static TypeScript constants for the approved predefined categories and departments.

Do not create database tables or management functionality for custom categories or departments. Custom management is outside the MVP.

### 4.7 Runtime validation

Implement focused, reusable validation for domain inputs and relationships.

At minimum, validation must cover:

- Required names and normalized uniqueness.
- Valid parent-child relationships.
- Valid quantity values.
- Valid location representations.
- Valid shopping-list entry relationships.
- Applicable optional fields and their independent behavior.

Do not introduce a general-purpose validation dependency such as Zod for this milestone. Use straightforward TypeScript and reusable domain validation functions unless an approved technical decision changes that approach.

Validation must be applied at the domain-operation boundary, not left solely to UI forms. Persistence operations must not be able to bypass essential integrity rules through an alternate code path.

### 4.8 Database initialization and migrations

- Keep database initialization centralized.
- Do not access browser-only APIs during server rendering or static generation.
- Ensure database-dependent functionality waits for successful initialization.
- Establish a centralized, versioned Dexie schema.
- Provide a controlled foundation for future schema migrations.
- Preserve existing user data when initialization or migration fails.
- Never silently delete, reset, or recreate a database as a recovery shortcut.

A failed schema upgrade or initialization must be surfaced as an error without treating destructive recovery as an acceptable fallback. Where an upgrade is unsuccessful, the existing database must remain recoverable rather than being silently replaced.

Milestone 1 establishes the migration mechanism and its initial version. It does not need to implement hypothetical future migrations for features that have not yet been designed.

### 4.9 Application and test boundaries

Keep the domain and persistence layers independently testable.

The database layer must not depend on React components. UI components must not become the owners of database integrity rules.

Use the existing project test infrastructure where it is present and valid:

- Vitest
- Fake IndexedDB

Verify the current dependencies, scripts, and configuration before changing them. Reuse working infrastructure rather than reinstalling or duplicating it.

Do not add React Testing Library or Playwright solely to complete Milestone 1. Component-level and end-to-end testing can be introduced when later milestones provide meaningful UI workflows to test.

## 5. Implementation phases

The milestone is divided into five phases. Each phase should produce a reviewable, independently verifiable increment.

### Phase 1 — Domain contracts and foundations

**Goal:** Establish the domain types, shared rules, and foundational utilities before implementing persistence.

**Deliverables**

- TypeScript definitions for the six core entities.
- Approved location union.
- Static category and department constants.
- Reusable domain validation functions.
- Name normalization helper.
- Centralized ID-generation helper.
- Timestamp utility.
- Focused unit tests for domain utilities and validation.

**Verification**

- Types reflect the authoritative data model.
- Invalid quantities are rejected.
- Required names and uniqueness rules are handled consistently.
- Location values conform to the approved model.
- ID and timestamp utilities behave as expected.
- Domain tests run independently of IndexedDB.

**Phase completion:** The core domain contracts and reusable rules are defined and covered by focused tests.

### Phase 2 — Dexie database and schema

**Goal:** Establish the centralized local database and its initial schema.

**Deliverables**

- Dexie dependency, using the approved package and version appropriate to the existing project.
- Centralized database module.
- Six initial table definitions and indexes.
- Versioned schema definition.
- Browser-safe database initialization.
- Database readiness and initialization-error handling.
- Initial migration foundation.
- Database-focused tests using Fake IndexedDB.

**Verification**

- The database initializes successfully in a browser-compatible environment.
- The schema and indexes enforce the intended constraints.
- Initialization does not access browser APIs during server rendering or static generation.
- Database initialization failures are reported without silently discarding data.
- Database tests can create and inspect records through the actual Dexie implementation.

**Phase completion:** The database can be initialized and used safely, and its initial schema is verified.

### Phase 3 — Repositories and core operations

**Goal:** Implement the foundational persistence operations for the domain entities.

**Deliverables**

- Appropriate repository or domain-operation modules.
- Create, retrieve, and update operations for applicable entities.
- Branch and independent shopping-list creation/retrieval.
- Branch-specific association operations.
- Shopping-list entry creation and retrieval.
- Quantity and unit editing operations.
- Entry removal operation.
- Tests for normal operations and invalid inputs.

**Verification**

- Records persist and can be retrieved.
- A branch has its own independent shopping list.
- The same global grocery item can be associated with different branches.
- Duplicate associations and duplicate entries are rejected.
- Quantity and unit can be changed independently, including clearing either optional value.
- Invalid relationships are rejected.

**Phase completion:** The foundational domain operations work through the database layer and are covered by automated tests.

### Phase 4 — Transactional integrity

**Goal:** Ensure related operations preserve the approved data relationships and cannot leave partial changes.

**Deliverables**

- Transaction-safe branch and shopping-list creation.
- Transaction-safe association and entry operations where multiple records are affected.
- Purchase and unpurchase operations that preserve the approved sequence rules.
- Safe sequence allocation and updates, following the authoritative data-model attributes and behavior.
- Relationship validation for shopping-list entries.
- Relationship-aware deletion behavior required by the foundational domain operations.
- Failure-path tests demonstrating transaction rollback.

**Integrity requirements**

Every active `ShoppingListEntry` must:

- Reference an existing `GroceryItem`.
- Belong to an existing `ShoppingList`.
- Have exactly one matching `StoreItemAssociation` in the branch that owns that shopping list.

The matching association is determined through the shopping list's owning branch and the associated grocery item. This is an application-enforced domain invariant; it is not a relational foreign-key constraint supplied by IndexedDB.

Related creation and deletion operations must preserve this rule atomically.

In particular:

- Creating a branch and its independent list must not leave only one of those records behind.
- Creating an association and a corresponding list entry as one operation must not leave an inconsistent partial result.
- Adding an entry must not succeed unless its required branch association exists.
- Purchase-state changes and their sequence metadata must remain consistent.
- Checking and unchecking entries must preserve the approved purchase-ordering behavior.
- Removing related records must not leave an active entry without its required association.
- Transaction failures must not be reported as successful operations.

The implementation must follow the approved purchase-sequence semantics in the data model. It must not assume a particular counter, allocation strategy, or field name unless that representation is defined there or separately approved.

Full user-facing cascade workflows and the deferred Undo lifecycle remain outside this milestone. The foundational operations must nevertheless preserve integrity when records are changed or removed. If an operation cannot safely complete within the approved scope, it must reject the operation rather than leave invalid data.

**Verification**

- Transactions commit all intended changes together.
- Injected failures demonstrate rollback of related changes.
- Purchase sequence behavior matches the approved data-model rules.
- No tested operation leaves orphaned or invalid active-list relationships.
- Tests cover both successful and failed transaction paths.

**Phase completion:** The core multi-record operations preserve the approved integrity rules under normal and failure conditions.

### Phase 5 — Integrated verification and documentation

**Goal:** Verify the complete Milestone 1 foundation and reconcile the documentation with the implementation.

**Deliverables**

- Integrated domain and persistence test coverage.
- Migration/versioning foundation verification.
- Data-integrity and transaction verification.
- Updated documentation where implementation details were resolved.
- Updated implementation status, if the project uses a milestone status record.

**Verification**

- Core operations work together across all six entities.
- Data persists across application reloads and browser sessions.
- Independent branch lists behave correctly.
- Validation and uniqueness rules are enforced.
- Transaction rollback is demonstrated by tests.
- Existing data is not silently reset or discarded.
- Automated tests pass.
- Linting passes.
- Production build passes.

**Phase completion:** All Milestone 1 acceptance criteria are satisfied, the implementation has passed independent QA and code review, and documentation accurately reflects the delivered foundation.

## 6. Intended source organization

The following is a proposed organizational direction, not a requirement to create empty directories or force an unnecessary abstraction.

A reasonable starting point is:

```text
src/
  features/
    stores/
    branches/
    grocery-catalog/
    branch-items/
    shopping/
  shared/
    domain/
    persistence/
```

Possible responsibilities:

- `shared/domain/`: shared entity types, validation, normalization, IDs, timestamps, and domain-level constants.
- `shared/persistence/`: Dexie database definition, schema, initialization, and shared persistence infrastructure.
- `features/`: domain operations and repositories organized around their relevant capabilities.

The exact file and folder layout should follow the existing repository conventions and the actual implementation needs.

Do not create empty feature directories simply to match this diagram. Avoid unnecessary abstraction, duplicate models, and premature UI-oriented structure.

## 7. Milestone acceptance criteria

Milestone 1 is complete only when all applicable criteria below have been satisfied.

### Database and persistence

- [ ] Dexie is used as the centralized IndexedDB abstraction.
- [ ] The initial schema represents all six approved entities.
- [ ] Required primary keys and indexes are implemented.
- [ ] Database initialization is browser-safe.
- [ ] Database readiness is handled before dependent functionality is used.
- [ ] Data persists across reloads and browser sessions.
- [ ] Schema versioning and migration foundations are established.
- [ ] Initialization and migration failures do not silently reset or discard data.

### Domain behavior

- [ ] Entity types and relationships match the authoritative data model.
- [ ] Core records can be created, retrieved, and updated.
- [ ] Required deletion operations preserve relationship integrity.
- [ ] Branches have independent shopping lists.
- [ ] Global grocery items can be associated with multiple branches.
- [ ] Branch-specific information remains on the association rather than the global item.
- [ ] Quantity and unit are independently optional and editable.
- [ ] Invalid quantities are rejected.
- [ ] Name uniqueness follows the approved scope and normalization rules.
- [ ] Duplicate associations and shopping-list entries are prevented.
- [ ] Purchase state and purchase sequence follow the approved rules.

### Transactional integrity

- [ ] Related multi-record operations use appropriate Dexie transactions.
- [ ] Shopping-list entries reference valid grocery items and matching branch associations.
- [ ] Branch/list creation is atomic.
- [ ] Related association and entry operations are atomic when they form one logical operation.
- [ ] Purchase metadata remains consistent.
- [ ] Failure paths demonstrate transaction rollback.
- [ ] No tested operation leaves partial or orphaned records.

### Quality and verification

- [ ] Automated tests cover the important domain rules.
- [ ] Database tests use Fake IndexedDB.
- [ ] Existing test infrastructure is reused where valid.
- [ ] Automated tests pass.
- [ ] Linting passes.
- [ ] Production build passes.
- [ ] Independent QA has reviewed the milestone.
- [ ] Independent code review has been completed.
- [ ] Documentation reflects the actual implementation.

## 8. Implementation workflow and controls

Implementation must follow the project's AI-SDT workflow and the instructions in `AGENTS.md`.

Before implementation:

1. Verify the current Git status and preserve existing user changes.
2. Inspect the current dependencies, scripts, configuration, source files, and tests.
3. Review the applicable Next.js 16 documentation in the installed `node_modules/next/dist/docs/` before changing framework-specific code.
4. Confirm the approved technical decisions and this implementation plan.
5. Identify the smallest independently verifiable next implementation step.

During implementation:

- Work in small, reviewable increments.
- Run relevant tests after each meaningful change.
- Do not silently change product behavior or authoritative data-model rules.
- Do not add dependencies or infrastructure without the required approval.
- Do not expand the milestone into later milestone functionality.
- Document material implementation decisions and update authoritative documents when necessary.
- Preserve unrelated user changes.
- Do not treat an approved plan as authorization for consequential Git or deployment operations.

At phase and milestone boundaries:

- Verify the phase deliverables and acceptance criteria.
- Obtain the required QA and independent code-review results.
- Address review findings before proceeding.
- Record unresolved issues explicitly rather than silently accepting them.

## 9. Dependencies, risks, and deferred questions

### Dependencies

Milestone 1 depends on:

- Approved product requirements and relevant product decisions.
- Approved architecture and data-model direction.
- Approved technical decisions.
- A verified repository baseline and working development environment.

Dexie is the approved database dependency for this milestone. Existing test infrastructure should be retained and reused where appropriate.

### Principal risks

| Risk | Mitigation |
|---|---|
| Database initialization occurs during server rendering | Centralize initialization and test browser/server boundaries |
| Invalid relationships enter the database | Validate relationships in domain operations and use transactions |
| Related changes partially succeed | Use Dexie transactions and test rollback behavior |
| Normalized uniqueness differs across operations | Centralize name normalization and apply it consistently |
| Schema changes discard existing data | Use controlled versioning and preserve data on migration failure |
| Persistence logic becomes coupled to UI | Keep domain and persistence layers independently testable |
| Scope expands into later milestones | Enforce explicit exclusions and update authoritative documents before approved scope changes |

### Deferred technical questions

Some implementation details do not need to be settled before the first phase. Resolve them when the relevant implementation step requires them, and record material decisions appropriately.

Examples include:

- Exact repository and module boundaries.
- Any additional indexes justified by actual query patterns.
- The precise internal representation of purchase-sequence allocation, consistent with the approved data model.
- Detailed migration and recovery behavior for future schema changes.
- Database reactivity requirements when the application UI is introduced.
- Undo persistence and pending-deletion representation.
- Route-history representation.
- Multi-tab coordination and fallback behavior.

Do not implement deferred functionality merely to resolve these questions early. A deferred question must not be used to postpone a decision that is necessary for the current phase; resolve that decision at the point it becomes necessary and record it appropriately.

## 10. Completion and handoff

Milestone 1 is complete when:

1. All acceptance criteria in this document are satisfied.
2. Automated tests, linting, and production build pass.
3. QA and independent code review have been completed.
4. No unresolved data-integrity issue remains.
5. Implementation documentation accurately reflects the delivered behavior.
6. Any remaining limitations or follow-up work are explicitly recorded.

The completed foundation becomes the dependency for Milestone 2.

Milestone 2 will introduce the application shell, store and branch management workflows, and the persisted `AppSettings` record, including theme and Undo-duration preferences. Those additions must use controlled schema evolution and preserve existing Milestone 1 data.

Completing this plan does not itself mean that Milestone 1 implementation has started or that the milestone is complete. Those statuses must reflect verified repository work.
