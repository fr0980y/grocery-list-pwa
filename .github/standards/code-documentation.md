# Code Documentation Standard

The following amendments refine the existing Code Documentation Standard. Apply them to the corresponding sections without otherwise changing the document's scope or intent.

### Section 3 — Source-File Documentation

Add the following clarification:

A file header should describe the file's immediate purpose and responsibility, not duplicate broader architectural documentation. Explain relationships between modules, architectural boundaries, and design rationale in the appropriate architecture or design documentation when that information extends beyond the individual file.

Avoid repeating the same explanation in file headers, module documentation, and project documentation.

### Section 4 — Functions and Methods

Replace the opening requirement with:

New functions and methods should receive appropriate documentation using the conventions of their language. Documentation should be proportionate to the function's complexity, responsibility, and importance.

For TypeScript and JavaScript, use JSDoc where meaningful.

Exported functions, public APIs, and functions with important contracts, side effects, validation requirements, or non-obvious behavior should have clear documentation.

Simple, self-explanatory callbacks, event handlers, and private helpers do not require redundant JSDoc when their purpose and behavior are already clear from their names, types, and surrounding context.

Retain the existing requirement to review and update documentation when modifying existing functions or methods.

### Section 6 — Modules and Architectural Responsibilities

Add:

Distinguish between documentation describing an individual file's purpose and documentation describing broader architecture.

Use source comments for information directly relevant to understanding the implementation. Use architecture documents, design documents, or other project documentation for information that spans multiple modules or describes broader system responsibilities.

Avoid duplicating architectural explanations across multiple files.

### Section 7 — Business Rules, Invariants, and Non-Obvious Logic

Add a subsection titled **Algorithms and Performance Considerations**:

Document non-obvious algorithms, optimization strategies, and performance-related decisions when understanding them is important to maintaining or modifying the implementation.

Where useful, explain:

- Why a particular approach was chosen.
- Important complexity or scalability characteristics.
- Assumptions that affect correctness or performance.
- Non-obvious tradeoffs or limitations.
- Why an alternative approach was rejected, when that decision is important to future maintenance.

Do not document ordinary loops, straightforward algorithms, or routine implementation details merely for completeness.

### Section 11 — Persistence, Side Effects, and Asynchronous Behavior

Add:

Where relevant, document important caching strategies, invalidation behavior, concurrency assumptions, resource limits, and consistency expectations.

Explain non-obvious lifecycle or ordering requirements that could cause incorrect behavior if a future change disregards them.

### New Section — Security and Privacy Considerations

Add a section after Section 11 and renumber subsequent sections:

## Security and Privacy Considerations

Document security- and privacy-related implementation decisions when they are important to understanding or safely modifying the code.

Examples include:

- Trust boundaries and assumptions about input sources.
- Important input validation, sanitization, and encoding requirements.
- Authentication and authorization assumptions.
- Permission checks and access restrictions.
- Sensitive-data handling and logging restrictions.
- Security-sensitive browser, platform, or external API behavior.
- Important cryptographic or data-protection decisions.
- Intentional security limitations or compatibility constraints.

Explain why a security-sensitive implementation choice exists when that reasoning would help prevent an unsafe modification.

Keep security documentation accurate and consistent with established security requirements and architecture.

Documentation does not replace security controls, validation, or automated tests. Do not expose secrets, credentials, or sensitive operational information in comments or documentation.

### New Section — Documentation Placement

Add a section after Security and Privacy Considerations:

## Documentation Placement

Place documentation at the level where it is most useful and maintainable.

Depending on its purpose, information may belong in:

- Source-file headers or inline comments.
- JSDoc or equivalent API documentation.
- Module-level documentation.
- README files and usage guides.
- Architecture and design documents.
- API references.
- Configuration and deployment guides.
- Decision records.
- Operational documentation.

Use source comments for information closely related to understanding or maintaining the implementation.

Use project documentation for information that spans multiple files, describes broader system behavior, explains architectural decisions, or provides instructions for developers and operators.

Avoid copying the same information into multiple locations. When appropriate, reference the authoritative documentation rather than duplicating it.

### Section 13 — Documentation Maintenance

Add:

When documentation conflicts with implementation, requirements, or approved design decisions, do not automatically change the documentation to match the implementation.

Determine which source is authoritative:

- Approved requirements and acceptance criteria establish expected behavior.
- Approved architecture and decision records establish applicable design constraints.
- Implementation establishes actual current behavior.
- Comments and descriptive documentation explain that behavior but do not override authoritative requirements.

If implementation does not satisfy an approved requirement, identify the discrepancy and address it through the established development and review process.

Do not silently normalize a defect by rewriting documentation to describe the incorrect behavior as intended.

### Section 14 — Documentation Quality

Add these principles:

10. **Document at the right level.** Use source comments for implementation details and project documentation for broader concepts, architecture, and usage instructions.

11. **Preserve authoritative intent.** Do not change documentation to conceal or legitimize behavior that conflicts with approved requirements or decisions.

12. **Explain important tradeoffs.** Document non-obvious technical, architectural, security, and performance decisions when that knowledge is important to future maintenance.

### Section 16 — Completion Expectations

Add the following applicable checks:

- Non-obvious algorithms and important performance decisions are explained where useful.
- Security- and privacy-sensitive implementation assumptions are documented where appropriate.
- Documentation is placed at the appropriate level rather than unnecessarily duplicated in source comments.
- Documentation conflicts with approved requirements or decisions have been identified rather than silently rewritten.

All additions must preserve the standard's emphasis on clarity, restraint, accuracy, and engineering judgment.
