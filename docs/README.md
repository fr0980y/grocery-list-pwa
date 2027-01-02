# Grocery List PWA — Documentation Index

## 1. Purpose

This directory contains the authoritative product, design, technical, and planning documentation for the Grocery List PWA.

The documentation establishes approved product behavior, requirements, user experience, data structures, application architecture, technical decisions, and milestone planning baselines. It provides the reference for implementation, testing, maintenance, and future product decisions.

Documentation must remain consistent with current approved decisions. When a decision changes, all affected documents must be reviewed and updated while preserving relevant history.

This documentation is part of the project's source of truth. It does not, by itself, authorize implementation, publication, or other consequential actions.

GitHub Issues and the associated GitHub Project are used separately to coordinate and track operational work. They do not replace the authoritative product, design, technical, and planning documentation maintained here.

## 2. Documentation Structure

The documentation is organized into six areas:

| Directory | Purpose |
|---|---|
| `product/` | Product requirements, scope, roadmap, approved product decisions, and Product Owner workflow context. |
| `design/` | User experience, interaction behavior, and interface design. |
| `architecture/` | Application architecture, data model, and technical decisions. |
| `milestones/` | Existing milestone-level documents retained from the earlier structure, including implementation-planning baselines where applicable. Verify each document's specific authority and status. |
| `planning/` | Durable milestone and product work-item planning records, including separate versions, approvals, assumptions, dependencies, validation, and publication reconciliation. |
| `ai-sdt/` | Product Owner agent design and other product-local AI-SDT integration documentation. |

Create additional documentation or directories when an actual project need arises. Do not maintain empty directories or placeholder documents solely for possible future use.

The `planning/` directory is the designated location for durable Product Owner milestone and product work-item planning records. No `docs/planning/` directory or such planning records currently exist in this repository. Create the directory and a durable record when the first applicable Product Owner milestone-planning activity is undertaken; do not create empty placeholders. Do not treat an existing `milestones/` document as a substitute for a PO-133 milestone definition or PO-134 product work-item plan, and do not reconstruct or imply historical approvals that were not recorded.

## 3. Current Authoritative Documents

### AI-SDT integration

**`ai-sdt/product-owner-architecture.md`**

Describes the Product Owner agent's responsibilities, relationship to the Engineering Manager, product-context model, lifecycle, authority boundaries, and Skill architecture. It is an AI-SDT integration design document, not a product requirements or product-direction authority.

**`ai-sdt/product-owner-decision-register.md`**

Preserves the design decisions for the Product Owner agent and Skills. It governs this agent-design effort only and does not replace the product's Product Decision Records.

The following documents establish the primary product, design, architecture, and planning baseline.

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

### Milestone and product work-item planning

**`planning/`**

Contains durable planning records for individual milestones. Each relevant record preserves the milestone definition and its history, along with the separately versioned product work-item plan when one has been developed.

Records may include:

- Milestone objectives, intended outcomes, scope, exclusions, and completion criteria.
- Dependencies, prerequisites, constraints, assumptions, and risks.
- Product work-item inventory and Deliverable Groups.
- Product work-item purpose, bounded scope, and acceptance criteria.
- Validation findings, unresolved questions, and approval history.
- Exact milestone-definition and work-item-plan versions.
- Publication authorization, published GitHub record references, and reconciliation history.

Milestone-definition approval and product work-item plan approval are separate. Product work-item plan approval is also separate from explicit publication authorization. These approvals and authorizations must be recorded against the exact applicable versions.

These records do not contain engineering implementation plans, which remain under the Engineering Manager's workflow.

**`milestones/`**

Contains existing milestone-level documents retained from the project's earlier documentation structure. Assess each document according to its actual purpose and stated authority.

In particular, `milestones/milestone-1.md` is an approved engineering implementation-planning baseline. It is not, by itself, the Product Owner's versioned milestone definition under PO-133 or the separately versioned product work-item plan under PO-134. It does not establish either approval or publication-authorization history. No corresponding Product Owner planning record currently exists under `docs/planning/`; do not infer one or retroactively manufacture its approvals.

## 4. Document Authority

Each document has a defined area of authority based on its subject. Authority is not determined by a document's position in this index or by which document was updated most recently.

The primary areas of authority are:

- **Product Decisions:** Approved product behavior, scope, and MVP boundaries.
- **Requirements:** What the application must satisfy, subject to the requirements document's approval status.
- **User Experience:** How approved behavior is presented and experienced.
- **Data Model:** The logical structure and relationships of persistent application data.
- **Architecture:** The overall technical structure, technology constraints, and system boundaries.
- **Technical Decisions:** The rationale and status of specific engineering choices.
- **Roadmap:** Planned implementation sequencing, priorities, dependencies, and high-level project direction.
- **Milestone Planning Records:** The approved milestone definition and the separately approved product work-item plan, including their respective versions and approval histories.
- **GitHub Issues:** Operational records for individually tracked assignments, including objectives, bounded scope, acceptance criteria, ownership, dependencies, engineering authorization, findings, progress, and verification.
- **GitHub Project:** Operational organization and status views of tracked Issues.
- **Pull Requests:** Proposed changes, review discussion, and associated verification evidence.
- **Git History:** The historical record of committed and merged changes.

These sources are complementary, not independent specifications.

A lower-level implementation plan must not silently override an approved product decision, requirement, or architectural constraint.

The roadmap, milestone planning records, and GitHub Issues have distinct responsibilities:

- The roadmap governs high-level sequencing, priorities, dependencies, and planned project progression.
- Milestone planning records govern the approved milestone definition and the approved product work-item plan, including their respective scope and completion criteria.
- GitHub Issues govern the operational planning, engineering execution, findings, and verification of individual tracked assignments.

GitHub Issues may reference roadmap, milestone, and product requirements, but must not silently redefine them. Milestone planning records may reference associated Issues, but must not duplicate their live execution status or history.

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
3. Obtain the required approval from the authority responsible for that decision.
4. Record the replacement decision.
5. Mark the previous decision as superseded when historical context is useful.
6. Update every document affected by the change.
7. Identify resulting implementation, migration, testing, or follow-up work.

Historical decisions must not be treated as current implementation instructions when they have been superseded.

Proposals and unresolved questions must remain distinguishable from approved decisions.

Resulting actionable implementation or follow-up work should be tracked through GitHub Issues when it requires independent ownership, scheduling, acceptance criteria, or durable coordination.

## 6. Milestones and Operational Work Tracking

Milestone planning records and GitHub Issues support different levels of planning and execution. Neither replaces the other.

### Milestone planning records

`planning/`

Milestone planning records establish the approved milestone definition and the product work-item plan developed from it.

The milestone definition must be established and explicitly approved before detailed product work-item decomposition proceeds.

The milestone definition may contain:

- Milestone objectives and intended outcomes.
- Scope and exclusions.
- Relevant requirements and product decisions.
- Dependencies, prerequisites, and constraints.
- Assumptions and risks.
- Milestone-level completion criteria.
- References to relevant design, architecture, and product records.

The product work-item plan is developed separately and may contain:

- Deliverable Groups and the complete product work-item inventory.
- Each work item's purpose, bounded scope, and acceptance criteria.
- Product-level dependencies and planning assumptions.
- Validation findings and unresolved questions.
- The exact work-item plan version and its approval history.
- Publication authorization and reconciliation to operational records.

Milestone definitions and product work-item plans use separate whole-number version histories. Approval applies to the exact version reviewed. Material changes require a new version and renewed approval. Publication authorization is separate from work-item plan approval and applies to the exact approved plan version and authorized publication scope.

These records remain focused on product planning. They do not replace engineering implementation plans, which are developed through the Engineering Manager's workflow.

### GitHub Issues and Project

GitHub Issues are the operational source of truth for individually tracked assignments.

An Issue should be created when work requires durable ownership, scheduling, acceptance criteria, findings, progress tracking, or coordination across sessions.

An Issue may contain or reference:

- Objectives and bounded scope.
- Acceptance criteria.
- Accountable ownership and dependencies.
- Explicit engineering authorization.
- Engineering implementation and verification plans appropriate to the assignment.
- Required quality gates and their outcomes.
- Agent assignments and handoffs.
- Findings, corrections, and correction-cycle history.
- Blockers, decisions, risks, and approved scope revisions.
- Pull request references and verification evidence.
- Final disposition.

The GitHub Project organizes and displays these Issues through its configured fields and views. It is not a separate execution record.

Not every small maintenance task, routine step, or adaptive assignment requires an Issue. Work should be tracked at a level that supports meaningful independent management without creating unnecessary administrative overhead.

Parent Issues may describe larger outcomes and organize independently manageable child Issues. Each independently managed implementation assignment must have its own appropriate scope, acceptance criteria, ownership, and explicit implementation authorization. Authorization for a parent Issue does not automatically authorize implementation of its child Issues.

The `Status` field on an individual GitHub Project item is referred to as Issue Status. It is an operational tracking field, not an authorization mechanism. Its value does not establish product approval, publication authorization, engineering Plan Approval, Implementation Auth, or Delivery Auth.

AI-SDT agents must not change Issue Status or native authorization fields unless a separately defined and explicitly authorized workflow grants that specific action. The Product Owner agent does not use Issue Status as evidence of authorization.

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

An approved product plan does not imply engineering Plan Approval, Implementation Auth, or Delivery Auth. These are separate gates under the AI-SDT engineering workflow.

The Product Owner may maintain local product-planning documentation within its granted authority, but this does not authorize repository Git operations or PR creation. Repository-document delivery must follow the established Engineering Manager workflow.

Engineering authorization and Git-operation authorization must be interpreted according to the explicit Issue-specific gates in the AI-SDT workflow. Do not infer authorization for branch creation, staging, committing, pushing, PR creation or updates, merging, deployment, or other consequential actions from plan approval, Issue Status, completion, assignment, or tool permissions. Actions that require separate authorization must receive it before execution.

## 8. Current Documentation Baseline

The current authoritative documentation set establishes the approved baseline for:

- Product requirements and MVP scope.
- Product decisions.
- Implementation roadmap and milestone definitions.
- Product work-item plans and their approval/publication history.
- User experience and interaction behavior.
- Logical data model and relationships.
- Application architecture and technical decisions.

The roadmap provides high-level implementation direction. Milestone planning records provide the approved milestone definitions and product work-item plans. GitHub Issues and the GitHub Project provide operational execution tracking.

Contributors and AI development agents must reconcile changes across affected documents and retain PDR/TDR supersession history.

No implementation, publication, or consequential-action authorization is implied by the existence of these documents or by their approval alone.
