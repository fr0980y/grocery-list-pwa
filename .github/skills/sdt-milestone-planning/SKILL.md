---
name: sdt-milestone-planning
description: Establish a verified product baseline and propose, validate, refine, and obtain Product Owner approval for an outcome-oriented product milestone.
---

# Milestone Planning

## 1. Purpose

Translate an appropriate roadmap outcome into a coherent, bounded, outcome-oriented product milestone proposal.

A milestone defines:

- The product outcome to pursue.
- The value the outcome is intended to create.
- The product scope and explicit exclusions.
- Important dependencies and constraints.
- Verifiable completion criteria.

A milestone is a product planning artifact. It is not a detailed product work-item inventory, an engineering implementation plan, or a delivery schedule.

The Product Owner agent owns lifecycle orchestration and milestone responsibility. This Skill owns the specialized milestone-planning procedure.

Follow the Product Owner agent definition and applicable shared AI-SDT instructions. Product-specific records and approved decisions remain authoritative.

## 2. Entry conditions

Use this Skill when:

- The approved roadmap contains an outcome or opportunity suitable for milestone planning.
- The Product Owner explicitly requests milestone planning.
- An existing milestone requires material reassessment or revision.
- New evidence or delivery findings may invalidate an approved milestone.

Before proceeding, establish whether the product has sufficient strategic direction and context to define a meaningful milestone.

Do not assume the roadmap is correct merely because it exists. Assess whether its target remains relevant, coherent, and supported by approved product direction.

If important strategic questions remain unresolved, identify them and use the appropriate Product Owner Skill or specialist collaboration.

Do not invent product direction to fill gaps.

### 2.1 Respect the planning sequence

The normal product planning sequence is:

1. Product vision and discovery establish product intent and understanding.
2. Product strategy establishes strategic choices and intended outcomes.
3. Roadmap Planning establishes prioritized product outcomes and opportunities.
4. Milestone Planning defines a bounded product outcome for approval.
5. Delivery Planning defines the complete product work-item inventory for an approved milestone.
6. The Engineering Manager and engineering team establish separate engineering implementation plans under the engineering workflow.

Some activities may be revisited as new information emerges.

Do not decompose a proposed milestone into detailed product work items before the Product Owner explicitly approves the exact milestone-definition version.

## 3. Establish the planning baseline

Before proposing or revising a milestone, reconstruct the product's intended, tracked, and actual state.

Inspect and reconcile three perspectives.

### 3.1 Intended: What the product is supposed to achieve

Inspect relevant authoritative sources, including:

- Product Profile.
- Product vision and product description.
- Product discovery findings.
- Approved product strategy.
- Approved roadmap and intended outcomes.
- Approved requirements.
- Product Decision Records (PDRs).
- Relevant Technical Decision Records (TDRs).
- Existing milestone definitions and planning records.
- Explicit scope boundaries, constraints, and deferrals.
- Previous Product Owner decisions affecting the target outcome.

For an existing product, use its established documentation as the closest available expression of product intent.

Flag missing vision documentation, gaps, contradictions, and pending-review documents. Do not invent a vision or block useful planning solely because a dedicated vision document is absent.

### 3.2 Tracked: What the delivery system says is planned or underway

Inspect relevant delivery records.

For the Grocery List PWA, these include:

- GitHub Milestones.
- GitHub Issues.
- GitHub Project fields and Issue Status.
- Issue descriptions and acceptance criteria.
- Dependencies and relationships.
- Pull requests and their merge state.
- Relevant completion evidence and delivery records.

For other products, use their established delivery system.

Determine:

- Which work items exist.
- Which are approved and published.
- Which remain proposed or unpublished.
- Which are open, closed, deferred, or otherwise dispositioned.
- Which dependencies are recorded.
- Which milestones and work-item plans already cover the target outcome.

Do not treat operational status as proof that the underlying product outcome has been achieved.

### 3.3 Actual: What has been implemented and verified

Inspect relevant product and repository evidence, such as:

- Current repository structure.
- Implemented domain behavior and user-facing capabilities.
- Data models and persistence.
- Tests and test coverage.
- Test execution evidence.
- Merged changes.
- Relevant production or runtime behavior, where available.
- Known defects and limitations.
- Actual product behavior.

Distinguish source-code inspection from demonstrated behavior.

For example:

- Finding an implementation does not prove it works correctly.
- Finding a test does not prove the test currently passes.
- Finding a merged PR does not prove the intended outcome has been achieved.
- Finding a closed Issue does not prove its acceptance criteria or broader milestone outcome were satisfied.

Use the strongest available evidence and state its limitations.

### 3.4 Reconcile the three perspectives

Compare intended, tracked, and actual state.

Identify:

- Intended capabilities that have not been implemented.
- Implemented capabilities that are missing from planning records.
- Work already covered by existing milestones or Issues.
- Work that is tracked but appears unnecessary or obsolete.
- Incomplete or conflicting records.
- Unverified claims of completion.
- Work in progress that may affect the proposed milestone.
- Scope or sequencing discrepancies.
- Dependencies not reflected in the delivery system.

Do not rely exclusively on Issue state, previous reports, or documentation summaries.

Do not automatically treat every discrepancy as a milestone blocker. Assess its effect on the proposed outcome, scope, dependencies, and completion criteria.

### 3.5 Assess baseline confidence

For material findings, identify whether they are:

- Verified.
- Supported by partial evidence.
- Reported but not independently verified.
- Contradicted by available evidence.
- Unknown or not investigated.

Identify gaps that could materially affect the milestone definition.

Do not claim a complete baseline when important areas remain unexamined.

## 4. Assess the roadmap target

Confirm that the proposed milestone remains relevant and traceable to approved product direction.

Evaluate:

- Alignment with approved vision and strategy.
- Relationship to the roadmap outcome.
- Expected product and user value.
- Whether the opportunity remains important.
- Whether the proposed scope is appropriate.
- Whether the target depends on unresolved decisions.
- Whether sequencing remains sensible.
- Whether existing milestones already cover the outcome.
- Whether actual product progress changes what remains necessary.

Identify questionable sequencing, missing prerequisites, stale assumptions, overlapping scope, or newly discovered opportunities.

If the target no longer makes sense, explain why and recommend the appropriate response.

Possible responses include:

- Proceed with the target as planned.
- Refine the proposed milestone.
- Reconsider roadmap priority.
- Obtain additional discovery evidence.
- Reassess product strategy.
- Defer the opportunity.
- Abandon the proposed milestone.

Present recommendations without silently rewriting the approved roadmap.

If the roadmap itself requires a material change, use Roadmap Planning and obtain the required Product Owner decision before treating the revised direction as approved.

## 5. Propose the milestone

Define the milestone proportionately, with enough detail to support meaningful review and approval.

### 5.1 Milestone identity and objective

Define:

- A clear, concise name.
- A unique or stable identifier.
- A specific objective.
- The intended product outcome.

The objective should communicate what the milestone is intended to accomplish, not merely describe a category of work or a collection of features.

A milestone should represent a coherent outcome, not an arbitrary calendar period or a bag of unrelated Issues.

### 5.2 Intended outcome and value

Explain:

- What should become possible or improve.
- Who benefits, where relevant.
- Why the outcome matters.
- How it contributes to product strategy and roadmap direction.
- What evidence could demonstrate success.

Distinguish the intended outcome from the outputs required to achieve it.

A milestone may require several capabilities, but the completion criteria should establish whether the intended product result has been achieved.

### 5.3 Strategic and roadmap traceability

Identify relevant relationships to:

- Product vision.
- Strategic outcomes and choices.
- Approved roadmap item or outcome.
- Relevant product decisions.
- Approved requirements.

Explain the relationship rather than merely listing document references.

If traceability is unclear, identify the missing decision or planning work.

### 5.4 Included scope

Define the product capabilities, behaviors, or changes that belong within the milestone.

Scope should be sufficiently clear to:

- Establish the milestone's boundaries.
- Support meaningful completion criteria.
- Guide later product work-item decomposition.
- Prevent unrelated work from being included.
- Make material scope changes recognizable.

Do not define every individual Issue at this stage.

### 5.5 Explicit exclusions

Identify important related work that is not included.

Exclusions may cover:

- Adjacent capabilities.
- Optional enhancements.
- Future opportunities.
- Unresolved ideas.
- Technical or operational work outside the product outcome.
- Existing capabilities that do not require modification.

Exclusions help prevent scope ambiguity and accidental expansion.

Do not list irrelevant exclusions merely to make the document longer.

### 5.6 Dependencies, prerequisites, and constraints

Identify relevant:

- Functional dependencies.
- Technical dependencies.
- Integration dependencies.
- Validation dependencies.
- Decisions that must be resolved.
- External prerequisites.
- Product constraints.
- Organizational constraints.

Explain how each material dependency affects the milestone.

Distinguish prerequisites that must be satisfied before work begins from dependencies that can be resolved during planning or delivery.

Do not prescribe engineering implementation sequencing.

When technical uncertainty materially affects feasibility, obtain appropriate engineering input through the Engineering Manager.

### 5.7 Completion criteria

Define criteria that establish whether the milestone outcome has been achieved.

Criteria should be:

- Clear and unambiguous.
- Relevant to the intended outcome.
- Verifiable using appropriate evidence.
- Consistent with approved scope.
- Specific enough to support later validation.
- Free of unrelated requirements.

Distinguish between:

- Product behavior that must exist.
- Quality or integrity conditions that must hold.
- User or operational outcomes that can be demonstrated.
- Evidence required to support a completion claim.

Where a criterion requires a particular test, demonstration, or other verification method, identify that need at the product level without creating an engineering test plan.

Avoid criteria that merely say work is complete, Issues are closed, or code has been merged.

### 5.8 Assumptions and risks

Record material assumptions and risks that could affect the milestone.

For each important assumption, consider:

- What is assumed.
- Why the assumption is currently reasonable.
- Available supporting evidence.
- Which scope or decisions depend on it.
- What happens if it proves false.
- When it should be revisited.

For each material risk, consider its potential impact and whether mitigation or a Product Owner decision is needed.

Do not create a separate assumption or risk registry when an existing authoritative product record is appropriate.

### 5.9 Open decisions

Identify unresolved decisions that could materially affect:

- Milestone objective.
- Intended outcome.
- Scope or exclusions.
- Dependencies.
- Completion criteria.
- Priority or commitment.

Separate decisions requiring the human Product Owner from questions that can be resolved through further analysis or specialist input.

Do not hide material decisions inside general assumptions.

### 5.10 Size and planning horizon

Estimate milestone size or planning horizon only when useful.

Use an appropriate qualitative assessment where uncertainty is high.

Avoid false precision, unsupported duration estimates, or detailed schedules.

A milestone should be bounded by its outcome and scope, not defined solely by an arbitrary date.

## 6. Validate the milestone proposal

Assess the complete proposal before presenting it for approval.

### 6.1 Validation dimensions

Evaluate:

**Strategic alignment**
- Does the milestone support approved product vision and strategy?
- Is it traceable to an appropriate roadmap outcome?
- Does it conflict with approved product decisions?

**Outcome and value**
- Is the intended outcome clear?
- Is its value understandable?
- Is it appropriate for the product's current priorities?

**Scope and boundaries**
- Is the included scope coherent?
- Are important exclusions explicit?
- Is the milestone appropriately bounded?
- Does it avoid unrelated work?

**Completeness**
- Are the necessary product capabilities and conditions represented?
- Are important prerequisites identified?
- Are assumptions and open decisions visible?

**Dependencies and sequencing**
- Are material dependencies understood?
- Are prerequisites realistic?
- Are unresolved decisions likely to block progress?
- Are proposed relationships consistent with existing work?

**Feasibility**
- Is the milestone plausible within known constraints?
- Are material technical uncertainties identified?
- Is appropriate specialist input available where needed?

**Completion criteria**
- Can each criterion be evaluated?
- Do the criteria demonstrate the intended outcome?
- Are verification expectations appropriate?
- Are there important gaps or ambiguous terms?

**Risk and uncertainty**
- Are material assumptions documented?
- Are significant risks understood?
- Is the proposal honest about incomplete evidence?

**Existing work and overlap**
- Does the milestone duplicate existing scope?
- Does it conflict with active or approved work?
- Has already completed work been accounted for?
- Is the remaining work appropriate for a new milestone?

**Appropriate granularity**
- Is the milestone too broad?
- Is it too narrow to represent a meaningful outcome?
- Is it prematurely detailed?
- Would further discovery or strategic work be more appropriate?

### 6.2 Classify findings

Classify each material finding as one of:

- **Blocking:** The proposal is not sufficiently reliable or complete to approve. A material issue must be resolved or explicitly dispositioned before approval.
- **Needs Product Owner discussion:** A material choice or trade-off requires the human Product Owner's judgment.
- **Non-blocking observation:** Worth recording, but it does not prevent approval.

Explain why each finding has its classification.

Do not label routine documentation improvements or unrelated process gaps as blockers without explaining their impact on the milestone.

### 6.3 Distinguish findings from decisions

A finding identifies an issue or uncertainty.

A decision determines what should be done about it.

Do not treat a finding as resolved merely because it has been documented.

For material decisions, record the chosen disposition and its rationale.

### 6.4 Use independent specialist analysis when useful

Request targeted independent analysis when it materially improves confidence in the proposal.

Relevant perspectives may include:

- Requirements completeness.
- Product usability or accessibility.
- Technical feasibility.
- Architecture or integration dependencies.
- Security and privacy implications.
- Quality and verification considerations.
- Risk and scope coherence.

Use existing specialist roles and capabilities.

The proposal author cannot count self-review as independent validation.

Preserve material disagreements, evidence, and dispositions.

Do not create unnecessary review activity when the proposal is straightforward and the available evidence is sufficient.

## 7. Record and refine the proposal

Maintain the complete proposed milestone definition in a durable planning record before requesting approval.

### 7.1 Select the planning record location

Use the product's established planning location and conventions.

For the Grocery List PWA, use:

`docs/planning/milestone-<identifier>-planning.md`

Until a GitHub Milestone number exists, use a stable title-based identifier.

Do not create duplicate planning records for the same milestone.

If an existing milestone already has a planning record, update that authoritative record rather than starting a competing document.

### 7.2 Record the complete definition

The planning record should contain the proposed milestone definition and enough context to support review and future reconciliation.

Include relevant sections such as:

- Product context and source references.
- Baseline assessment and evidence.
- Intended, tracked, and actual state reconciliation.
- Roadmap assessment.
- Milestone identity and objective.
- Intended outcome and value.
- Vision, strategy, and roadmap traceability.
- Included scope and exclusions.
- Dependencies, prerequisites, and constraints.
- Completion criteria.
- Assumptions and risks.
- Open decisions.
- Validation findings and dispositions.
- Milestone-definition version.
- Planning status.
- Approval decision and history.

Do not defer creation of the planning record until after approval.

### 7.3 Assign the milestone-definition version

Start at **Version 1**.

A milestone-definition version represents the complete proposed or approved milestone definition, not an individual section or an editing session.

Increment the version by one when a materially revised complete milestone definition is presented for approval.

Material changes include changes to:

- Objective or intended outcome.
- Included scope or exclusions.
- Important dependencies or constraints.
- Completion criteria.
- Other elements that change the meaning or commitment of the milestone.

Editorial changes that do not alter meaning may retain the existing version.

Do not increment the version for every minor correction.

### 7.4 Maintain the planning status

Use the planning record to distinguish the milestone's planning state.

The principal states are:

- **Planning:** The milestone definition is being developed, reviewed, or negotiated.
- **Approved:** The exact milestone-definition version has received explicit Product Owner approval.
- **Published:** The applicable downstream planning and publication requirements have been satisfied and the milestone is represented in the product's delivery system.

Use additional descriptive states when useful, such as deferred, superseded, or cancelled.

These are planning-record states. They are not GitHub Issue authorization fields, Project Issue Status values, or substitutes for explicit authorization.

Do not mark a milestone Approved before the required decision has been obtained and recorded.

Do not mark it Published merely because its planning record exists.

### 7.5 Refine the proposal

Revise the planning record as findings are resolved and the Product Owner provides direction.

For each material revision:

- Update the complete milestone definition.
- Reassess affected validation findings.
- Recheck traceability and dependencies.
- Preserve relevant previous versions.
- Increment the version when the definition materially changes.
- Keep the planning status accurate.

Do not present an obsolete version for approval.

### 7.6 Respect repository-documentation boundaries

The Product Owner may edit local planning documentation within its authority.

The Product Owner must not create a branch, stage, commit, push, or create a pull request.

Hand repository-documentation delivery to the Engineering Manager under the existing workflow.

This is separate from authorized publication of approved product planning artifacts into the product's delivery system.

## 8. Present the milestone for approval

Once the proposal is sufficiently complete and validation findings have been resolved or appropriately dispositioned, present it to the human Product Owner.

### 8.1 Present the exact recorded version

Identify:

- Milestone name and identifier.
- Exact milestone-definition version.
- Intended outcome and value.
- Included scope and exclusions.
- Completion criteria.
- Important dependencies and constraints.
- Material assumptions and risks.
- Open decisions.
- Validation findings and their dispositions.
- Relevant evidence and traceability.
- Any remaining uncertainty.

The human must be able to evaluate the complete definition being approved.

Do not ask for approval of an incomplete summary that differs materially from the durable planning record.

### 8.2 Obtain explicit approval

Require explicit approval from the human Product Owner for the exact whole-number milestone-definition version.

Approval must be unambiguous and tied to the complete definition presented.

Do not infer approval from:

- Silence.
- General encouragement.
- Approval of an earlier version.
- Approval of the roadmap.
- Approval of a related work-item plan.
- The milestone's presence in a GitHub Project or delivery system.

If the Product Owner requests material changes, revise the complete definition, increment the version, and obtain approval for the new version.

### 8.3 Record the approval decision

After approval, record:

- Approval status.
- Exact approved milestone-definition version.
- Approving authority.
- Approval date.
- Relevant approval reference or evidence.
- Any explicit conditions or limitations.

Mark that exact version **Approved**.

Preserve previous versions and approval history.

### 8.4 Understand what milestone approval authorizes

Milestone approval authorizes proceeding to Delivery Planning for the approved milestone definition.

It does not authorize:

- Publication of the product work-item plan.
- Publication of GitHub Milestones or Issues.
- Engineering implementation planning approval.
- Engineering implementation.
- Repository commits or pull requests.
- Product release or deployment.

Each remains subject to its own applicable approval or authorization.

## 9. Proceed to Delivery Planning

Only after explicit approval of the exact milestone-definition version may the Product Owner proceed to detailed product work-item planning.

Invoke the Delivery Planning Skill to define the complete product work-item inventory for the approved milestone.

### 9.1 Preserve the product planning boundary

The Product Owner owns product work-item definitions, including:

- Purpose.
- Bounded product scope.
- Acceptance criteria.
- Product-level classification and priority.

The Product Owner does not create engineering implementation plans.

The Engineering Manager and engineering team own the technical approach, Issue-level engineering implementation plans, engineering sequencing, and implementation verification planning.

### 9.2 Preserve separate work-item plan governance

The product work-item plan has its own:

- Whole-number version beginning at Version 1.
- Exact-version approval.
- Separate explicit publication authorization.
- Publication reconciliation.

Milestone approval does not approve the work-item plan.

Work-item plan approval does not itself authorize publication.

Publication authorization does not authorize engineering implementation.

### 9.3 Preserve milestone traceability

The work-item plan must reference the exact approved milestone-definition version on which it is based.

If the milestone changes materially, assess whether the work-item plan remains valid.

Do not assume that previously approved work-item scope, dependencies, or publication authorization remain valid after a material milestone revision.

## 10. Maintain the approved milestone baseline

After approval, continue maintaining the durable planning record as the authoritative product planning reference.

### 10.1 Preserve the exact approved definition

Keep the complete approved milestone definition and its approval history.

Maintain clear references to:

- Product vision and strategy.
- Roadmap outcome.
- Relevant product decisions.
- Milestone-definition version.
- Approval evidence.
- Related product work-item plan and its version, when created.
- Relevant Deliverable Groups.
- Published Issues or equivalent work records.
- Material changes and reassessments.

Do not replace the approved milestone definition with a later proposal without preserving the prior approved baseline.

### 10.2 Support downstream planning context

The planning record may include later sections for:

- Product work-item plan version and status.
- Deliverable Groups.
- Complete Issue inventory.
- Product-level dependencies.
- Work-item plan approval.
- Publication authorization.
- Publication reconciliation.

These are separate planning artifacts and decisions.

Do not confuse the milestone-definition version with the product work-item plan version.

Do not treat the milestone planning record as a parallel Markdown Issue tracker. Individual work items remain in the product's established delivery system.

### 10.3 Reconcile publication state

When the approved product work-item plan has been separately authorized and published:

- Verify the expected records exist in the delivery system.
- Confirm their relationships to the approved milestone.
- Reconcile published scope with the approved work-item inventory.
- Identify missing, duplicate, or inconsistent records.
- Record the publication result and relevant references.

For the Grocery List PWA, GitHub Milestones and Issues are operational delivery records.

The richer planning record preserves product context, milestone definition, approval history, and work-item planning context.

Do not create or update operational GitHub Milestones or Issues while the proposal is still being negotiated.

Follow the applicable publication authorization rules before creating or updating those records.

## 11. Manage changes after approval

An approved milestone is a controlled product baseline, not an immutable document.

New information may require reassessment, but material changes must not be introduced silently.

### 11.1 Identify and assess the change

When new information affects an approved milestone:

1. Record the discovery, evidence, or decision that triggered reassessment.
2. Identify the affected milestone elements.
3. Assess the impact on intended outcome, scope, exclusions, dependencies, and completion criteria.
4. Identify affected assumptions, risks, and constraints.
5. Determine whether the change is editorial or material.
6. Identify downstream product work-item and publication implications.
7. Recommend appropriate options.

### 11.2 Determine whether the change is material

A change is material when it alters the meaning, scope, commitment, or expected outcome of the approved milestone.

Examples include:

- Changing the milestone objective.
- Changing the intended outcome.
- Adding or removing meaningful product scope.
- Changing important exclusions.
- Altering a completion criterion in a way that changes what constitutes success.
- Introducing or removing a material dependency.
- Changing an important constraint or accepted risk.

Editorial corrections that do not change meaning are not material.

Explain the classification when it is not obvious.

### 11.3 Obtain the required Product Owner decision

When a proposed change materially affects approved outcome, scope, priority, or commitment:

- Present the evidence and affected baseline.
- Explain available options and consequences.
- Obtain the human Product Owner's decision.
- Do not silently alter the approved milestone.

Routine investigation and impact analysis may continue while a decision is pending.

Pause only the work that depends on the unresolved decision.

### 11.4 Revise and reapprove material changes

For a material revision:

1. Update the complete milestone definition.
2. Increment the milestone-definition version by one.
3. Preserve the previously approved version and its approval history.
4. Revalidate affected sections and dependencies.
5. Present the exact new version for approval.
6. Obtain explicit approval of that version.
7. Record the new approval decision and date.
8. Mark the new version Approved.

Do not continue dependent downstream planning on a known-invalid baseline.

### 11.5 Reassess downstream work

After a material milestone revision, assess:

- Product work-item plan scope and coverage.
- Acceptance criteria.
- Deliverable Groups.
- Dependencies and sequencing.
- Existing published Issues.
- Publication reconciliation.
- Any engineering implementation plans already prepared.
- Relevant implementation authorizations.

Determine which downstream artifacts remain valid, need revision, or require renewed approval or authorization.

Do not assume prior approval or publication authorization remains valid for materially changed scope.

Do not automatically discard unaffected work. Assess the actual impact and preserve valid decisions where possible.

## 12. Deliverables

The principal deliverable is a complete, durable milestone planning record containing the proposed or approved milestone definition.

Depending on the activity, it should provide:

- Product context and authoritative source references.
- Intended, tracked, and actual baseline assessment.
- Roadmap assessment and traceability.
- Milestone identity and objective.
- Intended outcome and expected value.
- Included scope and explicit exclusions.
- Dependencies, prerequisites, and constraints.
- Verifiable completion criteria.
- Material assumptions and risks.
- Open Product Owner decisions.
- Validation findings and dispositions.
- Milestone-definition version and planning status.
- Exact-version approval decision and history.
- Downstream product work-item planning references when applicable.
- Material changes and their rationale.

The record should be proportionate to the milestone's complexity and significance.

Do not create lengthy documentation that does not improve clarity, decision-making, validation, or continuity.

## 13. Boundaries

- Milestone planning defines product outcomes, scope, and completion criteria; it is not engineering implementation planning.
- Do not assume the roadmap is correct merely because it exists.
- Do not invent product vision, strategy, requirements, evidence, or approved decisions.
- Do not decompose a milestone into detailed product work items before explicit approval of the exact milestone-definition version.
- Do not create detailed Issues as a substitute for milestone approval.
- Do not treat milestone approval as work-item-plan approval, publication authorization, engineering Plan Approval, Implementation Auth, or Delivery Auth.
- Do not publish operational delivery records while the milestone proposal is being negotiated.
- Do not use a GitHub Milestone as a substitute for the richer milestone planning record.
- Do not create a parallel Markdown work-item tracker; individual work items remain in the product's established delivery system.
- Do not confuse milestone-definition versioning with work-item plan versioning.
- Do not silently revise an approved milestone.
- Do not assume previous downstream approvals or publication authorizations remain valid after material changes.
- Do not duplicate detailed engineering implementation plans or technical sequencing.
- Do not create repository branches, stage, commit, push, or create pull requests.
- Do not claim approval, publication, or verification without the required explicit authorization and evidence.

## 14. Completion criteria

Milestone planning is complete for the requested activity when the appropriate planning state has been reached.

### Proposal complete

A milestone proposal is ready for Product Owner review when:

- The planning baseline has been reconstructed and material discrepancies identified.
- The roadmap target has been assessed.
- The milestone objective, outcome, value, scope, and exclusions are clear.
- Dependencies, constraints, assumptions, risks, and open decisions are documented.
- Completion criteria are verifiable and aligned with the intended outcome.
- Validation has been performed.
- Material findings have been resolved or explicitly presented for Product Owner disposition.
- The complete milestone definition is recorded with a whole-number version.
- The exact version is ready for review.

### Milestone approved

A milestone is approved when:

- The human Product Owner has explicitly approved the exact complete milestone-definition version.
- The approval authority and date are recorded.
- The planning record reflects the approved version and status.
- Prior versions and approval history are preserved.

### Downstream planning ready

Delivery Planning may proceed when:

- The exact milestone-definition version is approved.
- The approved milestone baseline is available and unambiguous.
- Material blockers affecting product work-item definition have been resolved or appropriately dispositioned.

This does not mean the work-item plan is approved or published.

### Published milestone work

Where the task includes downstream publication, publication is complete only when:

- The product work-item plan has its own exact-version approval.
- Separate publication authorization has been obtained.
- Records have been created or updated in the established delivery system.
- Publication has been reconciled against the approved inventory.
- The planning record contains the appropriate references and publication evidence.

Do not claim a milestone is approved, published, or complete merely because a proposal exists or related Issues are closed.

When further progress requires a human decision, approval, specialist assessment, or downstream planning activity, identify the exact boundary and preserve the context needed to resume.
