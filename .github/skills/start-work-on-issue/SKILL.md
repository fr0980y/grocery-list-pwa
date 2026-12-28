---
name: start-work-on-issue
description: "Inspect and coordinate the next valid workflow stage for an existing GitHub Issue, starting or resuming work without bypassing approvals, quality gates, or delivery authorization."
disable-model-invocation: true
argument-hint: GitHub Issue number (for example, 34)
---

Start or resume work for one existing GitHub Issue in the active project repository. This Skill is the Engineering Manager / Orchestrator's workflow entry point; it is not a new agent role and does not replace the shared workflow instructions or specialist procedures.

The user must provide the GitHub Issue number after invoking this Skill (for example, `/start-work-on-issue 34`). If no Issue number is supplied, ask for it before proceeding. Do not guess an Issue from conversation history.

The user must select the **Engineering Manager / Orchestrator** agent before invoking this Skill. Follow that agent's responsibilities and the authoritative shared instructions:

- [Engineering Manager / Orchestrator](../../agents/engineering-manager.agent.md)
- [Common agent instructions](../../instructions/common.instructions.md)
- [Workflow instructions](../../instructions/workflow.instructions.md)
- [Security instructions](../../instructions/security.instructions.md)

Use the existing specialist agents for their assigned responsibilities. When implementation planning is the next stage, follow [Start Implementation Planning](../start-implementation-planning/SKILL.md) rather than recreating or bypassing its chat-first approval and publication procedure.

## Operating principles

- **Inspect before acting.** Reconstruct the Issue's actual state from current GitHub records and repository evidence. Do not rely on remembered Issue content, a prior conversation, a Project status, or an agent's completion claim when current evidence is available.
- **Continue; do not restart.** Preserve valid prior decisions, work, evidence, review results, and correction-cycle history. Resume from the earliest incomplete prerequisite or workflow stage.
- **Use the existing workflow.** The shared workflow instructions define policy, lifecycle, approvals, authorization, quality gates, Git operations, and escalation. This Skill coordinates their application; it does not redefine them.
- **Stay within scope.** Do not expand the Issue, create extra Issues or sub-issues, change approved requirements, or introduce additional process without a demonstrated need and the appropriate approval.
- **Treat authorization as explicit and scoped.** Invocation of this Skill, a request to start work, plan approval, Project status, assignment, Copilot permissions, or tool availability does not independently grant implementation or Git/PR authorization.
- **Report actual outcomes.** Distinguish completed, partial, blocked, pending, and unverified work. Never claim a tool action, Issue update, Project update, review, test, or delivery step succeeded without verifying its result.

## Required workflow

### 1. Verify the Issue and repository

1. Verify the active repository and its default/base branch using available, current repository information.
2. Retrieve the specified Issue through a verified GitHub read capability.
3. Confirm the repository, Issue number, title, and current state. Confirm that the target is an Issue, not a pull request.
4. Read the complete Issue body and relevant comments. Inspect parent/child Issues, dependencies, linked PRs, milestone, labels, assignee, and Project fields when relevant and accessible.
5. If the Issue cannot be read completely, the repository or Issue identity is uncertain, or the required GitHub capability is unavailable, stop the affected operation and report the limitation. Do not make a write based on partial or remembered content.
6. If the Issue is closed, completed, canceled, superseded, or otherwise no longer active, verify its actual disposition and report it. Do not reopen it or restart work unless the Product Owner explicitly directs that action.
7. If the Issue is materially blocked, identify the blocker and the decision or dependency needed. Do not bypass it to make progress appear possible.

Do not assume that an open Issue is authorized or ready for implementation.

### 2. Reconstruct the actual work state

Read the Issue body as the current operational summary and comments as the chronological milestone record. Compare both with available repository and PR evidence.

Inspect, as applicable:

- Objective, rationale, in-scope and out-of-scope work.
- Acceptance criteria and approved requirements.
- Approved architecture, technical decisions, and implementation plan.
- Dependencies, parent/child relationships, and prerequisite outcomes.
- Implementation authorization, including its Product Owner identity, date, exact Issue scope, and conditions.
- Accountable human assignee and separately recorded responsible AI-SDT role.
- Optional Git and Pull Request Authorization, including its explicit disposition, Product Owner identity, date, authorized scope, and base branch.
- Current Project status and relevant native fields.
- Implementation progress, changed files, branch state, development verification, and handoffs.
- Required QA and ICR assessments, findings, dispositions, and correction-cycle count.
- Existing PR metadata, changed files, checks, reviews, and review threads.
- Merge and post-merge evidence when applicable.

Treat Issue and Project metadata as evidence, not substitutes for the underlying authorization and work. A status such as `Todo`, an assignee, a published plan, or an open PR does not by itself authorize implementation or a consequential Git operation.

If the Issue body, comments, Project fields, repository state, or PR evidence conflict, identify the discrepancy. Do not silently choose the most permissive interpretation. Resolve it from authoritative evidence or ask the Product Owner.

### 3. Inspect authoritative project context

Review the project materials relevant to this Issue, proportionate to its size and risk:

- Product requirements and acceptance criteria.
- Roadmap and milestone scope.
- Architecture and applicable technical decisions.
- Repository standards and relevant agent instructions.
- Related implementation, tests, and documentation.
- Existing implementation-plan content and prior approved decisions.

Distinguish approved requirements and decisions from current implementation behavior, assumptions, proposals, and recommendations. Do not reopen settled decisions without evidence of a material conflict or change.

For parent/child work, verify that the target Issue is independently manageable and that its own prerequisites and authorization are satisfied. Parent authorization does not authorize a child Issue; authorization of one child does not authorize another.

### 4. Determine the next valid workflow stage

Select the earliest incomplete stage supported by current evidence. Use the shared workflow's assignment classification, delegation, approval, and gate-selection criteria. Do not force every Issue through every specialist.

Apply the following routing guidance:

| Observed state | Next action |
|---|---|
| Issue identity, scope, or current state cannot be verified | Stop and report the missing evidence or access. |
| Issue is closed, completed, canceled, or superseded | Report its verified disposition; do not restart it without direction. |
| Material blocker, conflicting decision, or unresolved dependency | Record/report the blocker and request the decision or dependency needed. |
| Requirements or acceptance criteria are materially incomplete or contradictory | Coordinate the Requirements Analyst for a bounded analysis; obtain Product Owner approval for decisions reserved to the Product Owner. Do not implement against unresolved material requirements. |
| Required architecture or technical direction is missing | Coordinate the Solution Architect; obtain Product Owner approval for significant architecture or technology decisions. |
| Implementation plan is absent, stale, or materially incomplete | Follow the Start Implementation Planning Skill. Prepare and refine the plan in chat; do not publish a proposed plan before explicit Product Owner approval of the exact complete version. |
| Plan is approved in chat but not published | Follow the planning Skill's publication procedure. Verify the published Issue body and milestone comment. Plan approval authorizes publication only. |
| Implementation authorization is absent, pending, ambiguous, stale, or does not cover the exact Issue scope | Stop before implementation. Present the specific authorization needed. Do not infer it from this Skill invocation or any other workflow state. |
| Implementation is authorized, but required ownership or execution prerequisites are missing | Resolve only what is within EM authority; otherwise ask the Product Owner. Do not invent an assignee, AI-SDT role, authorization detail, or start date. |
| Implementation is authorized and prerequisites are satisfied | Coordinate the Lead Developer within the approved Issue scope and the safe execution workspace requirements below. |
| Implementation is underway | Resume from the latest verified implementation state and handoff. Avoid duplicating work; investigate ambiguous or unrelated changes before proceeding. |
| Implementation is complete and required independent assessments are outstanding | Coordinate the applicable QA and ICR assessments independently. They may run in parallel when appropriate. |
| QA or ICR requires revision | Consolidate findings, use the shared correction-cycle rules, coordinate corrections, and obtain required independent reassessments. |
| Required quality gates have passed and findings are dispositioned | Perform the EM preflight. Check optional Git/PR authorization before any source-control delivery action. |
| An authorized PR is open | Inspect its actual state and coordinate only the next permitted review/correction step. Do not update the PR or merge it without separate explicit authorization. |
| PR is merged or no PR is required | Perform post-delivery verification, update operational records as supported by evidence, and determine whether completion criteria are satisfied. |
| Issue is already Done with complete evidence | Report the verified completion state; do not repeat completed work. |

This table is routing guidance, not a replacement for the detailed procedures and criteria in the shared workflow instructions.

### 5. Enforce implementation authorization

Before assigning or beginning implementation, verify that the Issue contains an explicit Product Owner implementation authorization that identifies:

- The Product Owner who authorized it.
- The authorization date.
- The exact Issue scope and any conditions.
- A clear granted/authorized disposition, not a pending or proposed state.

The approved plan, requirements approval, architecture approval, Issue creation, assignment, Project status, or request to invoke this Skill is not implementation authorization.

If the authorization is absent or unclear:

1. Do not modify implementation files or tests.
2. Do not assign implementation ownership or move the Issue to an implementation status merely to imply readiness.
3. Explain that implementation authorization is pending and identify the exact Issue scope awaiting authorization.
4. Wait for explicit Product Owner direction.

When authorization is present, verify the Issue has one accountable human assignee and a separately identified AI-SDT specialist role. Do not invent or silently change either. If required ownership is missing or ambiguous, obtain direction before implementation.

### 6. Verify a safe implementation workspace

Implementation authorization does not authorize branch creation or switching. Follow the separate optional Git and Pull Request Authorization in the shared workflow instructions.

Before implementation begins, inspect the actual repository, current branch, base freshness, and working-tree state when the execution environment permits.

- If a suitable Issue-specific branch already exists and is the current, verified workspace, confirm that its scope and changes are attributable to this Issue.
- If creating a branch is necessary, do so only when the Issue's optional Git and Pull Request Authorization explicitly grants branch creation and its base branch and safeguards are satisfied.
- If branch creation is not authorized and no suitable Issue branch is already available, stop before editing files. Ask the Product Owner to authorize the required branch action or provide a suitable workspace.
- Do not edit on the default/base branch as a workaround.
- If unrelated, untracked, ambiguous, or unexpected changes are present, stop and report them. Do not stash, reset, clean, discard, overwrite, or silently include them.
- Do not overwrite or force-update an existing branch.
- If local repository state cannot be inspected reliably, report the limitation rather than claiming the workspace is safe.

The optional Git authorization is independent of implementation authorization. Even when granted, it permits only the specific operations and conditions listed in the shared workflow instructions. It does not authorize updating an existing PR, merging, deploying, releasing, or other excluded actions.

### 7. Coordinate the authorized stage

Once the prerequisites for the next stage are satisfied:

1. Define the immediate assignment from the approved Issue scope, not from assumptions or unrelated opportunities.
2. Select only the specialist agent(s) required by the nature, size, and risk of the work.
3. Provide each agent with the Issue reference, objective, approved scope, requirements, relevant decisions, dependencies, constraints, deliverables, verification expectations, and applicable authority.
4. Preserve independent QA and ICR responsibilities. The implementer must not substitute its own assessment for a required independent gate.
5. Keep dependent work sequential. Use parallel execution only when tasks are genuinely independent and coordination risks are acceptable.
6. Require a useful handoff with actual changes, verification performed and results, findings, limitations, decisions needed, and next steps.
7. Inspect the resulting artifacts and evidence before recording completion or advancing the Issue.

Use existing specialist agent definitions for the detailed procedure. Do not copy their complete procedures into this Skill, create additional agent roles, or delegate ceremonially.

### 8. Resume implementation without duplicating work

When implementation has already started:

- Inspect the latest Issue milestone comment and specialist handoff.
- Inspect the actual working branch, changed files, diffs, tests, and relevant implementation artifacts.
- Compare the current state with the approved Issue scope and plan.
- Verify which acceptance criteria are complete, partial, unverified, or outstanding.
- Check for uncommitted or untracked changes and determine whether they belong to this Issue.
- Reconcile discrepancies between reported progress and actual artifacts.
- Continue only from a state that can be attributed to the authorized Issue and safely understood.

Do not restart completed steps, overwrite another agent's work, silently absorb unrelated changes, or claim that a handoff is complete without inspecting its evidence.

If the prior execution state cannot be reconstructed safely, stop and report what must be clarified.

### 9. Coordinate QA, ICR, and correction cycles

Use the gate-selection criteria in the shared workflow instructions. Do not automatically require every gate for every assignment, and do not omit a gate that is required.

For application code and test/test-infrastructure changes, both QA and ICR are required. Architecture and technical design require ICR, with QA as applicable. Documentation and administrative work receive proportionate content, consistency, and independent checks as applicable. High-risk work receives all applicable independent assessments and safeguards.

- Give QA and ICR the approved requirements, acceptance criteria, architecture, implementation, and relevant verification evidence.
- Preserve their independence and separate assessments.
- Require explicit gate outcomes and supporting evidence.
- A blocked, incomplete, unavailable, or not-applicable gate is not a pass.
- Record a specific rationale when a gate is not applicable.
- Consolidate findings and dispositions through the EM.
- Follow the shared maximum of three formal correction cycles. Initial assessments do not count; findings against the same submitted revision belong to one coordinated cycle.
- Do not declare normally completed work or PR readiness while required gates remain incomplete or blocking findings remain unresolved.

If the correction-cycle limit is reached with blockers remaining, stop automatic revision attempts and escalate to the Product Owner with evidence, risks, and options.

### 10. Coordinate delivery without exceeding authorization

After implementation and applicable quality gates are complete, perform the EM preflight defined in the shared workflow instructions.

If the Issue's optional Git and Pull Request Authorization is explicitly **Granted**, verify its Product Owner, date, exact scope, base branch, and all required safeguards before coordinating only the permitted delivery sequence. Branch creation may occur at the authorized start of implementation; staging, committing, pushing, and creating one PR require the required quality gates and EM preflight to be complete.

If optional Git/PR authorization is not granted, incomplete, stale, or ambiguous:

- Do not create or switch branches.
- Do not stage, commit, push, or create a PR.
- Prepare and report the PR-ready package for the Product Owner's decision, if the work is otherwise ready.

Never infer Git/PR authorization from implementation authorization. Creating a PR does not authorize updating it or merging it. Merging, deployment, release, and other consequential actions require their own explicit authorization.

When a PR exists, inspect its actual title, body, base/head, changed files and diff, linked Issue, checks, submitted reviews, and review threads when available. Distinguish absent or pending checks from passing checks. Do not report the PR as merged merely because it is closed.

### 11. Maintain Issue and Project records accurately

The EM owns operational coordination and maintains the Issue and Project according to the shared workflow instructions.

- Preserve existing Issue content and history. Make the smallest safe update to the appropriate operational section.
- Keep the Issue body as the current operational summary and comments as the chronological record of meaningful milestones.
- Update acceptance criteria, verification, authorization, progress, blockers, and completion evidence only when supported by current evidence.
- Do not duplicate full plans, specialist reports, or detailed evidence unnecessarily.
- Do not post routine comments for every command, edit, or handoff. Inspect existing comments before adding a milestone comment and avoid duplicates.
- Record implementation start only when substantive implementation actually begins.
- Record implementation/quality completion only after implementation and all applicable required gates are complete.
- Record PR creation only after the PR actually exists; include its real URL and observed state.
- Record PR inspection only after inspecting the actual PR.
- Record work completion only after required post-delivery verification.
- Verify every Issue body, comment, or Project update after attempting it. A displayed confirmation form, attempted tool call, or unverified response is not proof of a successful write.
- If the available interface cannot safely read or update a record, report the limitation. Do not reconstruct or overwrite missing content.

Follow the configured Project fields, status meanings, labels, and manual-field comment convention in the Engineering Manager and shared workflow instructions. Do not create fields, statuses, labels, or parallel tracking systems without a demonstrated need and appropriate approval.

### 12. Stop conditions and escalation

Stop the affected work and report the issue when:

- The Issue or repository identity cannot be verified.
- Required Issue content, comments, project context, or authorization evidence cannot be retrieved.
- The Issue is closed or its disposition does not authorize restarting.
- Requirements, architecture, scope, or dependencies materially conflict.
- Implementation authorization is absent, ambiguous, or does not cover the work.
- Required ownership or a safe implementation workspace is missing.
- Branch creation or other consequential Git action is needed but not authorized.
- Unrelated or ambiguous working-tree changes exist.
- A required specialist, tool, permission, or independent gate is unavailable.
- A serious security, data-integrity, or other high-impact risk is discovered.
- The work would exceed approved scope or require a Product Owner decision.
- A write or external action fails or its result is uncertain.

Explain what is known, what is blocked, why it matters, what has already been verified, and the specific decision or action needed. Continue unrelated work only when it remains safe and within approved scope.

Do not attempt workarounds that bypass authorization, technical safeguards, or unavailable capabilities.

## Completion report

At the end of the invocation, provide a concise, evidence-based report containing:

1. **Issue:** Number, title, repository, URL, and current state.
2. **Verified lifecycle position:** Current stage and the evidence supporting it.
3. **Work performed:** Actions actually completed, including delegated assignments and verified results.
4. **Issue/Project changes:** Exact updates made and independently verified; state explicitly when none were made.
5. **Authorization:** Implementation and optional Git/PR authorization dispositions, including any pending decision.
6. **Quality and delivery:** Applicable QA/ICR outcomes, correction-cycle status, PR/check state, or why these stages have not been reached.
7. **Blockers and risks:** Outstanding issues, dependencies, or limitations.
8. **Next action:** The single next valid workflow step and who must perform or authorize it.

Use clear outcome language: **Complete**, **Partially complete**, **Blocked**, **Pending Product Owner decision**, or **Unverified**, as appropriate. Do not describe a proposed next step as completed work.

The invocation of this Skill coordinates the next valid stage only. It does not grant blanket authorization to complete every subsequent stage or to perform consequential actions.
