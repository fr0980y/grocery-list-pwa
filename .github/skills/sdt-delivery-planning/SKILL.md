---
name: sdt-delivery-planning
description: Decompose an approved product milestone into a complete, validated product work-item plan, obtain exact-version approval and separate publication authorization, and publish and reconcile the approved work in the product's established delivery system.
---

# Delivery Planning

## Purpose

Translate an approved product milestone into a complete, coherent, verifiable product work-item plan. Organize the work into milestone-specific Deliverable Groups and define individual work items with clear purpose, bounded scope, and verifiable acceptance criteria.

**Product planning sequence:** Roadmap → Milestones → Deliverable Groups → Issues or equivalent work items → Dependencies → Validation → Work-item Plan Approval → Publication Authorization → Publication and Reconciliation.

This Skill performs product-level work decomposition and delivery-system publication when explicitly authorized. It does **not** create engineering implementation plans, prescribe technical implementation approaches, allocate engineering file or module changes, or determine engineering implementation sequencing or test strategy.

After publication, the Engineering Manager coordinates the separate Issue-level engineering implementation planning and execution workflow. Product work-item approval and publication authorization do not satisfy any engineering authorization gate.

Follow the Product Owner agent definition, the approved milestone planning record, and shared AI-SDT instructions. The Product Owner owns product planning and lifecycle orchestration. The Engineering Manager retains engineering implementation planning and execution coordination.

## Entry conditions

Before beginning, verify that:

- The target product and its established delivery system are known.
- The milestone has explicit Product Owner approval for its exact milestone-definition version.
- A durable milestone planning record exists and contains the approved milestone definition.
- The milestone baseline remains sufficiently current to support decomposition.
- Relevant product requirements, decisions, constraints, and standards can be inspected.
- Existing work items, delivery-tracking configuration, and actual product or repository state can be inspected sufficiently to avoid planning from stale assumptions.

For this repository, the established delivery system is GitHub Milestones, Issues, and the GitHub Project. Use the live repository configuration and conventions.

For another product, use its established delivery system and existing classifications, records, and supported publication capabilities. Do not assume that another product uses GitHub or impose this repository's configuration on it.

If no suitable delivery system or supported publication capability exists, prepare the approved product work-item inventory and report the publication limitation. Do not invent a replacement delivery system, operational tracker, fields, or authorization model.

If the milestone is not approved, its approval cannot be verified, or its baseline is materially stale, stop and return to Milestone Planning. Do not use Delivery Planning to bypass milestone definition or approval.

## Procedure

### 1. Reconstruct the product work baseline

Build an evidence-based understanding of what is already intended, tracked, and implemented.

Review:

- The exact approved milestone definition, including its objective, intended outcome, scope, exclusions, dependencies, constraints, and completion criteria.
- The product vision, discovery findings, strategy, and roadmap relevant to the milestone.
- Approved product requirements, decisions, assumptions, and applicable standards.
- Existing work-item records, including their scope, acceptance criteria, dependencies, relationships, and current delivery metadata.
- Relevant implementation, tests, merged pull requests, and technical foundations that can affect the required product work.
- The live delivery-system configuration and conventions.

For this repository, inspect relevant GitHub Milestones, Issues and sub-issues, Issue Type, Priority, Size, Severity where applicable, and GitHub Project state.

Reconcile three distinct views:

- **Intended:** What the approved product direction and milestone require.
- **Tracked:** What existing planning and delivery records say is planned, active, completed, deferred, or otherwise accounted for.
- **Actual:** What available implementation and verification evidence establishes about the product's current state.

Do not assume that planned work remains unimplemented. Do not assume that a closed Issue proves its intended result works or that a milestone outcome has been achieved. Distinguish code inspection, the existence of tests, successful test execution, and verified runtime behavior.

Identify existing work that can satisfy milestone scope, work that remains necessary, and discrepancies requiring investigation. Avoid creating duplicate work items for capabilities or foundations already delivered.

If the available evidence is incomplete, state what is known, what is inferred, and what remains unverified. Do not present an assumption as a verified implementation fact.

### 2. Inventory the product work before decomposing it

Create an initial inventory of the meaningful product work required to achieve the approved milestone.

Consider the full range of work that may be necessary, including:

- User-facing capabilities and behavior.
- Foundational or internal capabilities.
- Data and persistence behavior.
- Integration and migration requirements.
- Documentation and product-facing guidance.
- Product-level validation and verification work.
- Necessary quality, accessibility, compatibility, or operational outcomes.

Decompose around independently understandable and verifiable product results:

- Include foundational and technical work items when they are necessary to achieve the product outcome.
- Do not force every work item to be user-facing.
- Avoid micro-Issues that add coordination overhead without meaningful independent value.
- Split a capability when its scope, risk, dependencies, or verification needs make a single work item unwieldy.
- Combine related work when separating it would create artificial boundaries or unnecessary coordination.
- Independent completion does not imply independent implementation. Work items may have explicit prerequisites.
- Do not create work solely to mirror an assumed engineering architecture or implementation sequence.

For each candidate work item (a GitHub Issue in this repository), define:

- **Title:** A concise description of the product work.
- **Purpose and context:** Why the work is needed and how it contributes to the milestone.
- **Intended result:** The capability, behavior, or other result expected when the work is complete.
- **Scope:** Clear boundaries for the work.
- **Inclusions and exclusions:** What is and is not part of the work item.
- **Acceptance criteria:** Issue-specific, observable, and verifiable conditions for accepting the product result.
- **Dependencies and constraints:** Relevant prerequisites, relationships, and limitations.
- **Classification:** The applicable delivery-system classifications, using only established values and fields.

For this repository, use the live configured values for:

- Issue Type.
- Priority.
- Size.
- Severity only for Bug Issues.

Do not introduce Work Type or invent additional GitHub fields, labels, or parallel taxonomies.

For another delivery system, use only its existing relevant classifications. Do not create a new classification system merely to reproduce this repository's fields.

Keep product requirements, work-item scope, and acceptance criteria distinct from engineering implementation guidance. A work item describes the required result and how its acceptance can be assessed; it does not prescribe the engineering team's solution.

Do not allocate implementation across files, modules, components, or technical layers. Do not define the engineering implementation sequence or implementation verification strategy. Those decisions belong to engineering implementation planning.

Avoid copying general Definition of Done content into every work item. Include product-specific acceptance criteria that clarify the intended result without duplicating shared delivery standards.

When meaningful requirements elicitation, analysis, or validation is needed:

1. Identify the specific unanswered questions and why they matter.
2. Ask the Engineering Manager to coordinate the Requirements Analyst.
3. Provide the Requirements Analyst's context through the Engineering Manager, including the relevant milestone, product intent, candidate scope, and unresolved questions.
4. Reconcile the resulting analysis with approved product direction.
5. Obtain the human Product Owner's decision when the analysis exposes a material product choice or trade-off.

Do not bypass Engineering Manager coordination by assigning work directly to the Requirements Analyst. Do not treat requirements analysis as authority to change approved product direction.

### 3. Organize Deliverable Groups and assess optional classifications

Deliverable Groups organize related product work within this milestone. They are milestone-specific planning structures, not a universal taxonomy or a new permanent product architecture.

Create groups when they improve the plan's clarity, coherence, reviewability, or ability to understand milestone coverage. Groups may be created, combined, split, renamed, or removed as the work becomes clearer.

Consider whether these optional planning classifications add value:

- **Phase:** A chronological stage or progression through the work.
- **Track:** An ongoing work area or responsibility that may span multiple milestones.
- **Deliverable Group:** A related capability, outcome, or work package within this milestone.

Treat Phase and Track as experimental planning aids, not required structures.

- Assess their usefulness against the actual inventory.
- Retain them only when they make meaningful relationships or organization clearer.
- Do not force every Issue into a classification.
- An Issue may have no classification or more than one when justified.
- Briefly explain non-obvious assignments.
- Combine, revise, or discard classifications that do not add practical value.

Record these classifications and their rationale in the milestone planning record only. Do not add GitHub fields or labels for them.

Deliverable Groups and optional classifications do not determine publication authorization, Issue authorization, implementation ownership, dependencies, or execution order. Dependencies must be analyzed separately.

### 4. Analyze dependencies after the initial inventory

Once the complete initial work-item and Deliverable Group inventory exists, analyze dependencies across the proposed work.

Consider relationships such as:

- Functional or behavioral prerequisites.
- Technical or data foundations.
- Integration prerequisites.
- Product-level validation or verification.
- Required Product Owner decisions.
- External or organizational prerequisites.

Distinguish a genuine prerequisite from a preferred ordering or convenient grouping. Not every dependency requires strictly sequential work.

For each meaningful dependency, make clear:

- Which work item or group depends on which prerequisite.
- Why the dependency exists.
- Whether it blocks starting, completing, integrating, or verifying the dependent work.
- Whether the relationship is a hard prerequisite or a planning preference.

Dependency analysis may expose:

- Missing work.
- Duplicate or overlapping work.
- Oversized or undersized work items.
- Required splits or merges.
- Incomplete or contradictory acceptance criteria.
- Unrealistic sequencing or parallelism.
- A milestone-level scope or feasibility problem.

Revise the inventory when needed and repeat dependency analysis after material changes. Do not treat the first dependency map as final if subsequent decomposition changes invalidate it.

### 5. Validate the complete product work-item plan

Perform lightweight validation throughout decomposition, then conduct a comprehensive review once the complete inventory, Deliverable Groups, and dependency analysis exist.

Validate the plan against the approved milestone and the reconstructed product baseline.

**Milestone coverage and scope**

- Every milestone outcome and completion criterion is addressed by the work-item inventory.
- Every necessary part of the approved scope is represented.
- No unnecessary, duplicate, or out-of-scope work is included.
- The plan does not silently change the approved milestone objective, scope, exclusions, or constraints.
- Existing completed or active work is accounted for appropriately.

**Work-item quality**

- Each work item has a clear purpose and intended result.
- Scope boundaries, inclusions, and exclusions are understandable.
- Acceptance criteria are specific, product-relevant, and verifiable.
- Work items are neither artificially fragmented nor unmanageably broad.
- Ownership and expected product responsibilities are sufficiently clear.
- Product requirements are not confused with implementation instructions.

**Organization and dependencies**

- Deliverable Groups are coherent and useful.
- Optional classifications add value rather than complexity.
- Dependencies are complete, correctly directed, and supported by rationale.
- Hard prerequisites are distinguished from preferred ordering.
- Sequencing and parallelism are realistic.
- Grouping does not conceal missing dependencies or imply authorization.

**Completeness and feasibility**

- Necessary foundational, integration, migration, documentation, and product-level verification work is represented where it belongs within the approved milestone.
- Technical implementation choices remain for engineering to determine during Issue-level implementation planning.
- Priorities, sizes, and Issue Types are appropriate and consistent with the live delivery-system configuration.
- Assumptions, risks, constraints, and unresolved decisions are explicit.
- The complete plan remains traceable to the approved milestone, roadmap, and product strategy.

Use these three finding dispositions:

- **Blocking:** A problem that must be resolved before the work-item plan can be approved or published.
- **Needs Product Owner discussion:** A material product choice, trade-off, or change requiring the human Product Owner's judgment.
- **Non-blocking observation:** A finding that does not prevent approval but should be documented for awareness or future consideration.

Do not classify every documentation gap, missing piece of evidence, or unresolved low-impact detail as blocking. Explain the actual consequence of a finding and why its disposition is appropriate.

Obtain independent specialist analysis when the plan's size, uncertainty, risk, or cross-disciplinary nature warrants it.

When multiple specialists are involved:

- Gather independent assessments before group discussion where practical.
- Give each reviewer the relevant product context and the complete plan.
- Do not treat the plan author's own review as independent validation.
- Identify disagreements, evidence gaps, and conflicting assumptions.
- Use targeted collaboration to resolve substantive concerns.
- Preserve material disagreements and reasoned alternatives in the planning record.

Do not suppress a valid concern merely to obtain an apparently clean review. Record unresolved concerns and explain whether they prevent approval.

### 6. Resolve uncertainty and material changes proportionately

Choose the response appropriate to the uncertainty:

- **Investigate independently** when available evidence can resolve the question without changing approved product direction.
- **Recommend and discuss** when alternatives involve trade-offs that the Product Owner should consider.
- **Require a Product Owner decision** when the choice would materially change approved outcomes, scope, exclusions, priorities, commitments, or risk.

Pause only the affected work when an uncertainty is localized. Pause broader planning when the uncertainty compromises the integrity or completeness of the overall plan.

Record material assumptions with:

- The assumption and its rationale.
- The evidence or reasoning supporting it.
- The affected work items or milestone scope.
- The risk if it proves incorrect.
- Any decision or evidence that would cause it to be revisited.

Do not use an assumption to silently make a material product decision on the Product Owner's behalf.

If resolving uncertainty requires a change to the approved milestone definition, return to Milestone Planning for the required assessment and approval before treating the changed definition as the planning baseline.

### 7. Version and maintain the complete work-item plan

Maintain the complete product work-item plan in the durable milestone planning record established during Milestone Planning.

For this repository, the milestone planning record is the single rich planning record for the milestone and its associated work-item plan. Extend that record with the work-item inventory, Deliverable Groups, dependencies, validation findings, approval history, and publication reconciliation. Do not create a parallel Markdown operational tracker.

The Product Owner may edit local planning documentation but must not create a branch, stage or commit changes, push, or create a pull request. Repository-documentation delivery remains with the Engineering Manager under the existing workflow.

Give the complete work-item plan its own separate whole-number **Work-item plan version**, beginning at Version 1. This version is independent of the milestone-definition version.

Versioning rules:

- Increment the work-item plan version by one when a materially revised complete inventory is presented for approval.
- Editorial-only changes that do not alter the approved product work may retain the existing version.
- Preserve prior versions and their approval and publication history.
- Do not overwrite historical versions in a way that obscures what was previously reviewed or authorized.
- A material change after approval invalidates the previous approval and publication authorization for the changed work-item plan. The changed plan requires a new version, renewed approval, and fresh publication authorization.

The durable milestone planning record must capture, as applicable:

- The verified product baseline and roadmap assessment.
- The approved milestone definition, its version, and approval evidence.
- The work-item plan version and its relationship to the milestone version.
- Deliverable Groups and their associated work items.
- The complete work-item inventory, including purpose, scope, inclusions, exclusions, and acceptance criteria.
- Optional planning classifications and rationale.
- Dependency relationships and sequencing considerations.
- Validation findings, evidence, dispositions, and review outcomes.
- Assumptions, risks, constraints, and unresolved decisions.
- Work-item plan approval history.
- Publication authorization history.
- Publication and reconciliation results, including links or identifiers.

Present the complete current work-item plan to the human Product Owner in a reviewable form. Make it possible to assess the whole inventory and its relationship to the milestone, rather than asking for approval of disconnected fragments.

Clearly distinguish:

- Approved milestone facts and constraints.
- Proposed work items and classifications.
- Verified existing work.
- Assumptions and unresolved questions.
- Blocking findings and non-blocking observations.
- Changes from any previously reviewed plan version.

Revise the complete plan in response to feedback. Do not publish or modify operational GitHub Milestone or Issue records while the plan is still being negotiated.

### 8. Obtain exact-version work-item plan approval

Require explicit approval from the human Product Owner for the exact complete work-item plan version.

The approval must apply to the complete inventory, including its work-item scope and acceptance criteria, not merely to the general idea of proceeding with the milestone.

Record:

- The exact work-item plan version approved.
- The approving authority.
- The approval date.
- The approved milestone-definition version to which the plan applies.
- Any explicitly recorded qualifications or limitations.

Approval establishes the approved product work-item planning baseline.

It does **not** authorize publication, repository-documentation commits or pull requests, engineering implementation planning, implementation, or any engineering authorization gate.

Do not infer approval from silence, a request to continue, a delivery-system status, a Copilot permission prompt, or approval of a different version.

If the Product Owner requests material changes after approval, create a new work-item plan version and obtain approval for that exact version before proceeding to publication authorization.

### 9. Obtain separate publication authorization

After exact-version work-item plan approval, obtain explicit authorization from the human Product Owner to publish the approved product work in the established delivery system.

For this repository, the authorization covers the specified GitHub Milestone and Issue inventory, including the approved parent/child relationships and associated delivery metadata within the authorized scope.

Do not infer publication authorization from:

- Work-item plan approval.
- Milestone-definition approval.
- A request to continue or proceed.
- A delivery-system status or field.
- Prior publication authorization for a different plan version.
- Copilot permission or tool availability.

Record the authorization in the milestone planning record, including:

- The approving authority.
- The authorization date.
- The exact approved work-item plan version.
- The approved milestone-definition version.
- The specific publication scope.
- Any explicit limitations.

This is a product-planning publication record. It is not a new native Issue authorization field and must not be represented as engineering authorization.

Publication authorization permits only the specified operational delivery-system writes. It does not authorize a repository-documentation commit or pull request.

**Authorization validity and changes**

Publication authorization applies only to the exact approved work-item plan version and its specified publication scope.

If the work-item plan changes materially after approval or authorization:

1. Stop publication of the affected changed plan.
2. Create a new whole-number work-item plan version.
3. Present the revised complete plan for renewed approval.
4. Obtain fresh publication authorization for that exact version.
5. Publish only after both gates are satisfied.

A material change to the milestone definition also requires the milestone reapproval specified by Milestone Planning. Reassess the work-item plan against the newly approved milestone definition. If the change materially affects work-item scope, coverage, dependencies, or traceability, create a new work-item plan version and obtain renewed work-item approval and publication authorization.

Do not treat an unchanged portion of an old plan as permission to publish a materially revised complete plan.

### 10. Publish and reconcile the approved plan

Publication may begin only after both conditions are satisfied:

1. The exact complete work-item plan version has explicit Product Owner approval.
2. That exact version has separate, explicit publication authorization.

Before writing to the delivery system, re-read the milestone planning record and relevant live delivery-system state. Check for intervening changes that could cause duplicate records, conflicting edits, stale relationships, or an inaccurate publication.

#### For this repository's GitHub delivery model

1. Create or update the GitHub Milestone and approved Issues/sub-issues in accordance with the authorized plan and existing repository conventions.
2. Use the live configured Issue Type, Priority, and Size values. Use Severity only for Bug Issues.
3. Do not introduce Work Type, custom classifications, or additional GitHub fields to represent planning-only Deliverable Groups, Phases, or Tracks.
4. Preserve existing unrelated Issue content and records. Avoid overwriting information that is outside the approved publication scope.
5. Do not duplicate the full milestone planning record in every Issue. Include the work-item-specific purpose, scope, acceptance criteria, and relevant context.
6. Maintain traceability between the durable milestone planning record, the GitHub Milestone, and the published Issues.
7. Do not set, clear, or change Plan Approval, Implementation Auth, or Delivery Auth. Those are native Issue authorization fields controlled by the human Product Owner.
8. Do not change Issue Status. Publication does not authorize implementation or determine the status of engineering work.
9. Re-read the created or updated records and verify, where supported:
   - Titles and descriptions.
   - Purpose, scope, and acceptance criteria.
   - Parent/child relationships.
   - Dependencies and relevant links.
   - Milestone association.
   - Issue Type, Priority, Size, and applicable Bug Severity.
   - Relevant GitHub Project metadata.
10. Record the actual publication results in the milestone planning record, including exact URLs or identifiers, verified relationships, failures, discrepancies, and remaining manual actions.
11. Hand the published product work-item inventory to the Engineering Manager. The EM coordinates the separate Issue-level engineering implementation planning and execution workflow under the existing AI-SDT process.

A parent Issue's approval or authorization does not authorize implementation of its child Issues. Each Issue remains subject to its own applicable engineering planning and authorization gates.

The Product Owner's work-item plan approval and publication authorization do not approve an engineering implementation plan and do not satisfy Plan Approval, Implementation Auth, or Delivery Auth.

#### For another product's delivery system

Use only the product's established delivery records and supported publication capabilities. Respect its existing data model, classifications, and authorization requirements.

If the required publication capability is unavailable, unclear, or unsupported, provide the approved work-item inventory and report the limitation. Do not invent an operational system or imply that publication occurred.

#### Publication verification and partial failure

Publication is not complete merely because write operations were attempted.

Verify the resulting records against the authorized plan. If a write fails, a relationship cannot be established, or a record cannot be verified:

- Report exactly what was successfully published.
- Identify what failed, remains incomplete, or could not be verified.
- Record the affected work items and any available identifiers or links.
- Identify any required manual action.
- Do not claim that the complete plan was published.
- Do not silently broaden the authorization to cover corrective or additional work outside its scope.

Update the milestone planning record's publication history with the actual result.

The milestone's planning-record status may be marked **Published** only after the authorized operational milestone and work-item inventory have been successfully published and reconciled against the approved plan. Approval or publication authorization alone does not make the milestone Published. If publication is partial or cannot be verified, preserve the accurate partial result and do not mark the complete publication as successful.

After successful publication and reconciliation, hand off the published inventory to the Engineering Manager. The handoff begins the separate engineering planning workflow; it does not transfer product ownership or grant engineering authorization.

## Boundaries

- This Skill owns product-level decomposition into work items, their purpose, bounded scope, acceptance criteria, Deliverable Groups, dependencies, and product-plan validation.
- It may publish approved product work in the product's established delivery system only after exact-version work-item plan approval and separate publication authorization.
- It does not create engineering implementation plans, prescribe technical approaches, allocate code or file changes, define engineering implementation sequence or test strategy, or implement Issues.
- The Product Owner may edit local planning records but must not create branches, stage or commit changes, push, or create pull requests. Repository-documentation delivery remains with the Engineering Manager.
- Milestone-definition approval, work-item plan approval, planning-publication authorization, engineering Plan Approval, Implementation Auth, and Delivery Auth are distinct gates.
- Parent Issue authorization never authorizes child implementation. Each Issue follows its own applicable AI-SDT gates.
- Requirements Analyst coordination goes through the Engineering Manager.
- Use the product's established delivery system. Do not impose GitHub on other products or invent unsupported publication infrastructure.
- Do not create a parallel operational tracker, additional GitHub fields, or a new classification taxonomy.
- Do not silently change approved milestone scope, work-item scope, acceptance criteria, priorities, or commitments.
- Do not infer approval or authorization from silence, status fields, tool permissions, or a general request to continue.
- Preserve publication history and report partial or unverifiable results accurately.
