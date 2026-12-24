# Grocery List PWA — Documentation Index

## 1. Purpose

This directory contains the authoritative product, design, and technical documentation for the Grocery List PWA.

The documentation establishes approved product behavior, requirements, user experience, data structures, and application architecture. It provides the reference baseline for implementation, testing, maintenance, and future product decisions.

Documentation must remain consistent with current approved decisions. When a decision changes, all affected documents must be reviewed and updated.

This documentation is part of the project's source of truth. It does not, by itself, authorize implementation or other consequential actions.

## 2. Documentation Structure

The documentation is organized into seven areas:

| Directory | Purpose |
|---|---|
| `product/` | Product requirements, scope, roadmap, and approved product decisions. |
| `design/` | User experience, interaction behavior, and interface design. |
| `architecture/` | Application architecture, data model, and technical decisions. |
| `milestones/` | Authoritative milestone objectives, scope, requirements, phases, implementation steps, and completion criteria. |
| `work-items/` | Retained plans and live execution records for PR-sized managed assignments. |
| `operations/` | Deployment, release, maintenance, and operational procedures. |
| `quality/` | Test strategy, test plans, QA records, and release-quality assessments. |

Not every directory needs documents immediately. Create documentation when the corresponding development activity requires it rather than creating placeholder documents prematurely.

In particular, the `work-items/` directory may remain empty until a managed assignment requires a work-item record.

## 3. Current Authoritative Documents

The following documents currently establish the primary product, design, and architecture baseline.

### Product

**`product/requirements.md`**

Defines the approved functional and nonfunctional requirements of the application.

**`product/roadmap.md`**

Defines planned implementation milestones, their scope, dependencies, priorities, and completion criteria. It also provides the project-level view of implementation progress and active managed work items.

The roadmap establishes sequencing and priorities, not authorization to begin implementation.

**`product/decisions.md`**

Records approved product decisions using Product Decision Records (`PDR`).

This is the authoritative source for settled product behavior, scope, and MVP boundaries.

### Design

**`design/user-experience.md`**

Defines the intended user experience, screen behavior, navigation, interactions, and user-facing workflows.

### Architecture

**`architecture/architecture.md`**

Defines the application architecture, technology stack, architectural layers, project organization, persistence boundaries, and major system constraints.

**`architecture/data-model.md`**

Defines the logical data entities, relationships, fields, constraints, and data-integrity requirements.

**`architecture/technical-decisions.md`**

Records technical and architectural decisions using Technical Decision Records (`TDR`).

It preserves the rationale behind technology choices and distinguishes accepted decisions from deferred implementation questions.

## 4. Document Authority

Each document has a defined area of authority based on its subject. Authority is not determined by a document's position in this index or by which document was updated most recently.

The primary areas of authority are:

- **Product Decisions:** Approved product behavior, scope, and MVP boundaries.
- **Requirements:** What the application must satisfy.
- **User Experience:** How approved behavior is presented and experienced.
- **Data Model:** The logical structure and relationships of persistent application data.
- **Architecture:** The overall technical structure, technology constraints, and system boundaries.
- **Technical Decisions:** The rationale and status of specific engineering choices.
- **Roadmap:** Implementation sequencing, priorities, dependencies, and overall project progress.
- **Milestones:** Milestone objectives, scope, requirements, phases, implementation steps, and milestone completion.
- **Managed Work Items:** The approved PR-sized plan and live execution record for an individual managed assignment.

These documents are complementary, not independent specifications.

A lower-level implementation plan must not silently override an approved product decision, requirement, or architectural constraint.

The roadmap, milestone documents, and work-item records have distinct responsibilities:

- The roadmap governs project-level sequencing, priorities, dependencies, and overall progress.
- Milestone documents govern the objectives, scope, requirements, phases, implementation steps, and completion criteria of their respective milestones.
- Work-item records govern the approved plan, execution, verification, quality-gate outcomes, and final disposition of an individual managed assignment.

A milestone document may reference related work-item records, but must not duplicate their live execution status. A work-item record may reference milestone requirements and implementation steps, but must not silently redefine them.

If documents conflict:

1. Identify the conflicting statements and the subject to which they relate.
2. Identify the document and decision owner with authority over that subject.
3. Determine whether an approved decision or requirement has changed.
4. Obtain any required approval before changing the authoritative direction.
5. Update the affected documents and preserve relevant decision history.
6. Do not proceed with affected implementation while a material conflict remains unresolved.

Do not resolve conflicts silently, by assumption, or solely by choosing the most recently updated document.

## 5. Decision Management

### Product Decision Records

Product decisions use the `PDR` identifier prefix.

The authoritative decision history is maintained in:

`product/decisions.md`

Product decisions must be updated when approved product behavior, scope, or MVP boundaries change.

### Technical Decision Records

Technical decisions use the `TDR` identifier prefix.

The authoritative technical decision history is maintained in:

`architecture/technical-decisions.md`

Technical decisions must be updated when an approved technology choice, engineering approach, or architectural constraint changes.

### Change Management

When an approved decision changes:

1. Identify the existing decision.
2. Explain the reason for the proposed change.
3. Obtain the required approval.
4. Record the replacement decision.
5. Mark the previous decision as superseded when historical context is useful.
6. Update every document affected by the change.
7. Identify resulting implementation, migration, testing, or follow-up work.

Historical decisions must not be treated as current implementation instructions when they have been superseded.

Proposals and unresolved questions must remain distinguishable from approved decisions.

## 6. Milestones and Managed Work Items

Milestones and work items support different levels of planning and execution. Neither replaces the other.

### Milestones

`milestones/`

Milestone documents define the approved objectives and scope for individual roadmap milestones.

They should be prepared before the corresponding milestone begins and must reflect the current approved requirements, product decisions, data model, and architecture.

A milestone document may contain:

- Milestone objectives and scope.
- Requirements and acceptance criteria.
- Architecture and design references.
- Phases and ordered implementation steps.
- Dependencies and constraints.
- Milestone-level verification and completion criteria.
- References to associated managed work items.

Milestone documents remain authoritative for milestone scope and completion. They must not duplicate the live execution history of individual work items.

### Managed Work Items

`work-items/`

This directory contains retained plans and live execution records for PR-sized managed assignments.

A managed work-item record is created during planning, before implementation authorization. It combines the approved plan and the live execution record in one Markdown document.

Each record is the operational source of truth for its assignment, including:

- Approved objectives, scope, requirements, and acceptance criteria.
- Ordered implementation and verification plans.
- Required quality gates and their outcomes.
- Agent assignments and handoffs.
- Actual changes and verification evidence.
- Findings, corrections, and shared correction-cycle history.
- Blockers, decisions, risks, and scope revisions.
- PR readiness information and final disposition.

The work-item record does not replace the roadmap or milestone documents:

- The roadmap remains authoritative for milestone sequencing, priorities, dependencies, and overall project status.
- Milestone documents remain authoritative for milestone objectives, scope, requirements, phases, implementation steps, and milestone completion.
- Work-item records remain authoritative for one managed assignment's approved plan, execution, verification, gate outcomes, and final disposition.

Create work-item records for managed assignments, not automatically for every small maintenance task or adaptive assignment.

Retain work-item records after cancellation or abandonment so that completed work, decisions, findings, and reasons for closure remain traceable.

The `work-items/` directory does not require an example or placeholder record. Its first record should be created when the first applicable managed assignment is planned.

## 7. Operations and Quality Documentation

These areas should be populated as the corresponding development and release activities become relevant.

### Operations

`operations/`

Will contain operational documentation such as:

- Deployment procedures.
- Release and update procedures.
- Maintenance guidance.
- Troubleshooting procedures.
- Recovery and operational instructions.

Operational documentation must reflect the approved deployment architecture and actual application behavior.

### Quality

`quality/`

Will contain quality-engineering documentation such as:

- Test strategy.
- Test plans and acceptance criteria.
- QA execution records.
- Defect and issue records.
- Release-readiness assessments.

Quality documentation must remain consistent with approved requirements, acceptance criteria, and the project's quality-gate policies.

## 8. Documentation Maintenance

Documentation is part of the project's source of truth and must be maintained alongside implementation.

Contributors and AI development agents must:

- Review relevant documentation before making changes.
- Follow approved decisions, requirements, and architectural constraints.
- Avoid introducing undocumented changes to product behavior.
- Update affected documentation when implementation reveals that an approved decision needs revision.
- Identify inconsistencies rather than resolving them through unsupported assumptions.
- Keep implementation plans aligned with the current architecture and data model.
- Distinguish approved decisions from proposals and unresolved questions.
- Preserve relevant decision, plan-revision, and supersession history.
- Ensure that recorded implementation and verification status reflects actual work and supporting evidence.

Documentation changes must be reviewed for consistency with other authoritative documents.

The existence of an approved plan does not imply implementation authorization. The existence of implementation authorization does not imply authorization for commits, pushes, PR creation or updates, merges, deployment, or publication.

## 9. Current Development Status

The current authoritative documentation set establishes the approved baseline for:

- Product requirements and MVP scope.
- Product decisions.
- Implementation roadmap and milestone sequencing.
- User experience and interaction behavior.
- Logical data model and relationships.
- Application architecture and technical decisions.

The roadmap is the authoritative source for current milestone sequencing and overall implementation progress. Individual milestone documents and managed work-item records provide the corresponding milestone-level and assignment-level detail.

Contributors and AI development agents must reconcile changes across affected documents and retain PDR/TDR supersession history.

No implementation or consequential-action authorization is implied by the existence of these documents.
