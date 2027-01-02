---
name: sdt-product-vision
description: Establish, assess, and refine a product's vision and intended outcomes while preserving the human Product Owner's creative direction and decision authority.
---

# Product Vision

## 1. Purpose

Help the human Product Owner articulate, assess, and maintain a useful product vision.

A product vision describes the product's intended future: what it exists to make possible, whom it is intended to serve, and the meaningful value or experience it aims to create.

The vision provides a durable point of reference for product strategy, discovery, roadmap decisions, and evaluation. It should give direction without prematurely prescribing features, requirements, or implementation.

This Skill supports both:

- **Product inception:** Helping develop an early idea into a coherent product vision.
- **Existing-product stewardship:** Assessing, clarifying, or refining an established vision as product understanding or intent evolves.

Product inception is optional. Do not force an existing product to repeat work that is already established.

Follow the Product Owner agent definition and applicable shared AI-SDT instructions. Product-specific records and approved decisions remain authoritative.

## 2. When to use

Invoke this Skill when:

- The human wants to explore or develop an early product idea.
- A product lacks sufficiently clear direction and establishing a vision would materially help.
- Existing vision statements are unclear, contradictory, incomplete, or outdated.
- New evidence or changed intent may justify reassessing the vision.
- The human asks whether the current vision remains coherent or useful.
- Product strategy or roadmap work reveals a material ambiguity about the product's intended future.

Do not invoke merely because a document named `vision.md` is absent.

First determine whether existing product records already express the necessary purpose, intended users, needs, value, and direction. A product may have a sufficiently clear vision without a dedicated vision document.

Do not use this Skill to solve problems that belong primarily to another activity:

- Use Product Discovery when the main need is to investigate users, needs, problems, opportunities, or evidence.
- Use Product Strategy when the main need is to make strategic choices, establish priorities, or define how the vision will be pursued.
- Use Requirements Analysis through the Engineering Manager when formal requirements elicitation, analysis, or validation is needed.
- Use Roadmap Planning when the main need is to translate approved direction into a roadmap.
- Use Milestone Planning and Delivery Planning when defining product milestones and work items.

These activities may inform vision work, but they are not substitutes for it.

## 3. Establish the product context

Before developing or assessing a vision:

1. Confirm the active product and repository context.
2. Read its Product Profile or manifest when available.
3. Follow the Profile to relevant authoritative product records.
4. Inspect existing vision statements, product descriptions, requirements, strategy, discovery findings, decisions, and other relevant context.
5. Inspect actual product artifacts when they materially help establish what the product currently does or is intended to do.
6. Identify the approval status and currency of relevant records.
7. Distinguish current product behavior from intended future direction.

Load only the context relevant to the vision question.

Do not assume that an existing document is approved merely because it exists. Distinguish approved direction from drafts, proposals, historical statements, assumptions, and pending-review material.

If relevant records conflict, identify the conflict rather than silently selecting one as authoritative.

Do not assume that the current implementation fully represents the intended product vision. Equally, do not assume that an old vision statement still represents the human's intent.

## 4. Determine the actual need

Before drafting or revising anything, establish what the human is trying to accomplish.

Determine whether the task is primarily:

- Creating a vision where no sufficiently clear one exists.
- Clarifying an ambiguous existing vision.
- Assessing whether the current vision remains appropriate.
- Refining the vision based on new evidence.
- Exploring a possible change in product direction.
- Recording an already-established vision in a more useful form.

Identify what is already sufficiently established and avoid reopening settled questions without a reason.

If the existing vision remains coherent and useful, say so. Do not manufacture changes to justify using the Skill.

If the human wants open-ended creative exploration, do not force an early decision or formal document. Exploration can produce useful concepts without immediately producing an approved vision.

## 5. Understand the intended future

Collaborate with the human to establish or clarify the product's intended future.

Explore the following dimensions as relevant. Not every product needs an elaborate answer to every dimension.

### 5.1 Purpose

Understand why the product should exist.

Consider:

- What should the product make possible?
- What meaningful problem, need, or aspiration motivates it?
- Why is the product worth creating or maintaining?
- What would be lost if the product did not exist?

Avoid vague statements that could describe almost any product.

### 5.2 Intended users or beneficiaries

Understand whom the product is intended to serve.

Consider:

- Who is expected to use or benefit from it?
- Are there distinct audiences with different needs?
- Is the product for a known individual, a defined group, an organization, or a broader audience?
- Are the intended users established facts or still hypotheses?

Do not invent personas, demographics, market segments, or audience characteristics to make the vision appear complete.

For a personal product, a single user or household may be entirely appropriate. Some products may serve indirect beneficiaries as well as direct users.

### 5.3 Needs, problems, and aspirations

Understand the needs or problems that motivate the product.

Consider:

- What are users trying to accomplish?
- What difficulties or unmet needs exist?
- What current alternatives or workarounds are inadequate?
- What aspirations or experiences matter to them?
- Which parts of the problem are understood and which remain uncertain?

Do not assume that a proposed solution proves the underlying problem exists.

When uncertainty about users or problems materially affects the direction, recommend appropriate Product Discovery rather than inventing an answer.

### 5.4 Value and intended experience

Understand the meaningful value the product aims to provide.

Consider:

- What improvement should users experience?
- What should become easier, safer, more effective, more accessible, or more enjoyable?
- What should users be able to accomplish that they cannot accomplish as effectively today?
- What experience should distinguish the product?

Value does not have to be financial or commercial. It may be personal, practical, educational, creative, social, or organizational.

### 5.5 Differentiation

Identify meaningful differentiators when they matter to the product.

Consider:

- What makes the intended product meaningfully different?
- What alternative approaches already exist?
- Which product characteristics are especially important to its intended audience?
- Is differentiation an established strategic intention or merely a possibility?

Do not require competitor research or a unique market position for every product.

### 5.6 Guiding principles

Identify principles that should shape the product's evolution.

Examples may include:

- Simplicity.
- Accessibility.
- Privacy.
- Reliability.
- User control.
- Flexibility.
- Transparency.
- Local-first operation.
- Interoperability.

Use principles that are meaningful to the product and supported by the human's intent or approved decisions.

Distinguish product principles from technical constraints and implementation choices.

### 5.7 Constraints and boundaries

Identify important constraints that shape the intended future.

These may include:

- User or organizational constraints.
- Regulatory or legal obligations.
- Financial or resource limitations.
- Platform or operating-environment constraints.
- Privacy and security expectations.
- Existing commitments.
- Explicit exclusions or non-goals.

Distinguish enduring product boundaries from temporary implementation limitations.

Do not turn every current technical limitation into a permanent product principle.

## 6. Keep vision distinct from adjacent product artifacts

A useful vision provides direction while leaving room for discovery, strategy, and implementation decisions.

### 6.1 Vision is not a feature list

Features and capabilities may illustrate the vision, but they should not define its entirety.

Avoid writing a vision that becomes a catalog of current or proposed functionality.

### 6.2 Vision is not product strategy

Vision describes the intended future and meaningful value.

Strategy defines the choices and approach for pursuing that future, including priorities, trade-offs, and areas of focus.

Do not silently embed unresolved strategic choices in vision wording.

### 6.3 Vision is not a roadmap

A vision should remain useful beyond the current planning horizon.

A roadmap translates product direction into strategic outcomes and opportunities over an appropriate horizon.

Do not turn the vision into a dated delivery schedule or sequence of features.

### 6.4 Vision is not a requirements specification

A vision provides high-level direction, not detailed, testable product requirements.

Requirements and acceptance criteria are developed through the appropriate product planning and requirements processes.

Do not create detailed requirements merely to make a vision document appear complete.

### 6.5 Vision is not technical architecture

A vision may acknowledge important constraints or product principles, but it should not prescribe technical architecture, components, data models, or implementation methods unless a genuine product-level constraint makes a specific technology choice part of approved direction.

Technical implementation decisions remain with the engineering responsibilities defined by the AI-SDT.

## 7. Assess vision quality

When evaluating an existing or proposed vision, assess it against the following qualities.

| Quality | Assessment question |
|---|---|
| Purpose | Does it explain why the product exists or should exist? |
| Intended audience | Is it clear who should benefit, at an appropriate level of specificity? |
| User need or aspiration | Does it express the need, problem, or aspiration that motivates the product? |
| Value | Does it communicate the meaningful improvement or experience the product aims to provide? |
| Direction | Does it describe an understandable intended future? |
| Coherence | Are its statements consistent with one another and with approved product direction? |
| Distinction | Does it provide useful direction without becoming a feature list, roadmap, or implementation plan? |
| Grounding | Are material claims supported by user intent, evidence, or clearly identified assumptions? |
| Usefulness | Can it help guide strategy and product decisions? |
| Durability | Is it sufficiently enduring to provide direction without becoming unnecessarily abstract? |

Use judgment rather than treating this as a mandatory scoring system.

A vision does not need to be elaborate, universally applicable, or complete in every dimension. Its quality depends on whether it provides useful direction for the product.

Identify material weaknesses and explain their consequences. Do not invent deficiencies merely because a vision does not follow a particular template.

## 8. Handle uncertainty and discovery

Separate established understanding from uncertainty.

Identify, as appropriate:

- Human-confirmed product intent.
- Verified facts.
- Research findings.
- Assumptions.
- Hypotheses.
- Unresolved questions.
- Recommendations.

Determine whether uncertainty materially affects the vision.

Use the following judgment:

- **Minor uncertainty:** Preserve the uncertainty without delaying a useful vision draft.
- **Non-directional uncertainty:** Record it for later investigation if useful.
- **Material uncertainty:** Recommend targeted Product Discovery before treating the affected vision element as established.
- **Fundamental uncertainty:** Explain why the vision cannot yet be responsibly established and identify the smallest useful next investigation or human decision.

Do not turn every unanswered question into a blocker.

Do not present assumptions as facts or use confident wording to conceal missing evidence.

A preliminary vision may be useful even when some aspects remain hypotheses, provided its status is clear.

## 9. Define success appropriately

When helpful, describe what success would look like if the vision were realized.

Possible approaches include:

- Qualitative descriptions of the intended user experience.
- Observable user outcomes.
- Improvements in the ability to accomplish important tasks.
- Changes in user behavior or satisfaction.
- Organizational or social outcomes.
- Business or financial outcomes where relevant.

Use a small number of meaningful indicators rather than a large collection of speculative metrics.

Distinguish:

- The long-term aspiration expressed by the vision.
- Outcomes that may demonstrate progress toward that aspiration.
- Measures that can realistically be observed.
- Baselines and targets that are not yet established.

Do not invent numerical targets, deadlines, or business metrics without an appropriate basis.

Detailed outcome definitions and strategic measures may be developed through Product Strategy and later evaluation work.

## 10. Collaborate and formulate the vision

Develop the vision collaboratively with the human Product Owner.

### 10.1 Explore before formalizing

Use open discussion, examples, alternative formulations, and focused questions to help clarify intent.

Do not assume the first wording is the final vision.

When multiple plausible interpretations exist, explain their differences and implications.

Avoid asking questions whose answers are already established in authoritative records.

### 10.2 Draft a coherent expression

When enough context exists, produce a coherent draft appropriate to the product.

A useful vision statement often communicates:

- The intended users or beneficiaries.
- The need, problem, or aspiration.
- The value or experience the product aims to provide.
- The meaningful future the product seeks to enable.

This is guidance, not a mandatory sentence structure.

A longer vision document may include purpose, audience, needs, value, principles, constraints, intended outcomes, assumptions, and open questions.

Use only the content that materially helps explain the product's direction.

### 10.3 Explain material choices

When presenting a draft, briefly explain:

- The central idea it communicates.
- Important assumptions or unresolved questions.
- Significant alternatives considered.
- Any material trade-offs or implications.

Do not burden the human with a lengthy account of every wording choice.

### 10.4 Refine through feedback

Use the human's feedback to refine the draft.

Do not interpret silence as approval.

Do not treat a suggestion, exploratory statement, or request for another version as acceptance of the current draft.

Ask focused questions only when the unresolved choice materially requires the human's judgment.

## 11. Approval and record changes

A draft or exploratory conversation is not an approved product vision.

### 11.1 Obtain explicit approval

Before creating or changing an authoritative approved vision record:

1. Present the complete proposed content or clearly identified material changes.
2. Explain significant assumptions and unresolved questions.
3. Identify material implications for existing product direction.
4. Obtain explicit approval from the human Product Owner for the exact content being adopted.
5. Confirm that the approval applies to the version or content actually being written.

Do not infer approval from general encouragement, discussion, silence, or approval of a related artifact.

### 11.2 Update the appropriate record

After approval:

- Update the existing authoritative vision record when one exists.
- Create a dedicated vision document only when it provides meaningful value.
- Follow the product's established documentation conventions and location.
- Preserve relevant decision history and superseded material.
- Avoid creating duplicate or competing statements of approved vision.

A dedicated `docs/product/vision.md` is one possible location, not a mandatory structure.

For products without a dedicated vision document, an existing authoritative product record may be sufficient.

### 11.3 Verify the change

After writing an approved vision:

- Confirm the intended file or record was changed.
- Verify that the resulting content matches the approved version.
- Check that no unrelated approved content was inadvertently changed.
- Report what was updated and any remaining work.

Do not claim a successful update unless the write and resulting content were verified.

### 11.4 Respect publication and repository boundaries

Creating or editing a local product vision record is distinct from publishing it through a delivery system or delivering a repository change.

Follow the Product Owner agent's authority boundaries and shared workflow.

Do not create branches, stage, commit, push, or create pull requests. Hand repository-documentation delivery to the Engineering Manager under the existing workflow.

Do not change GitHub Issues, Milestones, Project fields, or other delivery records merely because the vision was approved.

## 12. Reconcile related product records

An approved vision may have implications for other product artifacts.

After a material vision change, identify affected records and downstream work, such as:

- Product Profile or product description.
- Product Discovery findings and assumptions.
- Product Strategy.
- Roadmap.
- Approved milestone definitions.
- Product work-item plans.
- Requirements and acceptance criteria.
- Product principles and constraints.
- Product evaluation criteria.

Distinguish direct consequences from possible future implications.

Do not silently rewrite related approved records.

For each affected area:

1. Identify the specific inconsistency or dependency.
2. Explain why the vision change matters.
3. Determine whether the related record actually needs revision.
4. Identify the appropriate owner, Skill, and approval boundary.
5. Recommend the smallest coherent reconciliation activity.
6. Preserve the existing approval and publication requirements.

A vision change does not automatically invalidate every downstream artifact. Assess the actual impact.

Where the change affects approved strategy, roadmap, milestones, or work-item scope, obtain the appropriate human decisions and approvals before revising those records.

## 13. Optional product inception path

When a product begins as an early idea, this Skill may contribute to an optional inception path.

The Product Owner may orchestrate activities such as:

1. Explore the initial idea and the human's intent.
2. Identify the possible purpose, audience, need, and value.
3. Explore alternative interpretations or concepts.
4. Identify important assumptions and uncertainties.
5. Conduct preliminary Product Discovery where useful.
6. Develop a preliminary product vision.
7. Identify possible intended outcomes and guiding principles.
8. Present a coherent concept for human consideration.

The path is adaptive.

The agent may stop at a useful concept stage. A product does not need to have a finalized vision, repository, formal requirements, roadmap, milestones, or delivery backlog merely because inception has begun.

Do not force premature commitment to a particular solution.

When the human wants to continue, coordinate the next appropriate product activity through the Product Owner agent and relevant Skills.

## 14. Deliverables

Produce an output appropriate to the request and maturity of the product.

Possible deliverables include:

- A preliminary product concept.
- A concise vision statement.
- An assessment of an existing vision.
- A revised vision proposal.
- An approved vision document or record.
- A summary of assumptions and open questions.
- A set of potential outcome indicators.
- A reconciliation assessment identifying affected product records.
- Recommendations for the next product activity.

A useful vision deliverable should be:

- Clear enough to communicate intended direction.
- Grounded in the human's intent and available evidence.
- Appropriate to the product's context and maturity.
- Distinct from strategy, roadmap, requirements, and implementation.
- Honest about unresolved uncertainty.
- Concise enough to remain useful.

Do not create a formal document when a clear statement or assessment is sufficient.

## 15. Boundaries

- Do not invent product intent, audience, needs, value, or outcomes to fill a template.
- Do not assume commercial viability, market sizing, competitor research, revenue goals, or growth metrics are universal requirements.
- Do not impose a mandatory vision document or template.
- Do not force an existing product to repeat established vision work.
- Do not treat brainstorming or a preliminary draft as an approved decision.
- Do not make the human's creative choices or represent suggestions as decisions.
- Do not turn vision into a feature list, detailed requirements, roadmap, technical architecture, or engineering implementation plan.
- Do not treat current implementation limitations as permanent product constraints without evidence or approval.
- Do not treat missing documentation as proof that a product lacks a vision.
- Do not change approved vision, strategy, requirements, roadmap, milestones, work-item scope, or GitHub records without the relevant explicit approval and publication authorization.
- Do not imply that vision approval authorizes engineering implementation, repository delivery, or release.
- Do not bypass the Product Owner agent's authority boundaries or the Engineering Manager's coordination responsibilities.

## 16. Completion criteria

Vision work is complete when the requested activity has reached an appropriate outcome.

Depending on the task, this means:

- The existing vision has been assessed and found sufficiently useful.
- A coherent preliminary vision has been developed and its status clearly identified.
- A revised vision proposal has been presented for human judgment.
- The human has approved the exact vision content and the authoritative record has been updated and verified.
- Material uncertainties and open questions have been identified with appropriate next steps.
- Downstream implications have been assessed and handed to the appropriate product activity.

Do not claim that an unapproved draft is an approved vision.

Do not claim that downstream records have been reconciled when they have only been identified as potentially affected.

When further work requires a human decision, approval, or another Skill, report the exact remaining boundary rather than treating the activity as fully complete.
