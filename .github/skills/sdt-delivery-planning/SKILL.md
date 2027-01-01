---
name: sdt-delivery-planning
description: Decompose an approved product milestone into Deliverable Groups and GitHub Issues with bounded scope and acceptance criteria, validate the product work-item plan, and publish only after explicit approval and authorization.
---

# Delivery Planning

## Purpose

Turn an approved product milestone into a complete, coherent, verifiable work-item plan: Deliverable Groups and GitHub Issues with clear purpose, bounded scope, and acceptance criteria.

**Product planning sequence:** Roadmap → Milestones → Deliverable Groups → Issues (scope and acceptance criteria) → Dependencies → Validation → Approval → Publication.

This Skill performs product-level work decomposition. It does **not** create an engineering implementation plan, prescribe technical implementation approaches, allocate engineering file/module changes, or define the engineering implementation sequence and test strategy. After publication, the Engineering Manager coordinates the separate Issue-level engineering implementation plan and execution workflow.

Follow the Product Owner agent definition, the approved milestone planning record, and shared AI-SDT instructions. The Product Owner agent owns lifecycle orchestration; the Engineering Manager retains engineering implementation planning and execution coordination.

## Entry conditions

- The target product and its established delivery system are verified.
- The milestone has explicit Product Owner approval and a durable planning baseline.
- The current milestone scope, existing work items, relevant delivery-tracking configuration, and actual product/repository state can be inspected.

For this repository, the established delivery system is GitHub Milestones, Issues, and the GitHub Project. For another product, use its existing delivery records and tracking configuration instead. If no suitable delivery system or supported publication capability exists, prepare the approved work-item inventory and stop before publication rather than inventing a new framework.

If the milestone is not approved or its baseline is materially stale, stop and return to Milestone Planning.

## Procedure

### 1. Reconstruct the product work baseline

Review:
- Approved milestone objective, outcome, scope, exclusions, and completion criteria.
- Product requirements, decisions, architecture, constraints, and relevant standards.
- Existing work-item records, dependencies, and delivery-tracking metadata. For this repository, inspect GitHub Milestones, Issues/sub-issues, Issue Type, Priority, Size, Severity where applicable, and current GitHub Project state.
- Actual implementation, tests, merged PRs, and relevant technical foundations.

Reconcile intended, tracked, and actual state. Do not assume planned work is unimplemented or closed Issues prove the milestone outcome. Identify existing work that can satisfy scope and gaps that remain.

### 2. Inventory product work before decomposing

Draft the complete set of meaningful capabilities, foundations, documentation, testing, migration, and integration work needed to achieve the milestone.

Decompose around independently verifiable outcomes:
- Allow foundational and technical Issues where they are necessary to deliver the product outcome.
- Avoid micro-Issues that add coordination without independent value.
- Split a capability when its size, risk, dependencies, or verification make a single Issue unwieldy.
- Independent completion does not imply independent implementation; explicit prerequisites are allowed.
- Do not force every Issue to be user-facing.

For each candidate work item (a GitHub Issue in this repository), define:
- Clear title.
- Purpose and context.
- Intended result and bounded scope.
- Explicit inclusions and exclusions.
- Issue-specific, verifiable acceptance criteria.
- Relevant dependencies and constraints.
- For GitHub Issues, Issue Type, Priority, and Size using the live repository's configured values, plus Severity only for Bug Issues.
- For another delivery system, use only its existing relevant classifications; do not invent fields or a parallel taxonomy.

Keep product requirements, Issue scope, and acceptance criteria distinct from engineering implementation guidance. Issues describe the required work and verifiable result; they do not contain the engineering team's implementation plan. Avoid duplicating general Definition of Done content in every Issue.

When meaningful requirements elicitation, analysis, or validation is needed, identify the specific questions and ask the Engineering Manager to coordinate the Requirements Analyst. Provide the product context, scope, and unresolved questions; do not bypass EM coordination. Reconcile the returned analysis with product intent and obtain the human Product Owner's decisions where required before finalizing affected Issues.

### 3. Analyze Deliverable Groups and optional classifications

Deliverable Groups organize related work within this milestone. They are milestone-specific and do not establish a universal taxonomy. Groups may be created, combined, split, renamed, or removed as understanding improves.

Consider whether these planning-only classifications help explain the work:
- **Phase:** A chronological stage or progression.
- **Track:** An ongoing work area or responsibility that may span milestones.
- **Deliverable Group:** A related capability, outcome, or work package within this milestone.

Treat these classifications as an experiment in the planning record only. Do not add GitHub fields or labels for them. Do not force a classification: an Issue may have none or more than one when justified. Briefly explain non-obvious assignments. Assess usefulness after the initial inventory and retain, combine, or discard classifications based on actual value. They do not determine publication, dependencies, authorization, or execution.

### 4. Analyze product work dependencies after the initial inventory

Once the complete initial Issue and Deliverable Group inventory exists, analyze dependencies across Issues and groups.

Consider dependency types such as:
- Functional or behavioral prerequisite.
- Technical or data foundation.
- Integration.
- Validation or verification.
- Product Owner decision or external prerequisite.

Distinguish a true prerequisite from a useful ordering preference. Not every dependency implies a strict sequential block.

Dependency analysis may reveal missing work, oversized or undersized Issues, required splits/merges, acceptance-criteria changes, or a milestone-level problem. Revise the inventory and repeat dependency analysis after material changes.

### 5. Validate the complete product work-item plan

Perform lightweight checks during decomposition and a comprehensive validation after the full inventory and dependencies exist.

Validate:
- Every milestone outcome and completion criterion is covered.
- No unnecessary or out-of-scope work is included.
- Issue purpose, scope, and acceptance criteria are complete and testable.
- No gaps, duplication, contradictions, or ambiguous ownership exist.
- Deliverable Groups are coherent and useful.
- Dependencies are complete, correctly directed, and feasible.
- Sequencing and parallelism are realistic.
- Necessary foundational, integration, migration, documentation, and verification work is represented as product work items where it is within the approved milestone; technical implementation choices remain for the engineering team to determine during Issue-level implementation planning.
- Priority, size, and Issue Type are appropriate and consistent with live configuration.
- Assumptions, risks, unresolved decisions, and constraints are explicit.
- The complete plan remains traceable to the approved milestone and product strategy.

Use three finding dispositions:
- **Blocking:** Must be resolved before plan approval/publication.
- **Needs Product Owner discussion:** A material product choice or trade-off requires user judgment.
- **Non-blocking observation:** Does not prevent approval but should be recorded.

Obtain independent analysis when the size, uncertainty, risk, or cross-disciplinary nature warrants it. When multiple specialists are involved, gather their independent assessments before any group discussion where practical. The plan author must not count their own review as independent validation. Identify disagreements and gaps, then use targeted collaboration to resolve them; preserve evidence and any reasoned unresolved alternatives. Do not suppress a valid concern to obtain a clean result.

### 6. Resolve uncertainty proportionately

- **Investigate independently** when evidence can resolve the question without changing approved direction.
- **Recommend and discuss** when options and trade-offs need user consideration.
- **Require a Product Owner decision** when approved scope, outcomes, priority, material risk, or commitments would change.

Pause affected work only, unless the uncertainty compromises the integrity of the complete plan. Record material assumptions with rationale, affected scope, risk, and conditions for revisiting them.

### 7. Version and present the complete work-item plan for approval

Maintain the complete work-item plan in the durable milestone planning record in the local product repository. The Product Owner may edit this record but must not create a branch, commit, push, or PR; hand repository-documentation delivery to the Engineering Manager under the existing workflow. Give the work-item plan a separate whole-number **Work-item plan version**, beginning at Version 1. Increment by one for each materially revised complete inventory presented for approval; editorial-only changes may retain the version. Preserve prior versions and approval/publication history. A material change after approval invalidates the prior work-item approval and publication authorization for the changed version.

Update the durable milestone planning record with:
- Baseline and roadmap assessment.
- Milestone definition and approved scope.
- Deliverable Groups.
- Complete Issue inventory and acceptance criteria.
- Optional planning classifications and rationale.
- Dependency map and sequencing.
- Validation findings, evidence, and dispositions.
- Assumptions, risks, open decisions, and approval history.

Present the complete current plan to the Product Owner in a reviewable form. Clearly distinguish approved facts from proposals and unresolved matters. Revise the complete plan in response to feedback. Do not publish Issues or GitHub Milestone changes while the plan is being negotiated.

Require explicit approval of the exact complete work-item plan version, including the Issue inventory, scope, and acceptance criteria. Record the approving authority, date, and exact version. Approval establishes the product work-item planning baseline; it does not authorize publication or implementation.

### 8. Obtain separate publication authorization

After work-item-plan approval, ask for explicit authorization to publish the approved GitHub Milestone and Issue inventory. Do not infer publication authorization from plan approval, a request to continue, or a status field. Record the explicit authorization, its date, approving authority, exact work-item plan version, and authorized publication scope in the planning record. This is a product-planning publication record, not a new native Issue authorization field. It authorizes only the specified GitHub Milestone and Issue writes; it does not authorize a repository commit or PR for the planning document.

Publication authorization covers only the specified approved milestone and Issue records. If the work-item plan changes materially after approval, present the revised version for renewed approval and obtain publication authorization for that revised version. A material change to the milestone definition also requires the milestone reapproval described in the Milestone Planning Skill. Reassess the work-item plan against the revised milestone; if its scope, coverage, or traceability changes materially, increment the work-item plan version and obtain renewed work-item approval and publication authorization before publishing the revised inventory.

### 9. Publish and reconcile

Only after exact work-item-plan approval and explicit publication authorization:

For this repository's GitHub delivery model:
1. Re-read the milestone planning record and relevant GitHub state to detect intervening changes.
2. Create or update the GitHub Milestone and Issues/sub-issues using the approved plan and existing project conventions.
3. Use native Issue Type, Priority, Size, and Severity only for Bugs. Do not invent Work Type fields or custom classifications.
4. Preserve existing unrelated Issue content and records. Do not duplicate full milestone planning detail in every Issue.
5. Keep the planning record linked to the GitHub Milestone and Issues.
6. Do not set, clear, or change Plan Approval, Implementation Auth, or Delivery Auth. The Product Owner controls those native Issue Fields.
7. Do not change Issue Status or infer that publication authorizes implementation.
8. Re-read all created or updated records and verify title, body, acceptance criteria, parent/child relationships, dependencies, milestone association, and Project metadata where available.
9. Record publication reconciliation, exact URLs/IDs, any failures, and remaining manual actions in the planning record.
10. Hand the published product work-item inventory to the Engineering Manager. The EM coordinates the separate engineering implementation plan for each Issue under the existing workflow; the Product Owner's work-item approval and publication authorization do not approve that implementation plan or satisfy Plan Approval, Implementation Auth, or Delivery Auth.

For another product, use only its established delivery records and supported publication capabilities. If those are unavailable or unclear, provide the approved inventory and report the publication limitation; do not invent a tool, system, or authorization model.

If a write fails or cannot be verified, report the exact partial result. Do not claim the plan was fully published.

## Boundaries

- This Skill defines and, when explicitly authorized, publishes product work items in the product's established delivery system (GitHub Milestones and Issues with scope and acceptance criteria for this repository); it does not create engineering implementation plans or implement Issues. Repository-documentation commits and PRs remain with the Engineering Manager under the existing workflow.
- Milestone-definition approval, work-item-plan approval, planning-publication authorization, engineering Plan Approval, Implementation Auth, and Delivery Auth are separate.
- Parent Issue authorization never authorizes child implementation; each Issue follows the existing AI-SDT gates.
- Do not create a parallel operational tracker or additional GitHub fields.
- Do not change approved scope, acceptance criteria, or priorities without the required Product Owner decision.
