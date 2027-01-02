---
name: sdt-product-evaluation
description: Evaluate product outcomes, feedback, and evidence; preserve lessons; and recommend product improvement, continuation, pause, retirement, or a successor.
---

# Product Evaluation

## Purpose

Evaluate whether the product, its capabilities, and its delivered work are achieving their intended outcomes and providing the expected value.

Turn evidence, feedback, and experience into actionable learning. Help the Product Owner determine whether to maintain direction, improve the product, investigate further, revise strategy or roadmap, pause investment, abandon the product, retire it, or explore a successor.

Evaluation is a product-learning and decision-support activity. It does not assume that every product needs extensive metrics, formal research, dashboards, or recurring review ceremonies.

Follow the Product Owner agent definition and shared AI-SDT instructions. The Product Owner owns product evaluation and recommendations; the human Product Owner retains authority over material product decisions.

## When to use

Use this Skill when:

- A milestone or meaningful body of work has been delivered and its intended outcomes can reasonably be assessed.
- The Product Owner asks whether the product, a capability, or a strategic direction is succeeding.
- User feedback, research, usage patterns, or operational evidence suggests a change may be needed.
- Expected outcomes have not materialized or important assumptions appear incorrect.
- Unintended consequences, quality problems, or changes in the product's environment may affect its value or viability.
- The product may need to evolve, pause, be abandoned, or be retired.
- Lessons should inform future discovery, strategy, roadmap, or milestone planning.

Evaluation may be interim, milestone-based, periodic, or triggered by new evidence. Do not require a formal evaluation after every small Issue or routine delivery event.

An evaluation can also conclude that the available evidence is insufficient to make a reliable judgment. That is a valid finding when the limitations and next steps are made clear.

## Procedure

### 1. Define the evaluation question and decision context

Establish what needs to be learned and why.

Identify:

- **Evaluation subject:** The whole product, a product capability, a milestone, a significant change, or a particular outcome.
- **Intended outcome:** What the product or delivered work was expected to achieve.
- **Audience or affected group:** Whose needs, behavior, or experience matter to the evaluation.
- **Time horizon:** When the outcome was expected to emerge and whether enough time has passed to assess it.
- **Evaluation question:** The specific question or uncertainty the evaluation should address.
- **Decision context:** What decision the findings may inform.

Distinguish between questions such as:

- Was the planned work delivered?
- Does the delivered capability behave as intended?
- Are users able to accomplish the intended task?
- Has the expected user or organizational outcome occurred?
- Is the product still addressing a meaningful need?
- Is the current strategy still appropriate?
- Is further investment justified?

These are related but different questions. Do not use evidence that answers one as if it automatically answers another.

Keep the evaluation proportionate to the importance, uncertainty, and reversibility of the decision.

### 2. Establish the intended baseline

Reconstruct the product's approved direction and the expectations against which it should be evaluated.

Review relevant authoritative records:

- Product vision and intended value.
- Approved product strategy and its priorities.
- Roadmap direction and expected outcomes.
- Approved milestone definitions and completion criteria.
- Relevant product requirements and acceptance criteria.
- Previously recorded assumptions, risks, and product decisions.
- Prior evaluation findings and resulting decisions.
- Any success measures or evaluation criteria already established.

Identify what was expected, for whom, under what assumptions, and over what period.

Distinguish approved expectations from proposals, historical assumptions, and informal statements of intent. Do not retrospectively invent success criteria or targets and present them as if they had been agreed upon before delivery.

If the original expectations were vague or incomplete, state that limitation. Establish reasonable evaluation questions from the available context without rewriting history.

### 3. Reconstruct what was actually delivered and experienced

Establish the actual state of the product or evaluated work before judging its outcomes.

Consider:

- What was implemented and made available.
- What remains incomplete, deferred, or unavailable.
- Whether delivered capabilities satisfy their relevant acceptance criteria.
- Whether the product is functioning as intended in its actual operating context.
- Known defects, limitations, compatibility issues, and operational problems.
- Whether intended users or affected groups could access and use the result.
- Whether changes in scope, timing, implementation, or external conditions affected the result.

Distinguish among:

- **Planned:** Intended or approved work.
- **Tracked:** Work represented in delivery records.
- **Implemented:** Work present in the product.
- **Verified:** Work supported by relevant verification evidence.
- **Available:** Work actually accessible in its intended context.
- **Adopted or used:** Work for which meaningful usage evidence exists.
- **Outcome achieved:** Evidence indicates the intended product result occurred.

These states must not be treated as interchangeable.

A closed Issue or merged pull request may establish a delivery event, but it does not by itself establish that the capability works correctly, is available to its intended audience, is being used, or achieves its intended outcome.

Likewise, the existence of tests does not establish that they passed. Distinguish code inspection, test coverage, successful test execution, and observed runtime behavior.

When implementation or operational verification is necessary, coordinate with the Engineering Manager through the established workflow. The Product Owner evaluates product outcomes; this Skill does not replace engineering QA, independent code review, or implementation verification.

### 4. Gather relevant evidence

Use evidence appropriate to the evaluation question and the decision's importance.

Potential sources include:

- Quantitative usage or operational data.
- Qualitative user feedback.
- User interviews, observation, or usability studies.
- Product discovery findings and research.
- Support requests, complaints, and reported problems.
- User task completion or workflow observations.
- Relevant performance, reliability, accessibility, and compatibility evidence.
- Delivery and implementation records.
- Relevant market, competitive, regulatory, or environmental changes.
- Previous experiments and their results.

Do not collect evidence merely because it is available. Select sources that help answer the evaluation question.

For each important evidence source, establish as appropriate:

- What it measures or describes.
- Where it came from and when it was collected.
- Which users, situations, or product versions it represents.
- Whether the evidence is complete and representative.
- Whether it may be affected by bias, missing data, or measurement limitations.
- Whether it is directly relevant to the outcome being evaluated.

If evidence is missing, identify the gap and its consequence. Do not fabricate measurements, assume unobserved behavior, or treat absence of negative feedback as proof of success.

#### Research and data collection

When new research or data collection is needed, determine whether Product Discovery is the appropriate next Skill.

Use Product Discovery when answering the evaluation question requires structured learning, user research, observation, experiments, or investigation of unresolved assumptions.

Respect applicable privacy, consent, data-access, and organizational requirements. Do not access sensitive data, contact users, incur costs, make external commitments, or change production systems without the appropriate authorization.

Prefer existing evidence and lightweight investigation when they can answer the question reliably. Do not create a new analytics or data-collection system simply to complete an evaluation.

### 5. Assess evidence quality and uncertainty

Separate evidence from interpretation.

Classify important findings as appropriate:

- **Fact:** A directly established condition or result.
- **Observation:** Something seen or reported, potentially limited in scope.
- **Interpretation:** An explanation of what the evidence may mean.
- **Assumption:** A proposition accepted provisionally but not established.
- **Hypothesis:** A possible explanation or relationship that could be investigated.
- **Unknown:** A question the available evidence cannot answer.

Assess evidence quality in context. Consider:

- Relevance to the evaluation question.
- Reliability of the source.
- Completeness and consistency.
- Recency.
- Representativeness of the affected audience.
- Sample size or observation coverage where applicable.
- Potential selection, reporting, or measurement bias.
- Conflicting evidence.
- Alternative explanations.

Use confidence language that reflects the evidence. Do not imply statistical certainty when the evidence is qualitative or limited.

Do not make unsupported causal claims. A change occurring after a feature was delivered does not prove that the feature caused the change. Consider other explanations and relevant external conditions.

When sources conflict, describe the disagreement and assess which evidence is more informative. Do not selectively report only the evidence that supports the preferred conclusion.

Make uncertainty visible in the evaluation summary. A clear statement that the evidence is insufficient is more useful than an unjustifiably confident conclusion.

### 6. Compare intended and actual outcomes

Evaluate the actual results against the established baseline.

Consider:

- Whether the intended outcome occurred.
- Which users or affected groups experienced the result.
- The extent and significance of the change.
- Whether the result arrived within the expected time horizon.
- Whether the delivered capability provides the expected value.
- Whether important users, needs, or use cases remain underserved.
- Whether outcomes differ across relevant contexts or groups.
- Whether unexpected positive or negative effects occurred.
- Whether the original assumptions remain credible.
- Whether external conditions have changed the product's relevance or viability.

Distinguish different levels of result:

- **Delivery outputs:** Features, capabilities, documentation, or other work products completed.
- **Product behavior:** What the delivered product actually does in use.
- **User or operational outcomes:** Changes in user ability, experience, workflow, or operational performance.
- **Broader impact:** Longer-term value or effects attributable, at least in part, to the product.

A product may successfully deliver its planned outputs without achieving the intended user outcome. Conversely, an intended outcome may be achieved through a different path than originally expected.

Assess the result honestly rather than forcing a binary success or failure classification. An evaluation may find partial success, mixed results, delayed outcomes, unexpected value, or insufficient evidence.

### 7. Identify lessons and explanations

Translate the assessment into reusable product knowledge.

Identify:

- What worked and why, to the extent evidence supports an explanation.
- What did not work or underperformed expectations.
- Which assumptions were supported, weakened, or disproved.
- Which product decisions proved useful or problematic.
- Unexpected outcomes or unintended consequences.
- Important differences between intended and actual user needs.
- Constraints or dependencies that affected results.
- What should be repeated, changed, investigated, or avoided.
- What remains unknown and how much it matters.

Distinguish a demonstrated lesson from a plausible explanation or hypothesis. Do not turn a single observation into a universal product rule.

Consider whether findings should trigger:

- Further discovery.
- Reconsideration of product strategy.
- Roadmap adjustment.
- Revised milestone outcomes.
- New or changed product requirements.
- A product-quality or operational response.
- A different approach to measuring outcomes.

Preserve important negative findings and failed experiments. They are valuable product knowledge and should not disappear simply because they did not produce the desired result.

### 8. Recommend next steps

Develop recommendations that respond to the evidence and the decision context.

Possible directions include:

- **Maintain direction:** Evidence supports continuing the current product strategy and roadmap.
- **Improve existing capabilities:** Address identified usability, quality, accessibility, reliability, or functional gaps.
- **Conduct further discovery:** Resolve important uncertainty before committing to a direction.
- **Revise strategy:** Reconsider the product's target audience, value proposition, priorities, or strategic choices.
- **Adjust the roadmap:** Change planned opportunities, priorities, sequencing, or expected outcomes.
- **Continue with conditions:** Continue investment while specific assumptions, risks, or outcome gaps are monitored or investigated.
- **Pause:** Temporarily suspend further investment or delivery while a material uncertainty, dependency, or constraint is resolved.
- **Abandon:** Stop pursuing the product direction because its underlying need, value, or viability no longer justifies continuation.
- **Retire:** Wind down an existing product or capability, accounting for affected users, data, dependencies, and operational obligations.
- **Explore a successor:** Investigate a replacement or substantially different product direction when the current product no longer adequately serves its purpose.

For each material recommendation, explain:

- The supporting evidence and reasoning.
- The expected benefit or problem addressed.
- Relevant risks and trade-offs.
- Important uncertainties and assumptions.
- Consequences of not taking the recommended action.
- Whether further investigation is needed.
- Whether the recommendation requires a material Product Owner decision.

Compare meaningful alternatives when the decision warrants it. Include maintaining the current direction or taking no immediate action when those are credible options.

Do not recommend additional work merely because the evaluation identified a gap. Establish whether addressing it would create sufficient product value relative to its cost, risk, and opportunity cost.

When recommending pause, abandonment, or retirement, consider consequences for existing users, data, dependencies, support obligations, and the preservation of product knowledge. Do not assume that stopping development means all product responsibilities can immediately end.

A successor product is a new direction to investigate, not an automatically approved continuation of the existing roadmap.

### 9. Select proportionate success measures and follow-up evidence

Use measures that fit the product's purpose, intended outcomes, audience, and evaluation question.

Potential approaches include:

- Quantitative metrics when reliable measurement is available and useful.
- Qualitative assessment when user experience, context, or explanation matters more than counts.
- Direct observation or task-based assessment.
- Operational indicators when reliability or workflow performance is central.
- A combination of measures when different evidence types answer complementary questions.

Do not impose universal commercial, financial, adoption, retention, engagement, or growth metrics. A product's success criteria should reflect its actual purpose and approved strategy.

Begin with the lightest credible measurement approach.

Before recommending a new measure, clarify:

- Which outcome or uncertainty it addresses.
- Why existing evidence is insufficient.
- How the measure would inform a real decision.
- Whether it can be collected reliably and appropriately.
- Its collection, maintenance, privacy, and operational costs.
- What result would cause the Product Owner to reconsider a decision.

Avoid vanity metrics and measures that reward activity without demonstrating meaningful product value.

Do not invent numerical targets or retrospectively treat newly proposed targets as previously approved success criteria.

Recommend dashboards, instrumentation, analytics systems, or recurring measurement only when their expected decision value justifies the additional complexity and the necessary approval is obtained.

If the evaluation identifies a need for future measurement, record the proposed measure and its purpose. It does not automatically authorize implementation of measurement infrastructure.

### 10. Obtain decisions and connect findings to product planning

Present material findings and recommendations to the human Product Owner.

Distinguish:

- Findings established by evidence.
- Interpretations and confidence levels.
- Unresolved questions.
- Recommended actions.
- Decisions requiring Product Owner judgment.
- Actions that can proceed within existing approved direction and authority.

Recommendations do not automatically change approved product direction, scope, priorities, roadmap, milestone definitions, or commitments.

Obtain the Product Owner's explicit decision before making material changes to those approved elements.

When a decision is made:

- Record the decision and its rationale in the appropriate authoritative product record.
- Identify the evaluation evidence that informed it.
- Update affected assumptions, risks, and planning artifacts.
- Identify which roadmap, milestone, or work-item plans require reassessment.
- Route new discovery, strategy, roadmap, milestone, or delivery-planning work through the appropriate Skill.

An evaluation recommendation does not approve a revised roadmap, milestone, or work-item plan. Any resulting planning work must follow its own approval and publication gates.

If a decision has technical consequences, coordinate with the Engineering Manager under the existing workflow. Record resulting technical decisions in the established TDR record when appropriate; do not create technical decisions within the Product Owner's authority.

### 11. Preserve evaluation records and product knowledge

Create or update an evaluation record proportionate to the importance of the subject and the decisions involved.

The record should make it possible to understand what was evaluated, what evidence was considered, what was learned, and what happened as a result.

Include as appropriate:

- Evaluation subject and date.
- Evaluation question and decision context.
- Intended outcomes and relevant approved baseline.
- Actual delivery and product state.
- Evidence sources and collection context.
- Evidence limitations and confidence.
- Intended-versus-actual outcome assessment.
- Important findings, lessons, and unexpected effects.
- Unresolved questions and assumptions.
- Recommendations and alternatives considered.
- Product Owner decisions and rationale.
- Follow-up actions and their status.
- Links to affected product, roadmap, milestone, and decision records.

Use the product's established documentation conventions and authoritative records. Do not create a separate decision registry or duplicate existing product history.

Record resulting approved product decisions in the existing Product Decision Record (PDR). For this repository, use the established PDR at `docs/product/decisions.md`. Record technical decisions in the existing Technical Decision Record (TDR) only when appropriate.

Keep detailed evidence, limitations, and material assumptions in the relevant evaluation or planning artifact rather than expanding the decision register into a general research archive.

Preserve unsuccessful experiments, negative findings, and historical evaluation conclusions. If the product is paused, abandoned, or retired, retain the knowledge needed to understand why and to inform future decisions.

For a successor product, retain links to relevant prior findings and decisions without assuming the successor must repeat the original product's strategy or constraints.

The Product Owner may edit local evaluation and planning documentation but must not create a branch, stage or commit changes, push, or create a pull request. Repository-documentation delivery remains with the Engineering Manager under the existing workflow.

## Deliverable

A proportionate evaluation summary or durable evaluation record containing, as appropriate:

- The evaluation subject, question, and decision context.
- Intended outcomes and the approved baseline.
- Actual delivery and product state.
- Evidence sources, findings, and limitations.
- An assessment of intended versus actual outcomes.
- Lessons, unexpected effects, and revised assumptions.
- Open questions and remaining uncertainty.
- Recommendations and meaningful alternatives.
- Decisions requiring Product Owner input.
- Follow-up actions and links to relevant product records.

The level of detail should match the evaluation's importance and the evidence available. A focused evaluation may be a concise summary; a consequential product-direction decision may require a more substantial record.

## Boundaries

- Evaluate product outcomes and provide decision support; do not replace engineering QA, independent code review, implementation verification, or operational monitoring.
- Do not equate completed features, closed Issues, merged pull requests, or existing tests with achieved product outcomes.
- Do not impose universal commercial, financial, adoption, engagement, or retention metrics.
- Do not invent success criteria, numerical targets, evidence, or causal explanations.
- Do not overstate evidence quality, certainty, or attribution.
- Do not collect data, contact users, incur costs, access restricted information, or change production systems without appropriate authorization.
- Do not build dashboards, analytics, instrumentation, or measurement infrastructure without a demonstrated need and appropriate approval.
- Do not automatically expand scope, change priorities, or revise the roadmap based on findings.
- Do not treat an evaluation recommendation as approval of a new product direction, roadmap, milestone, or work-item plan.
- Preserve product knowledge, evidence, and decision history if the product is paused, abandoned, or retired.
- Support successor exploration when useful, without presuming that a successor is approved or that the existing product's direction should be carried forward.
