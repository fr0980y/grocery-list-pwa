# Code Documentation Standard

## 1. Purpose

This standard establishes expectations for documenting source code in projects using the AI-SDT framework.

Code documentation should make software understandable, maintainable, and safe to modify by both human developers and AI agents.

Documentation should communicate purpose, responsibilities, contracts, assumptions, important decisions, and behavior that cannot be readily inferred from the code itself.

**Guiding principle: Document what someone needs to understand, use, maintain, or safely change the code. Do not narrate what the code already makes obvious.**

The goal is clarity, not maximum comment coverage.

## 2. General Requirements

Code documentation must:

- Be accurate and reflect actual implementation behavior.
- Explain intent, purpose, contracts, constraints, and non-obvious decisions.
- Use concise, specific language.
- Follow the documentation conventions appropriate to the project's programming language and technologies.
- Be maintained alongside the code it describes.
- Avoid unnecessary repetition and commentary that merely restates implementation details.
- Preserve the distinction between actual implementation behavior and approved requirements, acceptance criteria, and architectural decisions.

Documentation is part of implementation quality and should be considered during development, testing, and code review.

When implementation behavior conflicts with approved requirements or decisions, report the discrepancy clearly. Do not conceal the conflict by changing documentation to make unintended implementation behavior appear consistent with approved intent.

Documentation describing implementation behavior must remain accurate. Approved requirements, acceptance criteria, and architectural decisions must remain authoritative unless formally changed through the project's established decision process.

## 3. Source-File Documentation

New source-code files should include a concise file-level documentation comment describing:

- The file's primary purpose.
- Its main responsibility within the application or project.
- Important architectural context or boundaries, when useful.

For files with multiple related responsibilities, briefly explain how those responsibilities fit together.

Use the appropriate comment syntax for the language.

Do not add repetitive headers to files whose purpose is already adequately represented by their name and contents, or to file formats where comments are inappropriate.

Examples of files that may benefit from headers include:

- Application modules.
- Components.
- Services.
- Domain and business-logic modules.
- Persistence and data-access modules.
- Utility modules.
- Test files.

File-level documentation should explain the immediate purpose and responsibility of the file. Broader architectural explanations belong at the appropriate module, design, or architecture-document level.

## 4. Functions and Methods

New functions and methods should have appropriate API-style documentation using the conventions of their language when their purpose, behavior, contract, or constraints are not readily apparent.

For TypeScript and JavaScript, use JSDoc where appropriate.

Existing documentation should be reviewed and updated when a function or method is modified in a way that changes its documented behavior or contract.

Documentation should cover the following where applicable:

- **Purpose:** What the function does and why it exists.
- **Parameters:** The meaning of parameters that are not self-explanatory.
- **Return values:** What is returned and meaningful result conditions.
- **Errors:** Important errors or exceptions callers may need to handle.
- **Side effects:** Persistence operations, state changes, external interactions, or other meaningful effects.
- **Preconditions:** Requirements that must be satisfied before calling the function.
- **Constraints:** Important behavioral limitations or assumptions.
- **Asynchronous behavior:** Important sequencing, readiness, or lifecycle expectations.

Use language-appropriate tags such as `@param`, `@returns`, and `@throws` when they add clarity.

Do not mechanically add tags that merely repeat obvious type information.

Private and internal helpers should also receive documentation when their purpose, behavior, or constraints are not readily apparent. Simple, self-explanatory helpers, callbacks, and event handlers do not require elaborate documentation.

## 5. Public APIs and Type Definitions

Exported functions, classes, interfaces, and types should have documentation describing their purpose and meaningful contract when that information is not already clear from their names, signatures, and structure.

Document types when their meaning or intended use is not obvious.

Pay particular attention to:

- Domain concepts and distinctions between related types.
- Fields with non-obvious meanings or constraints.
- Discriminated unions and the meaning of their variants.
- Valid and invalid value requirements.
- Relationships between entities and types.
- Important lifecycle or ownership expectations.
- Whether a type is intended for internal use or as part of a public module API, when that distinction matters.

For exported constants and configuration values, document their purpose and any non-obvious values or constraints.

Do not add comments to self-explanatory declarations merely because they are exported.

## 6. Modules and Architectural Responsibilities

Document important architectural responsibilities and boundaries where they are not already clear from the surrounding structure.

Examples include:

- Why functionality belongs in a particular module or layer.
- Which layer owns validation, persistence, or business rules.
- Whether a module is intentionally independent of UI concerns.
- Important dependencies or restrictions on how a module should be used.
- Relationships between related modules when those relationships are not obvious.

Prefer documenting architecture at the appropriate module or design-document level rather than repeating the same explanation in every source file.

Do not create comments that merely restate the directory structure, imports, or obvious dependencies.

## 7. Business Rules, Invariants, and Non-Obvious Logic

Important rules and assumptions affecting correctness should be documented.

Examples include:

- Uniqueness and normalization requirements.
- Entity relationships and ownership.
- Ordering and sequencing rules.
- Transaction boundaries and atomicity expectations.
- State transitions and lifecycle constraints.
- Data preservation requirements.
- Special handling of missing, invalid, or conflicting data.
- Compatibility requirements and intentional limitations.
- Rules governing interactions between otherwise independent features.

Explain why a non-obvious implementation decision exists when that reasoning would help someone maintain the code.

Algorithms and non-obvious processing logic should be documented when an explanation would materially improve understanding or safe modification. Include relevant assumptions, tradeoffs, or performance considerations when they affect how the implementation should be used or changed.

Where algorithmic complexity or performance characteristics are important to correctness, scalability, or future maintenance, document those characteristics and any meaningful constraints or assumptions.

Place explanations near the relevant implementation or document them at the appropriate module or design-document level.

Do not comment every conditional, assignment, loop, or ordinary control-flow operation.

## 8. Error Handling and Validation

Document error behavior when it forms part of a function's or module's contract.

Where useful, explain:

- What conditions cause an operation to fail.
- Which error types or error codes callers can expect.
- Whether errors are propagated, translated, or recovered from.
- Whether an operation can partially modify state on failure.
- Important validation rules that are not apparent from types alone.
- Any intentional limitations in error handling.

Avoid repeating straightforward validation logic in prose when the implementation and tests already make it clear.

## 9. Tests and Test Documentation

Tests are executable documentation and should communicate expected application behavior.

### 9.1 Test files and suites

New test files should have a concise file-level header explaining:

- What functionality or behavior is being tested.
- The relevant scope of the test suite.
- Important testing approaches or environment assumptions, when useful.

Use descriptive `describe`, `it`, and `test` names to communicate the behavior under test and the expected result.

### 9.2 Individual tests

Every individual test should make its purpose clear through its name and structure.

Add a brief comment when it explains something that would otherwise be difficult to understand, such as:

- Why a particular setup or sequence is necessary.
- Why a specific edge case matters.
- What an unusual assertion protects against.
- Why a mock, fake, or fixture behaves in a particular way.
- What regression the test is intended to prevent.
- Why a seemingly unusual test arrangement is intentional.

Do not require a comment above every individual test when its name and body already explain the behavior.

### 9.3 Test helpers and fixtures

Document shared test helpers, fixtures, custom matchers, and test utilities when their purpose, behavior, or assumptions are not obvious.

Keep test documentation focused on the behavior being protected rather than describing every implementation step.

## 10. Constants, Configuration, and Data Definitions

Document non-obvious constants, configuration settings, and static data definitions when their purpose, meaning, or constraints are not clear from their names.

Examples include:

- Why a particular limit or default exists.
- The meaning of values in a domain-specific mapping.
- Whether an array's order is significant.
- Whether a list is intentionally fixed or exhaustive.
- Whether a configuration value has an external compatibility requirement.
- Whether a value represents a deliberate product or architectural decision.

Do not add comments to ordinary configuration or data values that are already self-explanatory.

For file formats that do not support comments, document important configuration decisions in an appropriate accompanying document.

## 11. Persistence, Side Effects, and Asynchronous Behavior

When relevant, document behavior that may not be apparent to callers or maintainers.

Examples include:

- Database reads and writes.
- Persistent state changes.
- External service or browser API interactions.
- Event subscriptions and cleanup requirements.
- Asynchronous sequencing and readiness requirements.
- Resource ownership and lifecycle expectations.
- Transactional behavior and rollback assumptions.
- Caching behavior and invalidation requirements.
- Concurrency behavior and consistency expectations.
- Resource limits or constraints that affect operation.
- Ordering or lifecycle requirements that callers and maintainers must preserve.

Focus on externally meaningful behavior and important correctness constraints, not low-level narration.

## 12. Security and Privacy Considerations

Document security- and privacy-relevant behavior when it is important to understanding, reviewing, or safely modifying the implementation.

Examples include:

- Trust boundaries and assumptions about the source or reliability of data.
- Input validation, sanitization, encoding, and output handling requirements.
- Authentication, authorization, and access-control expectations.
- Handling of sensitive information and restrictions on logging or exposing it.
- Security-sensitive browser, platform, or external API behavior.
- Cryptographic operations and important data-protection assumptions.
- Security-related lifecycle, permission, or resource-handling requirements.

Documentation should explain important security and privacy constraints without exposing secrets, credentials, private keys, or other sensitive operational information.

Do not duplicate established security policies or standards unnecessarily. Reference the authoritative guidance when it adequately describes the requirement, and document implementation-specific behavior where additional explanation is needed.

Documentation must not be treated as a substitute for implementing, testing, or reviewing required security controls.

## 13. Documentation Placement

Place documentation at the level where it is most useful to the people who need it.

Use the following general guidance:

- **Inline comments:** Explain local implementation details, non-obvious logic, and nearby constraints that are difficult to infer from the code.
- **JSDoc or equivalent API documentation:** Explain function, method, class, type, and module contracts.
- **File-level headers:** Explain the immediate purpose and responsibility of a source file.
- **README files:** Explain how to understand, configure, run, or use a project or significant part of it.
- **Architecture and design documents:** Explain system structure, module responsibilities, important relationships, and architectural tradeoffs.
- **Requirements and decision records:** Preserve approved product intent, requirements, acceptance criteria, and decisions.
- **Configuration, deployment, and operational documentation:** Explain settings, environment assumptions, deployment requirements, and operational procedures.

These are guidelines rather than rigid file-placement rules. Follow the project's established documentation structure when it provides an appropriate location.

Avoid duplicating the same explanation across multiple locations. Where information is already documented authoritatively, reference that documentation when appropriate rather than maintaining competing copies.

Choose the documentation location based on the scope and audience of the information, not merely on where it is easiest to add a comment.

## 14. User Interface and Accessibility

Document non-obvious UI behavior and accessibility decisions when they are important to preserving intended behavior.

Examples include:

- Why a particular interaction or keyboard behavior is implemented.
- Non-obvious focus-management requirements.
- Accessibility workarounds or semantic constraints.
- Important responsive or platform-specific behavior.
- Interaction requirements that are not apparent from the component structure.

Do not add comments explaining ordinary markup, styling, or obvious component structure.

## 15. Documentation Maintenance

Documentation must be reviewed and maintained alongside code changes.

When modifying existing code:

- Review documentation associated with the changed code.
- Update comments that are inaccurate or incomplete.
- Document newly introduced responsibilities, contracts, assumptions, and non-obvious behavior.
- Remove obsolete or redundant comments.
- Avoid unrelated documentation rewrites.

A change is not complete if it leaves misleading documentation behind.

When documentation conflicts with approved requirements, acceptance criteria, or architectural decisions, identify and report the discrepancy. Do not silently rewrite authoritative documentation to describe unintended implementation behavior.

## 16. Documentation Quality

All code documentation should follow these principles:

1. **Explain, don't narrate.** Explain intent, contracts, constraints, and reasoning rather than restating code.
2. **Prefer clarity over quantity.** Write the smallest amount of documentation that communicates the necessary information.
3. **Be specific.** Avoid generic statements that provide no meaningful understanding.
4. **Stay accurate.** Describe actual behavior, not intended or assumed behavior.
5. **Avoid duplication.** Document information at the most appropriate level and reference established documentation rather than repeating it.
6. **Use consistent conventions.** Follow the project's language and documentation conventions.
7. **Preserve readability.** Documentation should make code easier to understand without overwhelming the implementation.
8. **Do not invent requirements.** Comments must reflect established behavior and approved decisions.
9. **Use judgment.** If documentation would not materially improve understanding or safe maintenance, omit it.
10. **Document at the right level.** Place information in inline comments, API documentation, file headers, or project documentation according to its scope and audience.
11. **Preserve authoritative intent.** Do not silently change approved requirements or decisions to match unintended implementation behavior. Report discrepancies clearly.
12. **Explain important tradeoffs.** Document meaningful design, algorithmic, performance, security, or compatibility tradeoffs when that context helps future maintenance.

## 17. Scope and Engineering Judgment

This standard applies to source code, domain logic, persistence, tests, and other code where documentation provides meaningful value.

It does not require comments in every file or documentation for every declaration.

Do not force documentation into formats where comments are inappropriate, such as JSON.

Do not add comments to every variable, property, conditional, assertion, test, markup element, or line of code.

Use engineering judgment. When documentation would not materially improve understanding, maintainability, or safe modification, it should be omitted.

The standard establishes expectations for useful documentation, not a mechanical comment-coverage target.

## 18. Completion Expectations

Before considering an implementation task complete, review changed code for documentation quality in proportion to the scope of the changes.

Confirm, as applicable, that:

- New source files have appropriate headers when their purpose or responsibility would benefit from one.
- New functions and methods have suitable documentation where their purpose, behavior, or contracts are not self-evident.
- Changed public contracts and behaviors are accurately documented.
- Important domain rules, assumptions, and non-obvious logic are explained.
- Important algorithmic or performance considerations are documented where relevant.
- Security- and privacy-relevant behavior and constraints are documented where relevant.
- Tests clearly communicate expected behavior.
- Relevant existing documentation remains accurate.
- Documentation is placed at the appropriate level and does not create unnecessary duplication.
- Approved requirements and decisions have not been silently changed to match unintended implementation behavior.
- Comments are concise, useful, and not redundant.
- No documentation requirement has been satisfied at the expense of code readability.

Documentation quality should be considered alongside correctness, testing, architecture, security, and maintainability.
