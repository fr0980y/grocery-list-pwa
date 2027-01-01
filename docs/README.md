# Grocery List PWA — Documentation Index

## 1. Purpose

This directory contains the authoritative product, design, and technical documentation for the Grocery List PWA.

The documentation establishes approved product behavior, requirements, user experience, data structures, application architecture, and milestone objectives. It provides the reference baseline for implementation, testing, maintenance, and future product decisions.

Documentation must remain consistent with current approved decisions. When a decision changes, all affected documents must be reviewed and updated.

This documentation is part of the project's source of truth. It does not, by itself, authorize implementation or other consequential actions.

GitHub Issues and the associated GitHub Project are used separately to coordinate and track operational work. They do not replace the authoritative product and technical documentation maintained here.

## 2. Documentation Structure

The documentation is organized into six areas:

| Directory | Purpose |
|---|---|
| `product/` | Product requirements, scope, roadmap, and approved product decisions. |
| `design/` | User experience, interaction behavior, and interface design. |
| `architecture/` | Application architecture, data model, and technical decisions. |
| `milestones/` | Authoritative milestone objectives, scope, requirements, and completion criteria. |
| `planning/` | Durable milestone and product work-item planning records, including versions, approvals, assumptions, dependencies, and publication reconciliation. |
| `ai-sdt/` | Product Owner agent design and other product-local AI-SDT integration documentation. |

Create additional documentation or directories when an actual project need arises. Do not maintain empty directories or placeholder documents solely for possible future use.

## 3. Current Authoritative Documents

### AI-SDT integration

**`ai-sdt/product-owner-architecture.md`**

Describes the Product Owner agent's responsibilities, relationship to the Engineering Manager, product-context model, lifecycle, authority boundaries, and Skill architecture. It is an AI-SDT integration design document, not a product requirements or product-direction authority.

**`ai-sdt/product-owner-decision-register.md`**

Preserves the design decisions for the Product Owner agent and Skills. It governs this agent-design effort only and does not replace the product's Product Decision Records.

The following documents establish the primary product, design, and architecture baseline.

### Product

**`product/product-profile.md`**

Provides the Product Owner agent with a discoverable index to product-specific authoritative knowledge and current-state sources. It does not duplicate or supersede those sources.

**`product/product-owner-state.md`**

Provides a lightweight resumption pointer for meaningful unfinished Product Owner lifecycle activities. It records the current activity, last verified checkpoint, outstanding next action, blockers/open decisions, and links to authoritative planning records. It does not duplicate product decisions, GitHub Issue status, or approval evidence.

**`product/requirements.md`**

Documents the functional and nonfunctional requirements baseline. Check the document's stated status before treating the baseline as approved.

**`product/roadmap.md`**

Defines planned implementation milestones, their objectives, scope, sequencing, dependencies, and priorities.

The roadmap provides a high-level view of planned project progression. GitHub Issues and the GitHub Project provide current operational work status and execution tracking.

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

### Milestones

**`milestones/`**

Contains milestone documents defining the approved objectives, scope, requirements, and completion criteria for individual milestones.

These documents provide the high-level baseline for milestone planning and completion. They do not replace GitHub Issues as the operational records for individual assignments.

**`planning/`**

Contains durable milestone and product work-item planning records. These records preserve the evolving proposal, separate whole-number versions for milestone definitions and Issue inventories, exact approval/publication history, dependencies, assumptions, validation, and reconciliation to published GitHub records. They do not contain engineering implementation plans, which remain under the Engineering Manager's existing workflow.

## 4. Document Authority

Each document has a defined area of authority based on its subject. Authority is not determined by a document's position in this index or by which document was updated most recently.

The primary areas of authority are:

- **Product Decisions:** Approved product behavior, scope, and MVP boundaries.
- **Requirements:** What the application must satisfy.
- **User Experience:** How approved behavior is presented and experienced.
- **Data Model:** The logical structure and relationships of persistent application data.
- **Architecture:** The overall technical structure, technology constraints, and system boundaries.
- **Technical Decisions:** The rationale and status of specific engineering choices.
- **Roadmap:** Planned implementation sequencing, priorities, dependencies, and high-level project direction.
- **Milestones:** Approved milestone objectives, scope, requirements, and completion criteria.
- **GitHub Issues:** Operational records for individually tracked assignments, including objectives, bounded scope, acceptance criteria, ownership, dependencies, implementation authorization, findings, progress, and verification.
- **GitHub Project:** Operational organization and status views of tracked Issues.
- **Pull Requests:** Proposed changes, review discussion, and associated verification evidence.
- **Git History:** The historical record of committed and merged changes.

These sources are complementary, not independent specifications.

A lower-level implementation plan must not silently override an approved product decision, requirement, or architectural constraint.

The roadmap, milestone documents, and GitHub Issues have distinct responsibilities:

- The roadmap governs high-level sequencing, priorities, dependencies, and planned project progression.
- Milestone documents govern the objectives, scope, requirements, and completion criteria of their respective milestones.
- GitHub Issues govern the operational planning, execution, findings, and verification of individual tracked assignments.

GitHub Issues may reference roadmap and milestone requirements, but must not silently redefine them. Milestone documents may reference related Issues, but must not duplicate their live execution status or history.

The GitHub Project is a view and organizational mechanism for Issues. It does not supersede the Issue as the authoritative operational record.

If documents or operational records conflict:

1. Identify the conflicting statements and the subject to which they relate.
2. Identify the document or decision owner with authority over that subject.
3. Determine whether an approved decision or requirement has changed.
4. Obtain any required approval before changing the authoritative direction.
5. Update affected documents and operational records while preserving relevant history.
6. Do not proceed with affected implementation while a material conflict remains unresolved.

Do not resolve conflicts silently, by assumption, or solely by choosing the most recently updated source.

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

Resulting actionable implementation or follow-up work should be tracked through GitHub Issues when it requires independent ownership, scheduling, acceptance criteria, or durable coordination.

## 6. Milestones and Operational Work Tracking

Milestones and GitHub Issues support different levels of planning and execution. Neither replaces the other.

### Milestones

`milestones/`

Milestone documents define the approved objectives and scope for individual roadmap milestones.

They should be prepared before the corresponding milestone begins and must reflect the current approved requirements, product decisions, data model, and architecture.

A milestone document may contain:

- Milestone objectives and scope.
- Relevant requirements and acceptance criteria.
- Architecture and design references.
- Dependencies and constraints.
- Milestone-level verification and completion criteria.
- References to associated GitHub Issues.

Milestone documents remain authoritative for milestone scope and completion criteria. They should remain focused on milestone-level planning rather than becoming detailed execution trackers.

### GitHub Issues and Project

GitHub Issues are the operational source of truth for individually tracked assignments.

An Issue should be created when work requires durable ownership, scheduling, acceptance criteria, findings, progress tracking, or coordination across sessions.

An Issue may contain or reference:

- Objectives and bounded scope.
- Acceptance criteria.
- Accountable ownership and dependencies.
- Explicit implementation authorization.
- Implementation and verification plans appropriate to the assignment.
- Required quality gates and their outcomes.
- Agent assignments and handoffs.
- Findings, corrections, and correction-cycle history.
- Blockers, decisions, risks, and approved scope revisions.
- Pull request references and verification evidence.
- Final disposition.

The GitHub Project organizes and displays these Issues through its configured fields and views. It is not a separate execution record.

Not every small maintenance task, routine step, or adaptive assignment requires an Issue. Work should be tracked at a level that supports meaningful independent management without creating unnecessary administrative overhead.

Parent Issues may describe larger outcomes and organize independently manageable child Issues. Each independently managed implementation assignment must have its own appropriate scope, acceptance criteria, ownership, and explicit implementation authorization.

The `Status` field on an individual GitHub Project item is referred to as Issue Status. GitHub automation owns its transitions. Issue Status does not grant implementation authorization, which is controlled by the explicit authorization Issue Fields.

Repository documentation remains authoritative for product and technical decisions. Operational tracking must not silently redefine that baseline.

## 7. Documentation Maintenance

Documentation is part of the project's source of truth and must be maintained alongside implementation.

Contributors and AI development agents must:

- Review relevant documentation before making changes.
- Follow approved decisions, requirements, and architectural constraints.
- Avoid introducing undocumented changes to product behavior.
- Update affected documentation when implementation reveals that an approved decision needs revision.
- Identify inconsistencies rather than resolving them through unsupported assumptions.
- Keep implementation aligned with the current architecture and data model.
- Distinguish approved decisions from proposals and unresolved questions.
- Preserve relevant decision and supersession history.
- Ensure that documented behavior and technical constraints reflect the actual approved baseline.

Documentation changes must be reviewed for consistency with other authoritative documents.

Operational execution status and verification evidence belong in the appropriate GitHub Issue and pull request records, rather than being duplicated in product documentation.

The existence of an approved plan does not imply implementation authorization. Implementation authorization does not imply authorization for consequential Git operations. The workflow permits an optional, Issue-specific authorization for branch creation, staging, committing, pushing, and creating one PR; updating an existing PR, merging, deployment, and publication remain separately authorized actions.

## 8. Current Documentation Baseline

The current authoritative documentation set establishes the approved baseline for:

- Product requirements and MVP scope.
- Product decisions.
- Implementation roadmap and milestone objectives.
- User experience and interaction behavior.
- Logical data model and relationships.
- Application architecture and technical decisions.

The roadmap provides high-level implementation direction. Individual milestone documents provide milestone-level objectives and completion criteria. GitHub Issues and the GitHub Project provide operational execution tracking.

Contributors and AI development agents must reconcile changes across affected documents and retain PDR/TDR supersession history.

No implementation or consequential-action authorization is implied by the existence of these documents.
