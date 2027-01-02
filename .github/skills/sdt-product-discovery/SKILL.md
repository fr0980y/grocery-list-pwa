---
name: sdt-product-discovery
description: Investigate product users, needs, problems, alternatives, opportunities, evidence, assumptions, and experiments at a depth proportionate to the decision.
---

# Product Discovery

## 1. Purpose

Reduce material uncertainty about a product, the people or contexts it serves, and the opportunities it may address.

Product Discovery helps the human Product Owner understand:

- Who may benefit from the product.
- What those people need, experience, or struggle with.
- Which problems or opportunities are worth addressing.
- What alternatives already exist.
- Which assumptions are supported or contradicted by evidence.
- What should be learned before making a consequential product decision.

Discovery informs product vision, strategy, roadmap, milestone planning, and product evaluation. It provides evidence and recommendations; it does not independently approve product direction, requirements, scope, or priorities.

Follow the Product Owner agent definition and applicable shared AI-SDT instructions. Product-specific records and approved decisions remain authoritative.

### 1.1 Product Discovery and Requirements Analysis

Product Discovery investigates whether, why, and for whom a product or opportunity may create value.

Requirements Analysis formalizes and validates requirements for an understood product scope.

These activities are related but distinct:

- Discovery helps establish and challenge understanding of users, needs, problems, opportunities, and possible solutions.
- Requirements Analysis translates an understood and approved scope into sufficiently clear, consistent, and validated requirements.
- Product work-item planning defines product-level purpose, bounded scope, and acceptance criteria.
- Engineering implementation planning determines how an authorized Issue will be implemented.

Do not use Discovery as a substitute for Requirements Analysis or engineering implementation planning.

When formal requirements elicitation, analysis, or validation is needed, hand the relevant questions and evidence to the Engineering Manager, who coordinates the Requirements Analyst under the existing AI-SDT structure.

## 2. When to use

Invoke this Skill when:

- Intended users, beneficiaries, or their context are insufficiently understood.
- User needs, problems, or aspirations are uncertain.
- A strategic choice depends on assumptions that could materially affect the decision.
- A new opportunity or proposed capability needs investigation.
- Existing alternatives or workarounds are not sufficiently understood.
- User feedback or observed outcomes challenge current product understanding.
- The human wants research, validation, experimentation, or deeper learning.
- Product evaluation identifies an unresolved question about user needs or product value.

Do not perform discovery ceremonially when existing evidence is sufficient for the decision.

Do not conduct research merely to produce a document or satisfy a prescribed lifecycle stage.

If the question can be answered reliably through existing authoritative records or direct inspection, use that evidence rather than initiating unnecessary research.

## 3. Frame the discovery activity

Begin by establishing what needs to be learned and why.

### 3.1 Identify the learning question

Define the question or uncertainty that discovery should address.

Examples include:

- Who experiences the problem?
- How do people currently accomplish the task?
- What makes the current experience difficult?
- How important is the problem to the intended users?
- Which alternative approaches are available?
- Why do users prefer one approach over another?
- Would a proposed capability address the underlying need?
- What prevents users from adopting or benefiting from the product?
- Did a delivered change improve the intended user outcome?

Avoid vague research goals such as "understand the market" or "learn more about users" without identifying the actual information needed.

### 3.2 Connect learning to a decision

Identify the product question or decision that the discovery may inform.

Examples include:

- Whether to pursue an opportunity.
- Whether an existing problem remains important.
- Which user group or need deserves greater attention.
- Whether a product concept is worth developing further.
- Whether a proposed capability is justified.
- Whether a strategic assumption remains credible.
- Whether a roadmap direction should be reconsidered.

A discovery activity should have a reason to exist beyond gathering information.

If no meaningful decision or product understanding could change as a result, reconsider whether the activity is necessary.

### 3.3 Establish scope and impact

Determine:

- Which product, audience, problem, or opportunity is in scope.
- Which decisions could be affected.
- How consequential an incorrect assumption would be.
- What is already known.
- What level of evidence is reasonably attainable.
- What time, effort, privacy, or resource constraints apply.

Use a narrow learning question when possible. Do not expand a focused investigation into unrelated market, user, or competitor research.

### 3.4 Identify decision sensitivity

Consider how much the decision depends on the uncertain information.

- **Low sensitivity:** The decision is unlikely to change regardless of the answer. Additional discovery may not be worthwhile.
- **Moderate sensitivity:** Better evidence could improve the decision or reduce avoidable rework.
- **High sensitivity:** A wrong assumption could materially affect product direction, user outcomes, investment, risk, or commitments.

The greater the impact of an incorrect assumption, the more carefully the evidence should be evaluated.

Do not use a numerical confidence score merely to make an uncertain decision appear precise.

## 4. Inspect existing knowledge

Before gathering new evidence, establish what is already known.

Inspect relevant sources such as:

- Product Profile and authoritative product descriptions.
- Product vision and strategy.
- Existing discovery findings and research artifacts.
- Product Decision Records (PDRs).
- Material assumptions and planning records.
- User feedback and support records.
- Usage analytics or operational evidence, where available.
- Product evaluation findings.
- Existing prototypes and product artifacts.
- Relevant external research and public information.
- Previous experiments and their results.

For each important source, consider:

- Who produced it?
- When was it produced?
- What population, product version, or context does it represent?
- What question was it intended to answer?
- How was the information obtained?
- What limitations or biases may affect it?
- Is it still relevant to the current decision?

Distinguish historical evidence from current conditions.

Do not assume that the absence of recorded feedback means users have no concerns, or that the absence of analytics means an opportunity does not exist.

### 4.1 Inspect actual product behavior where relevant

When discovery concerns an existing product, inspect the actual product or relevant artifacts where useful.

Distinguish:

- What the product is intended to do.
- What its documentation says it does.
- What the implementation appears to do.
- What users actually experience.
- What has been directly observed or verified.

Do not infer user satisfaction or product value solely from implementation details.

Technical exploration may help establish feasibility or expose constraints, but it must remain proportionate to the discovery question. Do not turn this Skill into an engineering implementation plan or direct engineering work outside the existing EM workflow.

## 5. Map uncertainty and assumptions

Organize the important uncertainties before selecting methods.

### 5.1 Distinguish information types

Classify material information appropriately:

- **Fact:** An established statement supported by a reliable source.
- **Observation:** Something directly observed in a defined context.
- **Research finding:** A conclusion supported by collected or reviewed evidence.
- **Interpretation:** A reasoned explanation of observations or findings.
- **Assumption:** An unverified premise currently being relied upon.
- **Hypothesis:** A proposition that can be investigated or tested.
- **Unknown:** Information not currently available.
- **Open question:** An unresolved matter requiring further evidence or human judgment.

Do not present interpretations, assumptions, or hypotheses as verified facts.

### 5.2 Identify material assumptions

An assumption is material when a different answer could change product direction, priorities, scope, or an important decision.

For each material assumption, consider:

- What is being assumed?
- Why is it currently believed?
- What evidence supports or challenges it?
- Which decisions depend on it?
- What could happen if it is wrong?
- What would cause it to be revisited?

Do not create a large assumption inventory for every minor uncertainty.

### 5.3 Prioritize learning

Prioritize uncertainties according to:

- Potential impact on the decision.
- Likelihood that the current assumption is wrong.
- Strength and relevance of available evidence.
- Cost of being wrong.
- Cost and feasibility of obtaining better evidence.
- Whether the uncertainty can be deferred safely.

Investigate the uncertainties that matter most. Avoid spending disproportionate effort on low-impact questions.

## 6. Select proportionate discovery methods

Choose methods that can answer the actual learning question.

No research method is universally required. A combination may be useful, but do not select methods simply because they are familiar or commonly used in product management.

### 6.1 User conversations and interviews

Useful for understanding:

- User motivations and context.
- Problems and workarounds.
- Expectations and preferences.
- Decision-making and behavior.
- Reactions to concepts or experiences.

Prefer questions about actual experiences and behavior over leading questions that invite agreement with a proposed solution.

Avoid treating hypothetical enthusiasm as proof that someone will adopt or use a product.

### 6.2 Observation and contextual inquiry

Useful when people may have difficulty describing what they actually do.

Observe relevant tasks, environments, workarounds, and constraints where appropriate and permitted.

Distinguish what was observed from what was inferred.

### 6.3 Surveys and structured feedback

Useful for gathering comparable responses across a defined audience.

Consider:

- Whether the intended audience is represented.
- Whether questions are neutral and understandable.
- Whether response options introduce bias.
- Whether respondents are self-selected.
- Whether the sample supports the conclusions being drawn.

Do not imply statistical representativeness without an appropriate sampling basis.

### 6.4 Existing feedback and support evidence

Useful for identifying recurring concerns, unmet needs, confusion, and user-reported outcomes.

Consider the population represented by the feedback and the reasons people may or may not provide it.

A small number of reports may reveal a meaningful problem without establishing how widespread it is.

### 6.5 Usage and operational evidence

Useful for understanding observed product behavior, adoption, task completion, errors, and changes over time.

Check:

- What was measured.
- How it was measured.
- Which users or events are included.
- Whether instrumentation is reliable.
- Whether relevant context is missing.
- Whether observed behavior supports the interpretation.

Usage data can show what happened; it does not automatically explain why.

Do not invent analytics, usage metrics, or behavioral conclusions when the data does not exist.

### 6.6 Market and competitor research

Useful when the product context warrants understanding external alternatives, market conditions, or competing approaches.

Consider:

- Existing products and substitutes.
- Alternative ways users solve the problem.
- Relevant market changes.
- Pricing or business models where material.
- Strengths and weaknesses of alternatives.
- Evidence of unmet needs or differentiation opportunities.

Distinguish competitor claims from independently verified product capabilities.

Do not assume that commercial market sizing, competitor analysis, or revenue potential is relevant to personal, internal, educational, creative, or other non-commercial products.

### 6.7 Prototypes and concept evaluation

Useful for exploring whether a proposed experience or concept addresses a need.

A prototype may help people react to something concrete rather than a verbal description.

Be clear about what the prototype represents and what it does not establish.

Positive reactions to a concept do not prove usability, adoption, technical feasibility, or long-term value.

Do not create a prototype merely to satisfy this Skill. Use existing artifacts or coordinate appropriate work when a prototype is genuinely useful.

### 6.8 Experiments

Useful for testing a specific hypothesis under defined conditions.

An experiment should be designed around the uncertainty and decision it is intended to inform.

Do not describe an activity as an experiment if it cannot distinguish between plausible explanations or produce useful evidence.

### 6.9 Desk research and external sources

Useful for investigating existing knowledge, standards, industry practices, published research, and relevant context.

Prefer authoritative, current, and directly relevant sources.

Record publication dates and distinguish primary evidence from summaries or commentary.

Do not treat an external source as authoritative merely because it is widely repeated.

### 6.10 Technical feasibility exploration

Technical investigation may be useful when an opportunity depends on a material feasibility assumption.

Keep the question product-oriented, such as whether a capability appears feasible within known constraints.

Use the Engineering Manager and appropriate engineering specialists when the investigation requires engineering expertise or implementation work.

Do not use Discovery to authorize engineering implementation or create the Issue-level engineering plan.

## 7. Gather evidence responsibly

### 7.1 Prefer relevant primary evidence

Where feasible, prefer evidence obtained directly from the people, systems, or situations relevant to the learning question.

Secondary research can provide valuable context, but identify its source and limitations.

Use the strongest evidence reasonably available for the decision. Do not demand expensive primary research when existing evidence is sufficient.

### 7.2 Record evidence context

For material evidence, preserve enough context to interpret it later.

Depending on the method, record:

- Source or research artifact.
- Date or period.
- Research question.
- Method used.
- Relevant audience, sample, or coverage.
- Product version or context.
- Observations or results.
- Known limitations.
- Potential bias.
- Researcher's interpretation.

Do not collect or retain unnecessary personal information.

### 7.3 Respect privacy and security

Follow applicable security, privacy, and data-handling requirements.

When conducting research involving people or their data:

- Use appropriate permission and consent.
- Avoid collecting sensitive or identifying information unless necessary and authorized.
- Minimize the information retained.
- Protect research artifacts and access.
- Respect applicable organizational, legal, and platform restrictions.

Do not expose private user feedback, personal information, or confidential research material in public records or external services without authorization.

### 7.4 Be honest about research limitations

Do not overstate the significance of small, indirect, biased, or incomplete samples.

Distinguish:

- What participants said.
- What participants did.
- What was directly observed.
- What the evidence suggests.
- What remains unproven.

A few interviews may provide useful qualitative insight without establishing prevalence across a broader population.

A survey may reveal reported preferences without proving actual behavior.

A competitor's marketing claims do not establish independently verified capabilities.

A prototype reaction does not establish sustained product value.

State limitations when they materially affect interpretation or decisions.

## 8. Compare explanations and alternatives

Avoid confirmation bias and premature commitment to a preferred solution.

### 8.1 Consider plausible explanations

For a material finding, consider whether alternative explanations could account for it.

For example:

- Is the problem caused by the product, the user's context, or an external constraint?
- Does observed behavior reflect a genuine preference or a workaround?
- Is a reported difficulty common or limited to a particular situation?
- Does an apparent opportunity reflect an unmet need or merely interest in a novel idea?

Do not assume the first explanation is correct.

### 8.2 Compare possible approaches

When relevant, identify plausible alternatives, including:

- Improving an existing experience.
- Addressing a different underlying need.
- Using an existing alternative or workaround.
- Reducing scope.
- Serving a different audience.
- Deferring the opportunity.
- Taking no action.

Compare alternatives against user needs, evidence, value, constraints, and risks.

Do not assume that building a new capability is the only valid response to a discovered problem.

### 8.3 Seek disconfirming evidence

Actively consider what evidence would weaken the current hypothesis or preferred explanation.

Look for:

- Contradictory observations.
- Users who experience the problem differently.
- Cases where the proposed solution would not help.
- Evidence that the problem is less important than assumed.
- Existing alternatives that already address the need adequately.

Do not selectively present only evidence that supports a desired direction.

## 9. Design further research or experiments

Recommend additional learning only when its expected value justifies its cost and effort.

### 9.1 Define the learning activity

For a proposed research activity or experiment, specify as appropriate:

- The question or hypothesis.
- Why the uncertainty matters.
- The target audience or context.
- The method.
- The evidence to collect.
- The conditions under which the activity will be conducted.
- The effort, cost, and practical constraints.
- The known limitations.
- How the results could affect the relevant decision.

Avoid proposing research that cannot reasonably change understanding or action.

### 9.2 Define interpretation before results

When appropriate, determine in advance how evidence will be interpreted.

Consider:

- What observations would support the hypothesis?
- What observations would weaken it?
- What alternative explanations remain possible?
- What result would justify further investigation?
- What result would justify changing the recommendation?
- What decision remains a matter of human judgment?

Use qualitative interpretation where numerical thresholds would be artificial.

When numerical thresholds are appropriate, explain their basis. Do not invent arbitrary success criteria or imply that a small experiment provides statistical certainty.

### 9.3 Keep experiments proportionate

Prefer the smallest useful research activity or experiment that can reduce the material uncertainty.

Do not build a large prototype, recruit an extensive sample, or establish elaborate analytics when a focused investigation can answer the question.

Identify when an experiment is not feasible or would not provide meaningful evidence.

### 9.4 Authorization for experiments

A proposed experiment is not automatically authorized.

Before undertaking activities that involve external commitments, spending, user contact, collection of personal information, production changes, or other consequential effects, obtain the relevant explicit authorization and follow applicable organizational procedures.

Do not imply that product discovery approval authorizes implementation, deployment, or release.

## 10. Synthesize findings

Translate evidence into useful product understanding.

A discovery synthesis should explain:

1. What question was investigated.
2. Why the question mattered.
3. What methods and evidence sources were used.
4. What was learned.
5. How strong and relevant the evidence is.
6. Which assumptions were supported, weakened, or contradicted.
7. What remains unknown.
8. What alternative explanations remain plausible.
9. What the findings mean for product direction or decisions.
10. What should happen next.

### 10.1 Separate findings from conclusions

Distinguish direct observations and research findings from interpretations and recommendations.

For example:

- Finding: Several interviewed users described difficulty completing a particular task.
- Interpretation: The task may be unnecessarily complex for those users.
- Hypothesis: Simplifying the task may improve completion.
- Recommendation: Investigate the most difficult interaction before committing to a redesign.

Do not present the interpretation or hypothesis as if it were directly observed.

### 10.2 Assess evidence strength

Evaluate evidence in context.

Consider:

- Relevance to the learning question.
- Source reliability.
- Recency.
- Coverage of the intended audience or situation.
- Consistency across independent sources.
- Potential bias.
- Method limitations.
- Whether the evidence directly or indirectly supports the conclusion.

Do not reduce evidence quality to a single score unless a particular research method justifies one.

### 10.3 Identify what changed

Explain whether discovery:

- Confirmed existing understanding.
- Strengthened an assumption.
- Weakened or contradicted an assumption.
- Revealed a new need or opportunity.
- Identified a previously overlooked constraint.
- Changed the relative importance of alternatives.
- Left the original question unresolved.

A finding that existing understanding remains credible is still useful when supported by appropriate evidence.

### 10.4 Identify decision implications

Explain which product decisions may be affected and how.

Possible implications include:

- Vision remains appropriate.
- Vision needs reconsideration.
- Strategy or priorities may need adjustment.
- A roadmap opportunity is strengthened or weakened.
- A new opportunity deserves further evaluation.
- An existing capability may need improvement.
- More discovery is justified.
- No change is currently warranted.

Findings inform decisions; they do not make or approve them.

## 11. Recommend next steps

Recommend the smallest useful next action based on the findings.

Possible next steps include:

- Accepting the current understanding.
- Recording a material finding or assumption.
- Asking the human to decide between supported alternatives.
- Conducting focused additional research.
- Running a defined experiment.
- Revisiting product vision or strategy.
- Reconsidering roadmap priorities.
- Proceeding to product work-item planning when the relevant direction and prerequisites are established.
- Handing formal requirements questions to the Engineering Manager.
- Handing technical feasibility questions to the Engineering Manager and relevant specialists.
- Deferring or abandoning an opportunity.

Do not automatically turn every discovery finding into a roadmap item, milestone, Issue, or requirement.

Do not expand approved scope based solely on research findings. Present the implications and obtain the appropriate human decision.

If evidence is insufficient for a decision, explain what remains uncertain and whether further learning is worth pursuing.

## 12. Preserve findings and decisions

Preserve material discovery outputs in the product's established documentation structure.

### 12.1 Discovery records

Record durable findings when they are likely to inform future decisions or prevent repeated investigation.

A discovery record should be proportionate to the activity and may include:

- Learning question and decision context.
- Scope and audience.
- Methods and sources.
- Findings and supporting evidence.
- Evidence quality and limitations.
- Assumptions and hypotheses.
- Alternative explanations.
- Remaining uncertainty.
- Product implications.
- Recommended next steps.
- References to related decisions and planning records.

Keep raw research artifacts in an appropriate product location when retention is justified and permitted.

Do not create a formal discovery document for every minor investigation. A concise record, update to an existing document, or reference to existing evidence may be sufficient.

### 12.2 Product decisions

Record approved product decisions in the product's existing authoritative Product Decision Records (PDRs).

For the Grocery List PWA, the existing decision record is:

`docs/product/decisions.md`

Do not create a parallel decision registry.

Discovery findings and approved decisions are different records of information:

- Discovery records preserve what was learned and the evidence supporting it.
- PDRs preserve the human-approved product decision and its rationale.

Use stable references to connect the findings and decisions.

Do not write a recommendation or tentative conclusion into the authoritative decision record as an approved decision.

### 12.3 Assumptions

Preserve material assumptions in the relevant discovery or planning record.

Include, as appropriate:

- The assumption.
- Its rationale.
- Evidence currently available.
- Affected product scope or decisions.
- Consequences if incorrect.
- Conditions that would cause it to be revisited.

Do not create a separate assumption registry when the product already has an appropriate authoritative location.

### 12.4 Verify record changes

After creating or updating a record:

- Verify that the write succeeded.
- Confirm the content matches the intended result.
- Check references to related decisions and evidence.
- Preserve existing authoritative history.
- Report what was updated.

Do not claim a record was created or changed unless the result was verified.

Follow the Product Owner agent's repository and publication boundaries. Do not create branches, stage, commit, push, or create pull requests. Hand repository-documentation delivery to the Engineering Manager under the existing workflow.

## 13. Deliverables

Produce a discovery output proportionate to the activity.

A discovery summary should ordinarily include:

- **Learning question:** What needed to be understood?
- **Decision context:** Why did it matter?
- **Scope:** Which product, users, or situation were investigated?
- **Methods and sources:** How was evidence obtained?
- **Findings:** What was learned?
- **Evidence quality:** How relevant and reliable is the evidence, and what are its limitations?
- **Assumptions:** Which assumptions were supported, weakened, contradicted, or left unresolved?
- **Alternatives:** Which plausible explanations or approaches remain?
- **Implications:** What could change in product understanding or direction?
- **Next steps:** What is recommended?
- **Human decisions:** Which choices require the Product Owner's judgment?

For a small investigation, these elements may be communicated in a concise response rather than a formal document.

For substantial research, provide references to supporting artifacts and preserve the findings in an appropriate product record.

Do not create unnecessary reports or repeat evidence that is already preserved elsewhere.

## 14. Boundaries

- Discovery depth depends on product purpose, uncertainty, impact, and risk.
- Do not perform discovery ceremonially when available evidence is sufficient.
- Do not assume market research, competitor analysis, market sizing, or commercial viability assessment is universally required.
- Do not fabricate user research, customer evidence, usage metrics, market facts, or experiment results.
- Do not present assumptions, hypotheses, interpretations, or small-sample findings as established facts.
- Do not treat a hypothesis as validated merely because it sounds plausible or receives positive feedback.
- Do not ignore contradictory evidence or alternative explanations.
- Do not collect or retain unnecessary personal or sensitive information.
- Do not make external commitments, spend money, contact users, or conduct consequential experiments without the relevant authorization.
- Do not treat discovery findings as automatic approval to change product vision, strategy, roadmap, priorities, requirements, or scope.
- Do not turn Discovery into Requirements Analysis or engineering implementation planning.
- Do not bypass the Engineering Manager's coordination of engineering specialists or the Requirements Analyst.
- Do not create a parallel decision registry or duplicate authoritative product records.
- Do not create repository branches, commits, pushes, or pull requests.
- Do not claim successful research, verification, or record changes without supporting evidence.

## 15. Completion criteria

Discovery is complete when the requested learning activity has reached a useful and honestly characterized outcome.

Depending on the activity, this means:

- The learning question has been answered sufficiently for the decision.
- Existing evidence has been assessed and found adequate.
- Material assumptions have been identified and their evidence evaluated.
- A hypothesis has been investigated with findings and limitations clearly reported.
- An experiment or research proposal has been prepared for the required authorization.
- Remaining uncertainty has been explicitly identified and a justified next step recommended.
- Findings have been preserved in an appropriate product record when their future value warrants it.
- Decisions requiring human judgment have been presented without being made on the human's behalf.

Discovery does not require every uncertainty to be eliminated.

Do not claim a hypothesis is validated when the evidence is insufficient. Do not claim a product decision has been approved merely because discovery supports it.

When further progress depends on a human decision, authorization, Requirements Analyst handoff, or engineering investigation, identify the exact boundary and preserve the findings needed to resume.
