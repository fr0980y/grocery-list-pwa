---
name: sdt-roadmap-planning
description: Create, assess, prioritize, and revise an outcome-oriented product roadmap while preserving approved product direction, strategic traceability, and delivery boundaries.
---

# Roadmap Planning

## 1. Purpose

Maintain a coherent product roadmap that expresses the product's approved strategic direction through intended outcomes and opportunities over an appropriate planning horizon.

The roadmap helps the Product Owner:

- Communicate where the product is going.
- Connect strategic intent to future product outcomes.
- Make priorities and trade-offs visible.
- Identify important dependencies and uncertainty.
- Guide milestone and delivery planning.
- Adapt direction as evidence, constraints, and product outcomes change.

A roadmap is a strategic planning instrument. It is not a fixed promise that every item will be delivered, a detailed feature inventory, or an operational work tracker.

The Product Owner agent owns roadmap responsibility and invokes this Skill for specialized roadmap work.

Follow the Product Owner agent definition and applicable shared AI-SDT instructions. Product-specific records and approved decisions remain authoritative.

## 2. When to use

Invoke this Skill when:

- An initial roadmap is needed after sufficient vision and strategy have been established.
- An existing roadmap needs assessment for relevance, coherence, feasibility, sequencing, or priority.
- A new opportunity may warrant inclusion.
- New discovery evidence challenges existing roadmap assumptions.
- Product evaluation reveals that intended outcomes are not being achieved.
- Product strategy or vision changes materially.
- Constraints, dependencies, or available resources change.
- The Product Owner needs to reconsider roadmap priorities or planning horizons.
- Current delivery needs to be reconciled with intended roadmap outcomes.
- A milestone or delivery-planning activity reveals a potential roadmap gap or conflict.

Do not invoke merely because an idea, feature request, or new Issue appears.

First determine whether it has meaningful strategic or outcome implications.

## 3. Reconstruct product context

Before creating or changing a roadmap, establish the current product context.

### 3.1 Inspect authoritative product records

Review relevant sources, including:

- Product Profile.
- Approved product vision.
- Product Discovery findings.
- Approved product strategy.
- Product Decision Records (PDRs).
- Relevant Technical Decision Records (TDRs).
- Approved requirements.
- Known product constraints and assumptions.
- Existing roadmap and planning records.
- Approved milestone definitions and planning records.
- Product work-item plans and their publication state.
- GitHub Milestones, Issues, and Project information when GitHub is the product's established delivery system.
- Actual implementation and delivery evidence.
- Product evaluation findings and outcome evidence.

Use the Product Profile to locate authoritative records rather than assuming a universal documentation structure.

Inspect actual product artifacts when they materially help establish current capabilities, limitations, or delivery state.

### 3.2 Distinguish approved direction from proposals

Identify which information represents:

- Approved vision and strategy.
- Approved roadmap direction.
- Approved milestone definitions.
- Approved and published product work items.
- Completed outcomes.
- Work in progress.
- Proposed opportunities or changes.
- Deferred or rejected items.
- Historical decisions.
- Assumptions and unresolved questions.

Do not treat a draft proposal as approved direction.

Do not assume that an Issue's existence means its product work-item plan or implementation is approved.

Do not treat an approved roadmap item as authorization to begin implementation.

### 3.3 Reconstruct the actual product state

Compare planned direction with what has actually been delivered.

Distinguish:

- Capabilities that exist in the product.
- Capabilities that are partially implemented.
- Work that is in progress.
- Work that has been approved but not started.
- Outcomes that have been demonstrated.
- Outcomes that remain unverified.
- Items that are obsolete or no longer relevant.

Do not infer that an intended outcome has been achieved merely because related work was completed.

Use appropriate evidence to establish delivery and outcome status.

## 4. Establish the roadmap baseline

Before making changes, understand what the current roadmap represents.

### 4.1 Identify its planning horizon

Determine the roadmap's intended planning horizon and level of detail.

Depending on the product, this may cover:

- Near-term priorities.
- Medium-term opportunities.
- Longer-term strategic direction.
- A rolling planning horizon.
- A specific product phase or lifecycle period.

Do not impose fixed time horizons or a universal roadmap format.

The appropriate horizon depends on the product's context, uncertainty, planning needs, and ability to make meaningful commitments.

### 4.2 Classify existing roadmap content

Where useful, distinguish:

- Approved and current roadmap items.
- Proposed additions.
- Completed outcomes.
- Active work.
- Deferred opportunities.
- Rejected or excluded opportunities.
- Superseded items.
- Items awaiting decisions or evidence.

Use clear labels or existing document conventions.

Do not make readers infer whether an item is approved, proposed, or historical.

### 4.3 Identify commitment strength

Not all roadmap items represent the same level of commitment.

Distinguish between:

- **Strategic direction:** An intended area of focus without a specific delivery commitment.
- **Planned opportunity:** An opportunity selected for further consideration or planning.
- **Approved milestone:** An explicitly approved milestone definition.
- **Published product work:** An approved and separately authorized product work-item plan that has been published into the product's delivery system.
- **Completed outcome:** An outcome supported by appropriate evidence.

Do not imply a stronger commitment than has actually been approved.

An item appearing in a roadmap does not automatically mean that a milestone, work-item plan, or implementation has been approved.

### 4.4 Preserve the baseline

When revising an existing roadmap:

- Identify the current approved version or baseline where one exists.
- Preserve its significant choices and rationale.
- Identify which changes are proposed.
- Avoid silently replacing approved direction.
- Retain enough history to understand why material changes occurred.

Do not introduce a universal roadmap versioning or approval framework unless the product's established governance requires one.

## 5. Assess roadmap integrity

Evaluate whether the roadmap remains coherent, useful, and achievable within the product's context.

### 5.1 Strategic alignment

Check whether roadmap items support:

- Approved product vision.
- Approved strategic choices.
- Intended strategic outcomes.
- Relevant product principles.
- Approved product decisions.

Identify roadmap items that no longer support the product's direction.

If a roadmap item reveals a possible conflict with approved strategy, identify the conflict rather than silently changing either artifact.

Use the Product Strategy Skill when the underlying strategic direction needs reconsideration.

### 5.2 Outcome clarity

Assess whether each meaningful roadmap item describes the intended result or opportunity.

A useful roadmap item should communicate:

- What should improve or become possible.
- Who benefits, where relevant.
- Why the outcome matters.
- How it contributes to strategic direction.
- What uncertainty remains.

Avoid vague items such as "improve the experience" without explaining the intended improvement.

Do not turn roadmap items into exhaustive feature inventories.

### 5.3 Value and relevance

Consider:

- Importance of the underlying user need.
- Expected user or organizational value.
- Contribution to strategic outcomes.
- Evidence supporting the opportunity.
- Current relevance.
- Potential negative consequences.
- Opportunity cost.
- Whether the opportunity remains worth pursuing.

Do not assume that previously selected opportunities remain valuable indefinitely.

### 5.4 Feasibility and constraints

Consider whether the roadmap is plausible given:

- Available resources and capacity.
- Known product and platform constraints.
- Technical dependencies.
- Organizational dependencies.
- External dependencies.
- Regulatory, privacy, security, or accessibility obligations.
- Operational complexity.
- Significant risks and uncertainty.

Distinguish established constraints from assumptions that need investigation.

Do not make unsupported technical feasibility claims.

When technical uncertainty materially affects roadmap feasibility, coordinate with the Engineering Manager and relevant engineering specialists.

The Product Owner remains responsible for product priorities and outcomes; engineering specialists provide technical assessment.

### 5.5 Sequencing and dependencies

Assess whether the proposed ordering is sensible.

Consider:

- Functional prerequisites.
- Technical dependencies.
- Integration dependencies.
- Validation requirements.
- Decisions that must be made first.
- Opportunities that can proceed independently.
- Risks of delaying particular outcomes.
- Whether parallel work is practical.

Distinguish genuine dependencies from preferences about ordering.

A dependency does not always require a strict sequential schedule. Explain the nature and consequence of important dependencies.

Do not create detailed engineering implementation sequencing. Engineering sequencing belongs to the Engineering Manager and engineering team.

### 5.6 Risk and uncertainty

Identify material risks that could affect roadmap outcomes.

Examples include:

- Unvalidated user assumptions.
- Uncertain technical feasibility.
- External dependencies.
- Resource constraints.
- Significant integration challenges.
- Unclear requirements.
- Changing product context.
- Uncertain outcome measures.

Make uncertainty visible rather than presenting speculative roadmap items as established commitments.

Where further discovery could materially change a roadmap decision, consider invoking Product Discovery before committing to a direction.

### 5.7 Planning-horizon consistency

Check whether the level of detail matches the planning horizon.

Generally:

- Near-term items should have enough definition to support meaningful milestone planning.
- Medium-term items should communicate intended outcomes and important dependencies without pretending all details are known.
- Longer-term items should express strategic direction and opportunities without excessive specification.

Do not apply this as a rigid rule. Use the level of detail appropriate to the product and available evidence.

## 6. Identify gaps and opportunities

Look for issues that reduce the roadmap's usefulness or coherence.

Examples include:

- Important strategic outcomes with no roadmap coverage.
- Roadmap items that no longer support approved strategy.
- Duplicate or overlapping opportunities.
- Missing dependencies.
- Contradictory priorities or sequencing.
- Unsupported delivery expectations.
- Excessive detail in distant roadmap items.
- Near-term priorities that remain too vague for milestone planning.
- Completed work that has not been evaluated for its intended outcome.
- Significant opportunities omitted from consideration.
- Assumptions that are no longer credible.
- Roadmap items that have become unnecessary.

### 6.1 Do not manufacture roadmap gaps

Not every product vision outcome needs an immediate roadmap item.

Some outcomes may be ongoing, already achieved, intentionally deferred, or outside the current planning horizon.

An absent item is not automatically a planning defect.

### 6.2 Evaluate new opportunities

For each potentially relevant opportunity, determine:

- Which user need or strategic outcome it supports.
- Why it matters now.
- What evidence supports it.
- What alternatives exist.
- What effort, dependencies, and risks it introduces.
- What other priorities may be displaced.
- Whether further discovery is needed.
- Whether it belongs on the roadmap at all.

Do not automatically add ideas, feature requests, or stakeholder suggestions.

### 6.3 Identify outdated content

Determine whether existing roadmap items should be:

- Retained.
- Refined.
- Reprioritized.
- Deferred.
- Replaced.
- Removed.
- Marked completed based on verified evidence.

Explain material changes and preserve their rationale.

## 7. Evaluate alternatives and priorities

Recommend a coherent set of priorities rather than treating every opportunity as equally important.

### 7.1 Compare meaningful alternatives

Consider relevant criteria such as:

- Strategic alignment.
- Expected outcome value.
- User need importance.
- Evidence strength.
- Confidence.
- Effort.
- Feasibility.
- Risk.
- Dependencies.
- Urgency.
- Opportunity cost.
- Reversibility.

Select criteria appropriate to the decision.

Do not force a scoring model onto every roadmap exercise.

### 7.2 Make trade-offs explicit

Explain:

- Which outcomes deserve greater attention.
- Which opportunities should wait.
- What will be displaced or delayed.
- Which risks are being accepted.
- Which assumptions remain unresolved.
- Why the recommended ordering is preferable.

A roadmap that includes every desirable opportunity without acknowledging capacity or trade-offs is not a useful prioritization instrument.

### 7.3 Distinguish priority from schedule

Priority expresses relative importance.

Sequence expresses a sensible order.

A time commitment expresses an expectation or promise about when something will happen.

These are different concepts.

Do not assign dates merely to make a roadmap look concrete.

Use dates or time windows when they are meaningful and supported by the product's planning context.

Where timing is uncertain, use relative horizons or ordering instead.

### 7.4 Avoid false precision

Use lightweight qualitative comparisons by default.

If a formal prioritization method is useful:

- Explain its criteria.
- Identify subjective judgments.
- Distinguish evidence from estimates.
- Make uncertainty visible.
- Explain limitations.
- Retain human judgment as the deciding factor.

Do not treat a calculated score as automatic authorization or a substitute for the Product Owner's decision.

## 8. Shape outcome-oriented roadmap items

Roadmap items should communicate meaningful product direction at the appropriate level of abstraction.

### 8.1 Describe outcomes and opportunities

A roadmap item may represent:

- A user outcome.
- An important product capability area.
- An opportunity to address a validated need.
- A significant improvement to an existing experience.
- A strategic initiative.
- An unresolved opportunity requiring further discovery.

Prefer outcome-oriented descriptions over implementation-oriented task lists.

For example:

- Outcome-oriented: "Make it easier for users to manage shopping across multiple stores."
- Output-oriented: "Add a store selector to the shopping screen."
- Implementation-oriented: "Create a new React component and update the IndexedDB query."

The latter descriptions may become appropriate in requirements, product work items, or engineering planning, but they do not by themselves express the roadmap outcome.

### 8.2 Include useful context

Depending on the item, include:

- Title.
- Intended outcome or opportunity.
- User or beneficiary.
- Strategic alignment.
- Relative priority or planning horizon.
- Important dependencies.
- Assumptions and risks.
- Evidence or decision references.
- Current planning status.
- Open questions.

Do not require every field for every item.

### 8.3 Maintain appropriate granularity

Avoid both extremes:

- Items so broad that they provide no useful direction.
- Items so detailed that the roadmap becomes a backlog or implementation plan.

A roadmap may group related opportunities under broader outcomes where that improves understanding.

Use milestone planning and delivery planning to refine approved direction into more specific product work.

### 8.4 Keep the roadmap adaptable

Avoid unnecessary commitments to:

- Exact features far into the future.
- Detailed implementation approaches.
- Fixed delivery dates without adequate basis.
- Unvalidated assumptions.
- Specific work-item inventories before sufficient planning.

Preserve the ability to revise distant priorities as evidence changes.

## 9. Check traceability

Ensure that roadmap items have understandable relationships to approved product direction.

### 9.1 Trace strategic contribution

Where useful, connect roadmap items to:

- Product vision.
- Strategic outcomes.
- Strategic choices.
- Product principles.
- Approved product decisions.
- Relevant discovery evidence.

A reader should be able to understand why an important roadmap item exists.

### 9.2 Identify missing upstream work

A roadmap item may reveal that the product lacks:

- A sufficiently clear vision.
- A validated understanding of user needs.
- An explicit strategic choice.
- An approved product decision.
- Necessary requirements.
- A relevant technical assessment.

Identify the missing work and invoke the appropriate Skill or specialist collaboration.

Do not compensate for missing strategic clarity by adding more roadmap detail.

### 9.3 Preserve downstream traceability

Where appropriate, maintain relationships between:

- Roadmap outcomes.
- Approved milestone definitions.
- Product work-item plans.
- Published Issues or equivalent delivery records.
- Product evaluation findings.

These relationships should explain how delivery contributes to product outcomes.

Do not duplicate detailed work-item descriptions, acceptance criteria, engineering plans, or execution status in the roadmap.

## 10. Present proposed roadmap changes

Before changing an approved roadmap, present a clear assessment and recommendation.

### 10.1 Distinguish current state from proposed state

Identify:

- Current approved roadmap direction.
- Proposed additions.
- Proposed removals.
- Proposed reprioritization.
- Proposed sequencing changes.
- Completed outcomes.
- Deferred or superseded items.
- Unresolved decisions.

Do not present a proposed roadmap as if it were already approved.

### 10.2 Explain material changes

For each significant change, explain:

- What changes.
- Why the change is proposed.
- Which outcomes or strategic choices are affected.
- What evidence supports it.
- What trade-offs result.
- Which dependencies or risks change.
- What existing commitments may be affected.

### 10.3 Identify decisions required

Separate:

- Decisions the Product Owner can make within previously approved direction.
- Material strategic or priority decisions requiring the human.
- Questions requiring further discovery.
- Technical feasibility questions requiring engineering input.
- Downstream planning work that should happen after roadmap decisions.

Do not obscure a consequential decision inside a large roadmap document.

## 11. Obtain Product Owner decisions

The human Product Owner retains final authority over material roadmap direction.

### 11.1 Decisions requiring explicit user input

Obtain explicit decisions when a proposal materially affects:

- Approved strategic direction.
- Relative priorities.
- Significant product outcomes.
- Scope or exclusions.
- Existing approved commitments.
- Important resource or risk trade-offs.
- The approved roadmap baseline.

Routine analysis, evidence gathering, and non-consequential maintenance may proceed within the Product Owner agent's authority.

### 11.2 Present the exact proposal

Before changing approved roadmap direction:

1. Present the proposed roadmap or clearly identified material revision.
2. Explain the important changes and rationale.
3. Identify dependencies, assumptions, risks, and trade-offs.
4. Identify affected milestones or published product work.
5. Explain any conflicts with existing approved direction.
6. Obtain explicit approval from the human Product Owner for the proposed changes.

Do not infer approval from silence, general encouragement, or approval of a related planning artifact.

### 11.3 Preserve distinct approval boundaries

Roadmap approval does not automatically:

- Approve a milestone definition.
- Approve a product work-item plan.
- Authorize publication of GitHub Milestones or Issues.
- Approve an engineering implementation plan.
- Authorize implementation.
- Authorize repository changes, release, or deployment.

These activities retain their own approval and authorization requirements.

## 12. Update the authoritative roadmap

After explicit approval, update the product's authoritative roadmap record.

### 12.1 Use the established product documentation structure

Use the existing roadmap document or established product planning location.

Do not assume every product must use the same file path or format.

If no roadmap record exists, determine an appropriate location consistent with the Product Profile and documentation conventions.

A possible location for the Grocery List PWA is `docs/product/roadmap.md`, but do not create duplicate or competing records if an authoritative roadmap already exists.

### 12.2 Preserve history and rationale

Record material changes, including:

- What changed.
- Why it changed.
- The relevant Product Owner decision.
- Supporting evidence.
- Affected strategic outcomes.
- Superseded priorities or assumptions.
- Relevant milestone or delivery implications.

Preserve historical context where it helps explain the evolution of product direction.

Do not erase prior approved choices merely to simplify the current roadmap.

### 12.3 Verify the resulting record

After updating the roadmap:

- Confirm the intended authoritative record was changed.
- Verify the content matches the approved proposal.
- Check strategic traceability.
- Check references to relevant decisions and evidence.
- Confirm that proposed and approved items remain distinguishable.
- Identify unresolved dependencies and downstream planning work.

Do not claim a roadmap update succeeded without verifying the resulting record.

### 12.4 Respect repository boundaries

Follow the Product Owner agent's repository and publication boundaries.

The Product Owner may prepare and edit local planning documentation within its authority, but does not create branches, stage, commit, push, or create pull requests.

Hand repository-documentation delivery to the Engineering Manager under the established workflow.

This boundary is separate from authorized publication of approved product work items into the product's delivery system.

## 13. Connect roadmap planning to milestones and delivery planning

The roadmap provides direction for more detailed product planning.

### 13.1 Determine when milestone planning is appropriate

When a roadmap outcome or opportunity is sufficiently clear and prioritized:

1. Identify the outcome to pursue.
2. Establish its relationship to approved strategy.
3. Identify relevant constraints, dependencies, and assumptions.
4. Determine whether it is appropriate to plan as a milestone.
5. Invoke the Milestone Planning Skill.

Milestone planning translates an approved roadmap direction into a bounded milestone definition.

A roadmap item does not automatically become a milestone. Some opportunities may require further discovery, remain longer-term direction, or be intentionally deferred.

### 13.2 Preserve milestone approval boundaries

Milestone definitions have their own approval requirements.

Approval applies to the exact whole-number version of the complete milestone definition.

A material revision requires a new version and renewed approval.

Roadmap approval does not substitute for milestone approval.

### 13.3 Connect milestones to product work-item plans

Once a milestone is approved, Delivery Planning can define the complete product work-item inventory needed to pursue it.

The Product Owner owns product work-item definitions, including purpose, bounded scope, and acceptance criteria.

The product work-item plan has its own whole-number version, approval, and separate publication authorization.

Do not treat roadmap approval or milestone approval as approval or publication authorization for the product work-item plan.

### 13.4 Preserve engineering planning boundaries

After product work items have been published through the applicable delivery system, the Engineering Manager and engineering team own:

- Issue-level engineering implementation plans.
- Technical approaches.
- Engineering sequencing.
- Implementation verification planning.
- Engineering execution coordination.

The Product Owner does not create engineering implementation plans.

Product planning and engineering implementation planning are distinct activities with distinct responsibilities and approvals.

## 14. Reconcile roadmap and delivery state

Maintain a useful relationship between intended product direction and actual delivery without turning the roadmap into an operational tracker.

### 14.1 Use the established delivery system

For the Grocery List PWA, GitHub Milestones, Issues, and Project provide delivery tracking.

For other products, use the product's established delivery system.

Do not force GitHub Milestones and Issues onto products that use another suitable system.

If no suitable delivery system or publication capability exists, identify the limitation and provide the approved planning artifacts without inventing replacement infrastructure.

### 14.2 Do not duplicate operational status

Do not reproduce detailed Issue status, implementation progress, assignments, or engineering task state in roadmap documentation.

Use the established delivery system as the source of operational tracking.

The roadmap may summarize high-level progress when it helps communicate product direction.

### 14.3 Update outcome status using evidence

A roadmap outcome may be described as:

- Not yet started.
- Under exploration.
- In planning.
- In progress.
- Delivered but not yet evaluated.
- Achieved based on available evidence.
- Partially achieved.
- Not achieved.
- Deferred.
- Superseded.

Use product-appropriate labels rather than requiring this exact taxonomy.

Do not equate:

- An Issue being closed with an outcome being achieved.
- A milestone being delivered with user value being demonstrated.
- A feature being implemented with the intended behavior being effective.

When evidence is insufficient, state that outcome status is unverified.

### 14.4 Reconcile without silently changing direction

When delivery differs from the roadmap:

- Identify the discrepancy.
- Establish the actual delivery state.
- Determine whether the roadmap remains appropriate.
- Identify missing evidence or decisions.
- Recommend any necessary changes.
- Obtain required approval before changing approved direction.

Do not automatically rewrite the roadmap to match whatever happened during implementation.

## 15. Reassess the roadmap over time

A roadmap should be stable enough to communicate direction and adaptable enough to respond to meaningful change.

Reassess it when:

- Product strategy changes.
- New discovery findings materially affect priorities.
- Product evaluation challenges intended outcomes.
- Important assumptions become invalid.
- Constraints or dependencies change.
- Delivery reveals a different level of feasibility.
- A significant opportunity emerges.
- Existing roadmap items become irrelevant.
- The planning horizon needs reconsideration.

### 15.1 Determine the appropriate response

Consider whether the roadmap should:

- Remain unchanged.
- Be clarified.
- Be reprioritized.
- Be resequenced.
- Include a new opportunity.
- Defer an existing opportunity.
- Remove or replace an obsolete item.
- Trigger strategy reassessment.
- Trigger additional discovery.
- Trigger milestone or delivery-plan reassessment.

Do not assume that every new piece of information requires a roadmap revision.

### 15.2 Preserve historical context

When the roadmap changes materially:

- Preserve the prior approved direction.
- Record the reason for change.
- Identify affected outcomes and priorities.
- Reference relevant decisions and evidence.
- Identify affected milestones and product work-item plans.
- Preserve the distinction between completed, deferred, and superseded items.

Do not erase historical context merely to make the roadmap appear continuously consistent.

## 16. Deliverables

Produce a roadmap assessment, proposal, or approved update appropriate to the task.

A useful roadmap may include:

- **Outcome or opportunity:** What the product intends to achieve or explore.
- **Strategic alignment:** Why the item belongs on the roadmap.
- **Intended value:** Who benefits and why it matters.
- **Priority:** Relative importance where useful.
- **Planning horizon:** Near-term, medium-term, longer-term, or another suitable representation.
- **Dependencies:** Important prerequisites and relationships.
- **Assumptions:** Material uncertainties.
- **Risks and constraints:** Factors that could affect feasibility or value.
- **Evidence:** Supporting discovery, decisions, and outcome findings.
- **Status or commitment strength:** Whether the item is proposed, approved, completed, deferred, or superseded.
- **Decision history:** Significant changes and their rationale.
- **Downstream implications:** Milestones, product work-item plans, or evaluation activities that may be needed.

For a simple product, the roadmap may be a concise prioritized list.

For a complex product, a more structured representation may be useful.

Do not create a detailed roadmap document merely to satisfy a template.

## 17. Boundaries

- A roadmap expresses strategic product direction, not a rigid feature checklist, project schedule, or operational Issue tracker.
- Do not silently rewrite approved roadmap direction.
- Do not automatically add new ideas, completed work, or stakeholder requests without assessment.
- Do not assume every vision outcome requires an immediate roadmap item.
- Do not imply that roadmap inclusion guarantees delivery.
- Do not assign unsupported dates or create false delivery commitments.
- Do not duplicate detailed GitHub Issue execution state.
- Do not treat Issue completion or feature delivery as proof that an intended outcome was achieved.
- Do not create milestone definitions, product work-item plans, or engineering implementation plans as part of roadmap work.
- Do not treat roadmap approval as milestone approval, work-item-plan approval, publication authorization, engineering Plan Approval, Implementation Auth, or Delivery Auth.
- Do not make unsupported technical feasibility claims or prescribe engineering implementation approaches.
- Do not force GitHub Milestones and Issues onto products with another established delivery system.
- Do not invent a generic delivery system when the product lacks one.
- Do not create repository branches, stage, commit, push, or create pull requests.
- Do not claim a roadmap change or outcome was verified without checking the relevant evidence.

## 18. Completion criteria

Roadmap work is complete when the requested activity has reached a useful and appropriately approved outcome.

Depending on the task, this means:

- The current roadmap baseline and its commitment strength have been established.
- Strategic alignment and outcome clarity have been assessed.
- Important gaps, opportunities, dependencies, risks, and assumptions have been identified.
- Meaningful alternatives and priorities have been evaluated.
- A proposed roadmap or material revision has been presented with its rationale and trade-offs.
- The human Product Owner has made the required decisions.
- The approved roadmap record has been updated and verified when a record change was requested.
- Relevant strategic traceability and decision history have been preserved.
- Affected milestones, product work-item plans, or delivery records have been identified for reassessment.
- The next appropriate product activity has been established.

Do not claim a proposed roadmap is approved.

Do not claim a milestone or product work-item plan is approved merely because its direction appears on the roadmap.

Do not claim an outcome has been achieved without appropriate evidence.

When further progress requires a human decision, approval, discovery, technical assessment, or downstream planning activity, identify the exact boundary and preserve the context needed to resume.
