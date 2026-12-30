---
name: sdt-scope-completion-assessment
description: Assess whether an approved project phase or milestone appears complete. Reconcile authoritative scope with the complete GitHub Issue inventory, delivery status, acceptance-criteria tracking, and applicable completion evidence. Identify outstanding work, loose ends, discrepancies, and uncertainties for Product Owner review.
argument-hint: "[milestone] [phase] (e.g., 1 3)"
---

# Scope Completion Assessment

## Assessment Parameters and Target Resolution

This Skill accepts optional positional numeric parameters:

`/sdt-scope-completion-assessment [milestone] [phase]`

Interpret parameters strictly by position:

- First numeric parameter: milestone number.
- Second numeric parameter: phase number within that milestone.

Examples:

- `/sdt-scope-completion-assessment` — Infer the target from available project context.
- `/sdt-scope-completion-assessment 1` — Assess the entirety of Milestone 1.
- `/sdt-scope-completion-assessment 1 3` — Assess Milestone 1, Phase 3.
- `/sdt-scope-completion-assessment 2 1` — Assess Milestone 2, Phase 1.

Apply these rules:

1. Explicit parameters take precedence over inferred context.
2. When neither parameter is supplied, use authoritative project records and relevant conversation context to identify the likely target.
3. One number means the entire milestone, including all applicable phases.
4. Two numbers mean the specified phase within the specified milestone.
5. A single positional number must never be interpreted as a phase number.
6. If multiple targets remain plausible, ask one concise clarification question.
7. Never interpret unrelated numeric identifiers, such as Issue or PR numbers, as milestone or phase parameters.
8. Verify that the target exists in the authoritative project plans.
9. If supplied numbers do not identify a valid target, report the problem and request clarification.
10. State the resolved target and assessment type before beginning.

The assessment type is independent of the numeric parameters:

- **Interim:** Evaluates current progress without declaring the target complete.
- **Final:** Determines whether the target can be declared complete.

Use an explicitly requested assessment type when provided. Otherwise, default to a final assessment unless context clearly establishes that an interim assessment is intended. Ask for clarification if ambiguity materially affects the assessment.

Never silently guess the target or assessment type.

## Purpose

Determine whether available evidence supports declaring an approved project phase or milestone complete.

The assessment should answer:

1. What approved scope and deliverables were expected?
2. What work items are associated with the target?
3. Is any known required work still outstanding?
4. Are the associated Issues and their acceptance-criteria records reconciled?
5. Does available delivery evidence support the expected outcomes?
6. What discrepancies, uncertainties, or incomplete records need Product Owner attention?

This is a **scope-completeness and reconciliation assessment**, not a second detailed review of every completed Issue.

Detailed verification of an individual Issue's implementation, acceptance criteria, tests, and applicable quality gates belongs in the project's Issue-finalization workflow. This Skill checks the resulting records and evidence for completeness and consistency.

The Skill identifies findings and recommends follow-up; it does not make project-authority decisions.

## When to Use

Invoke this Skill when:

- Assessing whether a phase or milestone is ready to be declared complete.
- Evaluating progress and identifying remaining work.
- Reconciling approved scope with Issues and delivered implementation.
- Re-establishing delivery status after an interruption.
- Checking whether planned work and expected deliverables have been accounted for.
- Identifying incomplete acceptance-criteria checklists and other tracking loose ends.

Do not use this Skill as a substitute for detailed QA, Independent Code Review, Issue finalization, implementation planning, or project resumption procedures.

## Inputs and Sources

Use available authoritative project records, including:

- Roadmap and milestone plan.
- Applicable phase plan.
- Requirements and acceptance criteria.
- Architecture and design decisions where relevant.
- Approved scope changes, exceptions, and deferrals.
- GitHub Issues, milestones, labels, comments, and Project fields.
- Relevant pull requests, commits, and repository contents.
- QA and Independent Code Review (ICR) results where applicable.
- Available automated verification results.
- Project workflow instructions governing completion and quality gates.

Use current repository and GitHub records wherever accessible. Do not rely on conversation history as a substitute for current project records.

If a relevant source is unavailable, report the limitation and explain whether it affects the assessment.

## Authority and Safety

Apply the project's established authority model:

1. The approved roadmap establishes product direction and milestone boundaries.
2. The approved milestone plan establishes milestone scope, deliverables, dependencies, and completion criteria.
3. Phase plans organize delivery within the approved milestone scope.
4. Approved scope changes, exceptions, and deferrals affect the applicable completion requirements.
5. Requirements, architecture, and design decisions provide supporting detail and constraints.
6. Issue decomposition plans describe the intended work-item breakdown but do not independently authorize product scope.
7. GitHub Issues are operational work records. Their lifecycle state does not independently prove delivery or acceptance.
8. Repository contents and merged changes provide implementation evidence but do not independently prove that all acceptance criteria are satisfied.
9. QA and ICR are separate quality gates when required by the applicable project workflow.
10. The Product Owner retains authority over scope changes, exceptions, and classification or lifecycle decisions wherever the workflow reserves those decisions to the Product Owner.

### Read-only operation

This Skill is read-only.

Do not:

- Modify Issues, comments, labels, milestones, or Project fields.
- Close or reopen Issues.
- Change acceptance criteria or approved plans.
- Create Issues or silently add work to approved scope.
- Approve scope changes, exceptions, or deferrals.
- Authorize implementation, publication, or deployment.
- Present a recommendation as an approved decision.

Report recommended corrective actions separately from findings.

## Assessment Procedure

### 1. Establish the assessment baseline

Identify:

- Repository and target phase or milestone.
- Assessment type: interim or final.
- Applicable roadmap and milestone plan.
- Approved scope and acceptance criteria.
- Default branch and exact repository revision being assessed.
- Applicable phase plan and Issue decomposition plan, if available.
- Approved scope changes, exceptions, and deferrals.
- Project workflow requirements relevant to completion and quality gates.
- Exact GitHub milestone and phase label used to classify work items.

Record relevant revisions, commit SHAs, Issue numbers, PR numbers, and links where available.

Use a consistent repository revision for implementation assessment. If the default branch changes during the assessment, identify the revision actually assessed.

If authoritative scope sources conflict, report the conflict rather than silently choosing an interpretation.

### 2. Establish the expected scope

Review the applicable authoritative plans and identify the target's:

- Objectives and intended outcomes.
- Deliverables.
- Requirements and acceptance criteria.
- Dependencies.
- Cross-cutting obligations.
- Required quality and verification activities.
- Explicit exclusions and deferrals.

For a phase assessment, consider only the scope assigned to that phase and its relevant dependencies.

For a milestone assessment, consider the entire approved milestone, including all applicable phases and shared deliverables.

Distinguish approved scope from proposed, discovered, or otherwise unapproved work.

Create a practical summary of the expected deliverables and completion criteria. Do not turn this assessment into an unnecessarily detailed implementation or file-by-file audit.

### 3. Establish the GitHub Issue inventory

This step is mandatory.

Determine the exact GitHub milestone and phase label associated with the target. Use actual project records and naming conventions; do not invent or substitute a label without verifying it.

Retrieve the complete set of Issues matching:

- The target repository.
- The target GitHub milestone.
- The exact phase label.

Include both open and closed Issues. Retrieve all result pages when pagination is required.

**Inventory completeness procedure:**

1. Retrieve the matching OPEN Issues.
2. Retrieve the matching CLOSED Issues.
3. Account for all result pages for both queries.
4. Combine the two result sets.
5. Deduplicate by Issue number.
6. Verify that the resulting inventory uses the intended repository, milestone, and exact phase label.
7. Record the filters, result counts, and any limitations in the assessment report.

Use another reliable retrieval method if the available GitHub interface does not support this exact procedure.

If an exact filtered search returns no results or cannot be used, do not interpret that result as proof that no matching Issues exist. Use a reliable alternative, such as retrieving open and closed Issues separately and filtering the results locally.

Explicitly report:

- The unsuccessful or unavailable exact search.
- The fallback retrieval method.
- The repository, milestone, and phase-label filters applied.
- The open and closed result counts and combined deduplicated count.
- Any pagination, retrieval, or completeness limitations.

The essential requirement is to establish and explain how the complete open-and-closed inventory was obtained.

Do not claim that the inventory is complete merely because a search returned results or because one result page was retrieved.

If the available GitHub search or listing capabilities cannot establish a complete inventory, report that limitation. Do not claim that all work items have been reconciled.

#### 3.1 Identify outstanding Issues

Catalog every matching Issue that is not completed.

Treat an Issue as outstanding when:

- Its GitHub Issue state is Open; or
- Its GitHub Project Issue Status is not Done, where that field is available.

An Open Issue remains outstanding even if its Project Issue Status says Done.

A Closed Issue whose Project Issue Status is not Done must be reported as a lifecycle discrepancy.

If Project Issue Status is inaccessible, report the GitHub Issue state and identify the Project-status limitation. Do not infer an unavailable status.

For each outstanding Issue, record:

- Issue number, title, and direct link.
- GitHub Issue state.
- Project Issue Status, if available.
- Relevant scope or requirement.
- Brief description of the outstanding work.
- Available implementation or delivery evidence.
- Known dependencies or blockers.
- Any documented authorized scope decision affecting it.
- Its effect on the assessment outcome.

**Do not dismiss a matching outstanding Issue because it appears stale, duplicated, superseded, incorrectly classified, outside the target scope, or implemented elsewhere.**

Instead:

1. Keep it in the inventory.
2. Report its current classification and lifecycle state.
3. Explain the suspected discrepancy and relevant evidence.
4. Identify the Product Owner decision or record reconciliation needed.
5. Treat it as outstanding until its classification, scope, or lifecycle is resolved through the authorized workflow.

A matching outstanding Issue prevents a final completion declaration. The Skill must not independently decide that the Issue does not count.

An approved deferral does not automatically make an Issue completed. Its effect on completion must be supported by an authorized scope decision and appropriately reconciled tracking records.

#### 3.2 Review closed Issues

For each matching closed Issue, perform a lightweight record-completeness check.

Check:

- Its relationship to approved scope.
- Whether implementation or delivery evidence is identifiable.
- Whether all listed Acceptance Criteria are checked.
- Whether completion evidence or an equivalent completion record is present, where required by the project workflow.
- Whether applicable quality-gate outcomes are recorded or their applicability is otherwise established.
- Whether obvious contradictions exist between the Issue, its linked delivery records, and its completion status.

Do not independently repeat the deep implementation or acceptance assessment performed during Issue finalization.

**Acceptance-criteria checklist rule:**

- Identify every unchecked Acceptance Criterion on a closed Issue.
- Report the Issue number, criterion, and direct link.
- Treat unchecked criteria as incomplete tracking records requiring reconciliation.
- Do not assume an unchecked criterion means the implementation is missing.
- Do not assume implementation evidence proves that the checkbox can be checked.
- Do not check criteria, change Issue status, or decide acceptance on behalf of the Product Owner.

An unchecked criterion on a closed Issue is a reconciliation finding. It does not, by itself, establish that the underlying requirement is unmet. The assessment should report the discrepancy and let the authorized workflow determine whether the record needs correction or the work needs further attention.

If a closed Issue has no Acceptance Criteria, report that it has none only when relevant to understanding its completion record. Do not invent criteria.

#### 3.3 Compare the inventory with the decomposition plan

If an approved Issue decomposition plan exists, compare it with the live GitHub inventory.

Identify:

- Planned Issues that cannot be found.
- GitHub Issues missing from the decomposition plan.
- Incorrect or missing milestone assignments or phase labels.
- Duplicate or overlapping work.
- Approved scope without corresponding work items.
- Work items that cannot be mapped to approved scope.

The decomposition plan does not replace the live GitHub inventory.

If an Issue appears related to the target scope but lacks the expected milestone or phase label, report it as a potential classification discrepancy. Do not silently include it in the exact-match inventory or decide that it belongs elsewhere.

### 4. Assess scope coverage and delivery

Compare the expected scope from Step 2 with the Issues and available delivery evidence from Step 3.

Check both directions:

**Approved scope to work items**

- Are the expected deliverables and requirements represented by appropriate work items or otherwise accounted for?
- Is any approved scope apparently missing?
- Are dependencies and shared deliverables accounted for?

**Work items to approved scope**

- Does each relevant Issue have a legitimate relationship to approved scope?
- Is any work duplicated, overlapping, or inadequately bounded?
- Does any work appear to exceed approved scope?
- Are there Issues whose classification or lifecycle does not reflect apparent delivery?

A single Issue may cover multiple acceptance criteria, and multiple Issues may contribute to one deliverable. Do not require a separate Issue for every criterion.

Provide a practical deliverable-level coverage summary. For each material deliverable, identify whether it appears:

- **Accounted for:** Appropriate work items and delivery records exist.
- **Outstanding:** Known required work remains.
- **Unclear:** Available records do not establish whether the deliverable is covered or complete.

Identify the relevant Issues and concise supporting evidence. Do not repeat every individual Issue's detailed acceptance assessment here.

For completed work items, identify available implementation and delivery evidence, such as:

- Relevant PRs and merge status.
- Commits or merge commits.
- Implementation present in the assessed target revision.
- Recorded test, lint, type-check, or build results.
- QA and ICR results, where applicable.

Use straightforward evidence available from the Issue, linked PRs, and repository. Do not conduct an exhaustive historical PR investigation or reconstruct a complete relationship graph.

Distinguish among:

- **Implemented:** Work exists in a local or unmerged branch.
- **Merged:** Work has been merged into the assessed target branch.
- **Verified:** Available applicable checks or assessments passed.
- **Accepted:** Completion is supported under the project's authorized workflow.

Do not conflate these states.

A merged PR does not automatically prove that every acceptance criterion is satisfied. A passing test suite does not prove that all approved scope was delivered.

**Verification reporting rule:** Report a check as passed only when there is identifiable evidence that it was actually executed and its successful result was observed. Do not infer that a check ran because another check passed, because a PR was merged, or because a completion report mentions it without supporting evidence. If execution or its result cannot be established, report it as unverified or unsupported.

When evidence is incomplete, say what is known and what remains unverified.

### 5. Review completion and quality-gate records

This Skill checks completion records; it does not repeat the deep QA, ICR, or acceptance assessment for each Issue.

For each completed Issue, use readily available records to identify:

- Whether the Issue's completion process appears to have been followed.
- Whether applicable QA and ICR outcomes are recorded.
- Whether any known blocking findings remain unresolved.
- Whether completion evidence contradicts the Issue's current state.
- Whether historical quality-gate applicability is established where relevant.

For an open or not-yet-authorized Issue, do not describe QA or ICR as failed or overdue merely because those assessments have not occurred. Determine whether the work has reached the workflow stage at which those gates are due.

Use these distinctions:

- **Required and passed:** The gate was due and its successful result is recorded.
- **Required and failed:** The gate was due and its recorded result did not pass.
- **Required but not performed:** The gate was due, but no assessment was performed.
- **Not yet applicable:** The work has not reached the workflow stage at which the gate is due.
- **Not required:** The applicable workflow establishes that the gate was not required.
- **Applicability unknown or evidence unavailable:** Available records do not establish the requirement or outcome.

QA and ICR are separate gates when both are required.

#### Historical quality-gate applicability

Do not assume that every historical work item was subject to the project's current QA and ICR requirements.

Use the applicable workflow instructions and readily available historical records. Check the Issue for an explicit historical applicability determination. If a related PR is already identified or readily accessible, its comments may also provide useful evidence.

If an explicit, authorized record states that a particular gate was not required under the workflow applicable at the time, report that gate as:

**Not required under the documented historical workflow.**

Do not label it Passed.

If no such record is found, report applicability as unknown or unverified when the applicable historical workflow cannot otherwise establish it.

**Do not treat a missing historical QA or ICR record as automatically failed or as proof that the gate was unnecessary.**

Do not spend the assessment reconstructing historical workflows or exhaustively searching every earlier PR. The purpose is to surface uncertainty for Product Owner review, not to resolve every historical documentation gap.

Do not transfer a historical exemption from one Issue or PR to another work item without supporting evidence.

If the available workflow clearly establishes that a gate was required, report missing or failed evidence accordingly.

### 6. Identify findings and remaining work

Summarize material findings, including:

- Known outstanding Issues.
- Approved deliverables without apparent work-item coverage.
- Work that appears planned but not delivered.
- Unchecked Acceptance Criteria on closed Issues.
- Missing or contradictory Issue completion records.
- Known unmet requirements or unresolved blocking findings reported by applicable assessments.
- Required QA or ICR gates that remain unresolved because they are due.
- Historical gate applicability that is unknown or undocumented.
- Missing, stale, or contradictory Issue records.
- Classification or lifecycle discrepancies.
- Incomplete dependencies.
- Scope conflicts or unapproved scope changes.
- Approved exceptions or deferrals affecting completion.

Distinguish clearly between:

- Confirmed missing functionality.
- Known outstanding work.
- Incomplete acceptance-criteria tracking.
- Missing verification evidence.
- Unknown historical quality-gate applicability.
- Documentation or tracking discrepancies.
- Matters requiring an authorized Product Owner decision.

Do not turn a tracking discrepancy into a claim that functionality is missing unless evidence supports that conclusion.

Do not create duplicate Issues merely because an existing Issue has incomplete records. Recommend reconciliation when the underlying capability appears to have been delivered.

Do not resolve suspected Issue misclassification through the assessment itself.

### 7. Determine the assessment outcome

Use exactly one overall outcome:

- **Complete:** Available evidence supports that all applicable completion requirements have been satisfied, with no known outstanding required work.
- **Not complete:** Known required work, dependencies, acceptance criteria, or quality gates remain unsatisfied.
- **Unable to determine:** Missing, inaccessible, or contradictory scope or evidence prevents a reliable conclusion, and no known unmet requirement already establishes that the target is incomplete.

Report observations separately. An observation does not automatically prevent a Complete outcome.

Apply these rules:

1. Any matching non-completed Issue in the exact target milestone and phase-label inventory prevents a final Complete outcome.
2. Do not dismiss an outstanding Issue based on inferred misclassification, duplication, supersession, apparent out-of-scope status, or implementation elsewhere.
3. A matching outstanding Issue can cease to block completion only after an authorized decision and appropriate record reconciliation.
4. Known unmet required work means Not complete, even if other evidence is unavailable.
5. Use Unable to determine when important uncertainty prevents a reliable conclusion but no known unmet requirement already establishes that the target is incomplete.
6. Missing historical QA or ICR evidence is not automatically a blocker when the gate may not have been required. Report unknown applicability as an observation or limitation unless the available workflow establishes that the gate was required and due.
7. A required quality gate that is due and has not passed prevents a Complete outcome. A gate that is not yet applicable is not a failed or overdue gate.
8. An unchecked Acceptance Criterion on a closed Issue is an incomplete tracking record, not by itself evidence that the underlying acceptance criterion is unsatisfied. It does not independently prevent a Complete outcome. It becomes a blocking finding only if available evidence establishes that the required work is actually incomplete, or if the uncertainty is material enough to prevent a reliable completion determination. Report unchecked criteria as reconciliation findings. Do not silently treat them as satisfied or modify them.
9. Identify approved exceptions explicitly and assess against the resulting authorized scope.
10. Do not treat deferred work as completed unless an authorized scope decision changes the applicable completion requirement.
11. Do not treat a passing test suite or merged PR as proof of complete scope delivery.
12. Do not use Complete when the Issue inventory is known to be incomplete or an important unresolved contradiction prevents a reliable conclusion.

For an interim assessment, the outcome describes the current state only. Explicitly state that the assessment does not declare the target complete.

For a final assessment, state whether the evidence supports declaring the target complete under the project's workflow.

The Skill assesses completion; it does not decide whether the project should proceed to the next phase or milestone. That remains an authorized project decision.

### 8. Produce the assessment report

Use this structure. Keep the report proportionate to the size and complexity of the target. Do not add exhaustive evidence tables when a concise summary and direct links are sufficient.

# Scope Completion Assessment

## Assessment Identity

- Repository:
- Target milestone and phase:
- Assessment type: Interim / Final
- Assessment date:
- Target branch and revision:
- Applicable scope sources:
- GitHub milestone:
- Phase label:
- Issue inventory completeness:
- Inventory retrieval method and filters:
- Open Issue result count:
- Closed Issue result count:
- Combined deduplicated Issue count:

## Overall Outcome

- Outcome: Complete / Not complete / Unable to determine
- Completion declaration supported: Yes / No
- Brief explanation:

## Scope and Deliverable Coverage

Summarize the approved objectives, deliverables, dependencies, and completion criteria.

Provide a concise deliverable-level coverage summary identifying what is accounted for, outstanding, or unclear. Reference relevant Issues and evidence.

Identify any approved scope that appears missing or insufficiently represented by work items.

## Work-Item Inventory and Reconciliation

Summarize:

- Total matching Issues.
- Closed Issues.
- Open or otherwise non-completed Issues.
- Lifecycle or Project-status discrepancies.
- Issues missing from the decomposition plan, if one exists.
- Potential classification discrepancies.
- Work items without a clear approved-scope relationship.

State how the inventory was retrieved, including open and closed result counts, pagination, filters, and deduplication. If exact filtered searches failed or were unavailable, explicitly identify that fact and describe the fallback retrieval method.

**List every matching non-completed Issue individually**, with its number, title, direct link, GitHub state, Project Issue Status if available, apparent scope, delivery evidence, and effect on completion.

Do not report outstanding Issues only as an aggregate count.

Identify closed Issues with unchecked Acceptance Criteria. For each, list the unchecked criterion or criteria and link to the Issue. Treat these as record-reconciliation findings, not independently verified implementation failures.

## Implementation and Verification Evidence

Summarize the available delivery evidence for completed work:

- Relevant PRs and merge status.
- Implementation present in the assessed revision.
- Automated verification results that were actually executed and observed.
- Recorded QA and ICR results where applicable.

Identify important evidence gaps or inconsistencies. Distinguish formal GitHub review records from QA/ICR results recorded in Issue comments or PR descriptions.

Do not claim that a check passed without identifiable execution and result evidence.

## Completion and Quality-Gate Records

Summarize whether completed Issues have the expected completion records and whether applicable quality gates have been addressed.

Identify:

- Required gates that passed.
- Required gates that failed or remain unperformed despite being due.
- Gates not yet applicable.
- Historical gates documented as not required.
- Historical gate applicability that remains unknown or unverified.
- Material completion-record discrepancies.

Do not repeat deep Issue-finalization assessments.

## Findings and Observations

Separate:

- **Blocking findings:** Known unmet requirements or outstanding work that prevents completion.
- **Observations:** Incomplete checklists, documentation gaps, uncertainties, or discrepancies that do not independently establish that required work remains incomplete.

Explain the basis for each material finding.

Do not classify an observation as blocking merely because it warrants corrective follow-up.

## Approved Exceptions and Deferrals

Identify applicable authorized exceptions or deferrals, their approval sources, and their effect on completion.

Do not present proposed or undocumented exceptions as approved.

## Recommended Follow-up

List corrective actions in priority order.

Identify any action requiring Product Owner approval or another authorized decision.

Distinguish actions necessary to satisfy outstanding completion requirements from optional or recommended reconciliation of non-blocking observations.

Recommendations must not imply that the Skill has authorized the action.

## Final Disposition

State whether the target can be declared complete under the project's workflow.

For an interim assessment, explicitly state that no completion declaration is being made.

Explain the conclusion and identify the conditions or decisions needed before completion can be declared.

**Clearly distinguish completion blockers from non-blocking observations and recommended follow-up.** Only actual outstanding requirements, due quality gates, material uncertainties, or authorized decisions that affect the completion outcome should be described as conditions that must be satisfied before completion can be declared.

Do not make resolution of every observation a prerequisite for completion. In particular, do not state that incomplete checklists, stale completion records, or other tracking discrepancies must be corrected before closeout unless available evidence establishes that the underlying work is incomplete or the discrepancy creates material uncertainty affecting the completion determination.

Tracking discrepancies should remain observations unless reconciliation establishes that required work is missing or incomplete. It is appropriate to recommend that these records be reconciled, but that recommendation must not be presented as a completion condition when the discrepancy is non-blocking.

Include direct links to important authoritative records and supporting evidence wherever available.

## Rules for Reliable Assessments

- Assess approved scope, not merely the current Issue list.
- Use authoritative scope records and identify the target revision.
- Retrieve the complete GitHub Issue inventory for the exact milestone and phase label.
- Include both open and closed Issues; account for pagination and deduplicate the combined results.
- Explain how inventory completeness was established.
- If exact filtered searches fail or are unavailable, use a reliable fallback and disclose the failed search, fallback method, filters, counts, and limitations.
- Report every matching non-completed Issue individually.
- Never dismiss a matching non-completed Issue based on inferred misclassification, duplication, supersession, or apparent implementation elsewhere.
- Leave scope, classification, and lifecycle decisions to the authorized Product Owner.
- Compare approved deliverables against the work-item inventory and available delivery evidence.
- Reconcile the live Issue inventory against the decomposition plan when one exists.
- Check that Acceptance Criteria on closed Issues are all checked; report unchecked criteria as record-reconciliation findings.
- Do not independently repeat deep acceptance-criteria verification performed during Issue finalization.
- Do not treat unchecked criteria on closed Issues as automatic proof of unmet requirements or as an independent blocker to completion.
- Distinguish approved scope from proposed or discovered work.
- Distinguish implementation, merged delivery, verification, and acceptance.
- Report only checks that were actually executed and whose results were observed.
- Review historical QA/ICR applicability using available workflow and explicit records; do not reconstruct every historical PR.
- Do not infer historical exemption merely from age or missing review records.
- Do not make unsupported blanket claims about quality-gate applicability.
- Distinguish gates that are due from gates that are not yet applicable.
- Never treat a closed Issue as automatic proof of completion.
- Never treat an unmerged implementation as delivered.
- Never treat a passing test suite as proof that all requirements were delivered.
- Never silently convert an unplanned discovery into approved scope.
- Never treat deferred work as completed without an authorized scope decision.
- Report incomplete inventories, inaccessible sources, contradictions, and material uncertainty.
- Separate blocking findings from non-blocking observations.
- Do not make recommended reconciliation of non-blocking observations a prerequisite for completion.
- Preserve the distinction between assessment and authorization.

## Completion

Execution of this Skill ends with the assessment report.

Any corrective work, record updates, scope changes, exception approvals, or implementation authorization must be handled through the project's established workflow and the appropriate authorized role.
