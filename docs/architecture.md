# Application Architecture

## 1. Overview

The Grocery List PWA uses a feature-oriented architecture with clear separation between the user interface, application business logic, data access, and persistence.

The architecture should support:

- Offline operation and local-first data persistence.
- Maintainable feature development as the application grows.
- Clear separation between global grocery data and branch-specific information.
- Testable business logic independent of React components.
- Incremental development without unnecessary abstractions or infrastructure.

The application will use Next.js with static export and run entirely in the browser. No backend, authentication, or hosted database is required for the MVP.

## 2. Technology Stack

| Area | Technology |
|---|---|
| Framework | Next.js 16.4.6 |
| UI | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Local database | IndexedDB |
| Database wrapper | Dexie.js |
| Database-to-React integration | Deferred: Dexie React Hooks (`useLiveQuery`) unless a demonstrated need arises |
| Runtime validation | Deferred: Zod unless implementation demonstrates a genuine need |
| Unit testing | Vitest |
| IndexedDB integration testing | Fake IndexedDB |
| Component testing | React Testing Library with jsdom when needed |
| End-to-end testing | Playwright deferred |
| PWA / Service Worker | Deferred to Milestone 5; implementation remains to be selected |
| Hosting | Cloudflare Pages |
| Build output | Next.js static export |

Dependencies should be introduced only when they provide clear value to the application.

## 3. Project Organization

Use a feature-oriented folder structure:

```text
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   └── ...
├── features/
│   ├── shopping/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── services/
│   └── stores/
│       ├── components/
│       ├── hooks/
│       └── services/
├── db/
│   ├── grocery-database.ts
│   ├── migrations.ts
│   ├── seed.ts
│   └── repositories/
├── domain/
│   ├── shopping-list.ts
│   └── types.ts
├── components/
│   ├── ui/
│   └── layout/
└── lib/
    └── utilities/
```

### Responsibilities

**`app/`**

Contains Next.js routes, pages, and layouts. These files should primarily compose feature components and establish the application shell rather than contain business logic.

**`features/`**

Contains functionality organized by application domain.

Each feature may contain:

- `components/` — Feature-specific React components.
- `hooks/` — Feature-specific React hooks.
- `services/` — Application operations and business rules.

Features should use shared infrastructure through defined interfaces rather than depend on the internal implementation details of other features.

**`db/`**

Contains the Dexie database class, typed table declarations, explicit schema versions and migrations, seed helpers, and narrow repository modules. Browser-specific database initialization belongs behind client-side boundaries.

**`domain/`**

Contains pure domain types and shopping transitions that do not depend on React or Dexie. In particular, it should contain entry default copying and purchased-sequence transition rules.

**`components/`**

Contains reusable UI components and application-wide layout components that are not specific to one feature.

**`lib/`**

Contains shared infrastructure and utilities, including database configuration, persistence implementation, and other cross-feature services.

**`types/`**

Contains shared TypeScript types when they genuinely apply across multiple features. Feature-specific types should generally remain with their respective features.

## 4. Application Layers

The application follows four conceptual layers:

1. Presentation — React components and hooks.
2. Application — Feature services implementing business operations and rules.
3. Data access — Repository-style operations that expose application-oriented data access.
4. Persistence — Dexie.js and IndexedDB.

The intended dependency direction is:

```text
React Components / Hooks
          |
          v
Application Services
          |
          v
Data Access Layer
          |
          v
Dexie.js / IndexedDB
```

### Presentation Layer

React components are responsible for displaying information and collecting user input.

They should not contain complex business rules, coordinate multi-table database operations, or directly manipulate database records in ways that bypass application rules.

### Application Services

Services implement application behavior independently of the UI.

Examples include:

- Generating a shopping list from regular items.
- Adding an item to a shopping list.
- Checking off an item and updating shopping progress.
- Assigning a predefined StoreArea to a StoreItemAssociation.
- Deleting a GroceryItem and cleaning up dependent records.
- Creating and managing stores and branches.

Services should coordinate related operations and transactions when necessary.

Keep services as ordinary TypeScript modules. Do not introduce an elaborate service framework or dependency injection system without a demonstrated need.

### Data Access Layer

The data access layer provides application-oriented access to persisted data.

It isolates feature services from Dexie's specific APIs and database implementation details.

This makes it easier to maintain the application and potentially change persistence technologies in the future.

### Persistence Layer

Dexie.js provides the IndexedDB interface.

Database definitions, table configuration, indexes, and schema versions belong in the persistence layer.

Related operations that must succeed or fail together should use IndexedDB transactions through Dexie.

## 5. Data Management and React State

Persistent application data belongs in IndexedDB.

Dexie React Hooks, particularly `useLiveQuery`, are deferred unless implementation demonstrates a genuine need. Do not add Dexie React Hooks or make them a Milestone 1 dependency.

Persistent reads and UI updates may use repository methods and ordinary React state or other demonstrated patterns until live-query integration is justified.

For example:

1. The user checks off a grocery item.
2. The shopping repository runs a read-write Dexie transaction.
3. The transaction validates the shopping-list and entry relationship, assigns the list-scoped purchase sequence, and persists the change.
4. The UI refreshes through the selected non-live-query integration pattern.
5. React renders the updated shopping list.

Avoid maintaining separate React state copies of persistent records.

React state should primarily manage temporary interface state, such as:

- Open menus and dialogs.
- Expanded or collapsed sections.
- Current selections that have not yet been saved.
- Temporary form input and validation feedback.

React Context may be introduced when genuinely useful for shared application-level state, but should not be used as a substitute for the persistent database.

## 6. Database and Validation

### Database Schema

The Dexie database definition should be maintained separately from database initialization and application startup logic.

Database schema changes must use Dexie's versioning and migration mechanisms.

The database should be designed around the entities and relationships defined in `data-model.md`.

### Runtime Validation

TypeScript provides compile-time type checking, but it does not validate data at runtime.

Zod is deferred rather than an approved dependency. Validate runtime constraints through small application or repository rules until a demonstrated need justifies Zod or another validation package.

Validation should cover relevant constraints such as:

- Required names and identifiers.
- Valid relationships between records.
- Finite quantities greater than zero.
- Quantities with no more than two decimal places; reject excess precision rather than rounding.
- Optional free-text units with no predefined catalog, conversion behavior, or arbitrary character limit.
- Valid references to stores, branches, areas, and grocery items.

Keep validation close to the relevant feature or repository and avoid duplicating rules across components and services.

### Transactions and Data Integrity

Use database transactions when an operation modifies multiple related records that must remain consistent.

Examples include:

- Deleting a GroceryItem and its StoreItemAssociation records and ShoppingListItem entries.
- Deleting a StoreBranch and its branch-specific data.
- Updating an item's branch association and related shopping-list information.

The application should not leave partially completed operations or silently discard changes.

## 7. Application Initialization

The application must initialize browser-dependent infrastructure before presenting the interactive shopping experience.

### Root Layout

Keep the Next.js root layout lightweight.

It should establish the application shell and provide the necessary client-side infrastructure boundary without placing browser-only logic in server-rendered code.

### Client-Side Initialization

A client-side provider or equivalent initialization boundary will:

1. Open the Dexie database.
2. Perform any required first-run initialization.
3. Ensure default catalog data and required initial records exist.
4. Expose database readiness to the application.

The shopping interface should not attempt to query or modify the database before initialization completes.

Display an appropriate loading state while initialization is in progress, and provide a useful error state if initialization fails.

### First-Run Data

Initial catalog definitions should be created automatically when the application is first initialized.

Initialization must be safe to run more than once without creating duplicate default records.

Database schema definitions and version upgrades must remain separate from this first-run application data initialization.

## 8. Offline and PWA Architecture
The application is local-first, but offline behavior is milestone-specific.

After the application has loaded, core shopping data operations must work without network access. Offline app launch/reload, service-worker caching, installability, and worker updates belong to Milestone 5.

### Local Persistence

Dexie.js stores application data in IndexedDB.

Shopping-list changes, check-off state, item assignments, and other supported operations are persisted automatically.

The application must not depend on a network request to perform normal shopping operations.

### App Shell Caching

Milestone 5 owns service-worker selection and app-shell caching.

Serwist remains a compatibility candidate, not an approved implementation decision. A native service worker or another solution may be selected if it fits the exact Next.js static-export setup with less risk.

The PWA implementation must remain compatible with the existing Next.js static export and Cloudflare Pages deployment.

### Limitations

Application data is stored locally in the browser.

Clearing browser data, losing the device, or using a different browser or device can result in data loss or unavailable data.

Cloud synchronization, accounts, and automated backups are outside the MVP scope.

## 9. Error Handling

Errors should be handled at the appropriate application boundary.

- Validate user input before persistence.
- Handle database failures without silently losing user changes.
- Use transactions for related operations.
- Provide understandable feedback when an operation fails.
- Keep technical error details available for debugging.
- Avoid exposing raw database or implementation errors directly to users.

Do not introduce a global error-handling framework unless the application's needs justify it.

## 10. Testing Strategy

Testing will be introduced alongside feature development rather than building a large testing infrastructure before application functionality exists.

### Unit Tests — Vitest

Vitest is an approved test runner for business logic and services.

Prioritize tests for:

- Shopping-list generation.
- Shopping progress and ordering.
- StoreArea suggestion behavior.
- Quantity and unit validation.
- Deletion and cascade cleanup.
- Branch-specific data isolation.

### Component Tests — React Testing Library

Use React Testing Library for important component behavior and user interactions.

Examples include:

- Checking and unchecking shopping-list items.
- Expanding and collapsing areas.
- Adding items.
- Editing item details.
- Confirming destructive operations.

### IndexedDB and Component Tests

Use Fake IndexedDB for Dexie repository integration tests. Use React Testing Library with jsdom only if components are introduced and component behavior warrants a test.

Milestone 1 tests disconnected IndexedDB read/write operations after the application fixture has loaded online, then reconnecting and reloading to verify persisted data. Offline application launch/reload is deferred to Milestone 5. Playwright remains deferred.

## 11. Architecture Guidelines

The following principles should guide future implementation:

1. Keep business rules out of React components.
2. Keep persistent data in Dexie rather than duplicating it in React state.
3. Keep Dexie-specific details behind the data access layer.
4. Keep feature boundaries clear without creating unnecessary abstraction.
5. Use transactions for operations that must maintain related data consistency.
6. Validate data at application boundaries with small application or repository rules; Zod remains deferred unless a demonstrated need arises.
7. Keep database schema definitions separate from initialization.
8. Keep browser-only functionality in Client Components.
9. Preserve static-export compatibility and local-first operation.
10. Introduce dependencies and architectural complexity only when they solve a demonstrated problem.

The architecture should evolve with the application. Prefer the simplest implementation that preserves these boundaries and supports the agreed product requirements.
