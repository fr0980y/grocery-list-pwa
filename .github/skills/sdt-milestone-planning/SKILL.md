---
name: sdt-milestone-planning
description: Establish a verified product baseline and propose, validate, refine, and obtain Product Owner approval for an outcome-oriented delivery milestone.
---

# Milestone Planning

## Purpose

Translate an appropriate roadmap outcome into a coherent, bounded, outcome-oriented milestone proposal. This Skill owns the milestone-planning procedure; the Product Owner agent owns lifecycle orchestration.

Follow the Product Owner agent definition and shared AI-SDT instructions.

## Entry conditions

Use this Skill when the roadmap contains an outcome suitable for delivery planning or the Product Owner explicitly requests milestone planning.

Do not assume the roadmap is correct merely because it exists. Identify gaps or conflicts. Do not decompose the milestone into detailed Issues until the Product Owner explicitly approves the milestone.

## Procedure

### 1. Establish the planning baseline

Inspect and reconcile three perspectives:

1. **Intended:** Product vision, strategy, approved requirements and decisions, roadmap, milestone objectives, constraints, and deferrals.
2. **Tracked:** Existing GitHub Milestones, Issues, sub-issues, dependencies, Project fields/status, and relevant PRs.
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

### 5. Refine and obtain approval

Present the complete milestone proposal and validation outcome to the Product Owner. Revise as requested. Do not publish or create the GitHub Milestone while the proposal is being negotiated.

Require explicit approval of the exact milestone definition before detailed delivery decomposition. Approval establishes a durable planning baseline and authorizes proceeding to Delivery Planning only; it does not authorize publication or implementation.

### 6. Record the approved baseline

After explicit approval, create or update a durable planning record associated with the intended GitHub Milestone. A suitable default is `docs/planning/milestone-<number>-planning.md`, adapting to existing product conventions.

The planning record should support these sections, as relevant:
- Product context and source references.
- Baseline assessment and reconciliation.
- Roadmap assessment.
- Milestone objective, outcome, value, scope, and exclusions.
- Dependencies and constraints.
- Completion criteria.
- Assumptions, risks, and open decisions.
- Validation findings and dispositions.
- Approval decision and history.
- Later Deliverable Groups, Issue inventory, dependencies, and publication reconciliation.

Use meaningful checkpoints and distinguish at least Planning, Approved, and Published states. These describe the planning artifact; they are not authorization fields. Keep GitHub Milestone for operational delivery tracking and the richer planning record for context.

## Changes after approval

When new information affects an approved milestone:
1. Record the discovery and affected scope.
2. Assess downstream impact and options.
3. Obtain a Product Owner decision when approved scope, outcome, priority, or commitment materially changes.
4. Update the planning record and preserve history.
5. Revalidate affected sections.
6. Renew milestone approval when the change materially alters the approved baseline.

Do not silently revise an approved milestone or continue downstream planning on a known-invalid baseline.

## Boundaries

- Milestone approval is not delivery-plan approval, publication authorization, Implementation Auth, or Delivery Auth.
- Do not create detailed Issues before milestone approval.
- Do not use GitHub Milestone creation as a substitute for the richer planning record.
- Do not create a parallel Markdown work-item tracker; Issues remain the operational records for individual work.
- Pause only affected work when a decision is pending.
