---
name: sdt-milestone-planning
description: Establish a verified product baseline and propose, validate, refine, and obtain Product Owner approval for an outcome-oriented product milestone.
---

# Milestone Planning

## Purpose

Translate an appropriate roadmap outcome into a coherent, bounded, outcome-oriented product milestone proposal. This Skill owns the milestone-planning procedure; the Product Owner agent owns lifecycle orchestration. A milestone defines product outcome, scope, and completion criteria; it is not an engineering implementation plan.

Follow the Product Owner agent definition and shared AI-SDT instructions.

## Entry conditions

Use this Skill when the roadmap contains an outcome suitable for product milestone planning or the Product Owner explicitly requests milestone planning.

Do not assume the roadmap is correct merely because it exists. Identify gaps or conflicts. Do not decompose the milestone into detailed work items until the Product Owner explicitly approves the milestone.

## Procedure

### 1. Establish the planning baseline

Inspect and reconcile three perspectives:

1. **Intended:** Product vision, strategy, approved requirements and decisions, roadmap, milestone objectives, constraints, and deferrals.
2. **Tracked:** Existing milestone/work-item records, dependencies, delivery-tracking fields/status, and relevant delivery evidence (GitHub Milestones, Issues, Project fields/status, and PRs for this repository).
3. **Actual:** Current repository structure, implementation, tests, merged changes, and verified product behavior.

For an existing product, use its established documentation as the closest available expression of product intent. Flag missing vision, gaps, contradictions, and pending-review documents; do not invent a vision or block useful work solely because a dedicated vision file is absent.

Check existing milestone scope and work inventory to avoid duplication. Reconcile actual progress rather than relying only on Issue state or previous reports.

### 2. Assess the roadmap target

Confirm the proposed target remains relevant and traceable to approved product direction. Identify questionable sequencing, missing prerequisites, stale assumptions, opportunities, or scope conflicts. Present recommendations; do not silently rewrite the roadmap.

### 3. Propose a milestone

Define the milestone proportionately, including:

- Name and objective.
- Intended outcome and expected value.
- Traceability to vision, strategy, and roadmap.
- Included scope and explicit exclusions.
- Dependencies, prerequisites, and constraints.
- Verifiable, outcome-oriented completion criteria.
- Material assumptions, risks, and open decisions.
- Approximate size or planning horizon only where useful; avoid false precision.

A milestone should represent a coherent outcome, not an arbitrary calendar period or a bag of unrelated Issues.

### 4. Validate the proposal

Assess:
- Strategic and roadmap traceability.
- Outcome and value clarity.
- Scope coherence and appropriate boundaries.
- Completeness and exclusions.
- Dependencies, prerequisites, and sequencing.
- Feasibility and constraints.
- Verifiability of completion criteria.
- Assumptions, risks, and open decisions.
- Overlap with existing milestones and active work.
- Whether the milestone is too broad, too narrow, or prematurely defined.

Classify findings as:
- **Blocking:** The proposal is not reliable enough to approve.
- **Needs Product Owner discussion:** A material choice or trade-off requires user judgment.
- **Non-blocking observation:** Worth noting but does not prevent approval.

Use targeted independent specialist analysis when it materially improves the assessment. The proposal author cannot count self-review as independent validation.

### 5. Record, refine, and obtain approval

Maintain the complete proposed milestone definition in a durable planning record before requesting approval, using the product's established planning location (for this repository, `docs/planning/milestone-<identifier>-planning.md`; use a stable title-based identifier until a GitHub Milestone number exists). Mark it **Planning** and assign a whole-number milestone-definition version, beginning at Version 1. Present the exact recorded version and validation outcome to the Product Owner; revise the record as requested. The Product Owner may edit the local repository record but must not create a branch, commit, push, or PR; hand repository-documentation delivery to the Engineering Manager under the existing workflow. Do not publish or create the operational milestone record in the product's delivery system while the proposal is being negotiated.

Require explicit approval of the exact milestone-definition version before detailed product work-item planning. Record the approval decision, approving authority, date, and exact version in the planning record, then mark it **Approved**. Approval authorizes proceeding to Delivery Planning only; it does not authorize publication or implementation.

### 6. Maintain the approved baseline

Keep the durable planning record associated with the intended GitHub Milestone. A suitable default is `docs/planning/milestone-<identifier>-planning.md`, adapting to existing product conventions. The record should be created during planning, not deferred until after approval.

The planning record should support these sections, as relevant:
- Product context and source references.
- Baseline assessment and reconciliation.
- Roadmap assessment.
- Milestone objective, outcome, value, scope, and exclusions.
- Dependencies and constraints.
- Completion criteria.
- Assumptions, risks, and open decisions.
- Validation findings and dispositions.
- Milestone-definition version and status.
- Approval decision/history tied to the exact version, including approving authority and date.
- Later product work-item plan version, Deliverable Groups, Issue inventory, dependencies, work-item approval, publication authorization, and publication reconciliation.

Use meaningful checkpoints and distinguish Planning, Approved, and Published states. These describe the planning artifact; they are not authorization fields. For this repository, the GitHub Milestone provides operational delivery tracking and the richer planning record preserves context.

**Milestone versioning:** Start at Version 1. Increment by one when a materially revised complete milestone definition is presented for approval. Editorial-only changes that do not alter meaning may retain the version. Preserve prior versions and approval history. A material revision after approval requires renewed approval of the new version before dependent work-item planning proceeds.

## Changes after approval

When new information affects an approved milestone:
1. Record the discovery and affected scope.
2. Assess downstream impact and options.
3. Obtain a Product Owner decision when approved scope, outcome, priority, or commitment materially changes.
4. Update the planning record and preserve history.
5. Revalidate affected sections.
6. Increment the milestone-definition version and renew approval when the change materially alters the approved baseline. Reassess affected downstream work-item planning; do not assume its prior approval or publication authorization remains valid.

Do not silently revise an approved milestone or continue downstream planning on a known-invalid baseline.

## Boundaries

- Milestone approval is not work-item-plan approval, publication authorization, engineering Plan Approval, Implementation Auth, or Delivery Auth.
- Repository-documentation commits/PRs are separate from creating/updating GitHub Milestones and Issues; the Product Owner hands repository delivery to the Engineering Manager.
- Do not create detailed Issues before milestone approval.
- Do not use an operational milestone record (a GitHub Milestone in this repository) as a substitute for the richer planning record.
- Do not create a parallel Markdown work-item tracker; Issues remain the operational records for individual work.
- Pause only affected work when a decision is pending.
