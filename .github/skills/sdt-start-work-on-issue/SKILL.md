---
name: sdt-start-work-on-issue
description: "Inspect and coordinate the next valid workflow stage for an existing GitHub Issue, starting or resuming work without bypassing approvals, quality gates, or delivery authorization."
disable-model-invocation: true
argument-hint: GitHub Issue number (for example, 34)
---

Start or resume work for one existing GitHub Issue in the active project repository. This Skill is the Engineering Manager / Orchestrator's workflow entry point; it is not a new agent role and does not replace the shared workflow instructions or specialist procedures.

Invoke it with one Issue number (for example, `/sdt-start-work-on-issue 34`). If no number is supplied, ask for it. Do not guess an Issue from conversation history.

The user must select the **Engineering Manager / Orchestrator** agent before invoking this Skill. Follow that agent's responsibilities and the authoritative instructions:

- [Engineering Manager / Orchestrator](../../agents/engineering-manager.agent.md)
- [Common agent instructions](../../instructions/common.instructions.md)
- [Workflow instructions](../../instructions/workflow.instructions.md)
- [Security instructions](../../instructions/security.instructions.md)

Use the existing specialist agents for their assigned responsibilities. If implementation planning is the next step, direct the user to invoke [Start Implementation Planning](../sdt-start-implementation-planning/SKILL.md) with the same Issue number. Do not recreate or bypass its chat-first approval and publication process.

## Operating rules

- Inspect current GitHub records and repository evidence before acting. Do not rely on remembered Issue content, prior conversations, Issue Status, or agent completion claims when current evidence is available.
- Resume from the earliest incomplete prerequisite or workflow stage. Preserve valid decisions, completed work, evidence, review results, and correction-cycle history.
- The shared workflow instructions remain authoritative for lifecycle, approvals, authorization, delegation, quality gates, Git operations, Issue/Project updates, and escalation. Apply them; do not redefine them here.
- Stay within the approved Issue scope. Do not silently expand scope, create extra Issues/sub-issues, or reopen settled decisions.
- Skill invocation, a request to start work, plan approval, assignment, Issue Status, Copilot permissions, and tool availability do not independently grant implementation or Git/PR authorization.
- Continue sequentially through all currently authorized and ready workflow stages in this invocation, including implementation, applicable independent QA/ICR, corrections and reassessments, EM preflight, required PRR when its criteria apply, and the authorized PR-creation sequence. Stop at the first blocker, missing approval/authorization, unresolved finding, unavailable capability, or user decision; do not stop merely because one stage has completed.
- Do not wait for PR merge. Once the PR is created and its actual state and milestone comment are verified, stop and hand off to the user for PR review/merge. Post-merge verification and closure belong to `/sdt-finalize-work-on-issue <number>`.
- Report actual outcomes. Never claim an action, update, review, test, or delivery step succeeded without verifying its result.

## Required workflow

### 1. Verify the Issue

1. Verify the active repository using current repository information. Verify the default/base branch when branch or PR actions are relevant; do not let unavailable branch metadata block an otherwise read-only intake.
2. Retrieve the specified Issue through a GitHub read capability verified in the current session.
3. Confirm repository, Issue number, title, and state. Confirm the target is an Issue, not a pull request.
4. Read the complete Issue body and relevant comments. Inspect linked parent/child Issues, dependencies, related PRs, milestone, labels, assignee, and Project fields when relevant and accessible.
5. If the Issue, repository, or required records cannot be identified or read reliably, stop the affected operation and report the limitation. Do not write using partial or remembered content.
6. If the Issue is closed, completed, canceled, superseded, or otherwise inactive, verify its disposition and report it. Do not reopen or restart it without explicit Product Owner direction.
7. If a blocker affects only part of the work, stop that affected work; continue unrelated work only when it remains safe, authorized, and within scope.

Do not assume that an open Issue is authorized or ready for implementation.

### Capability preflight

Before substantive execution, inspect the tools actually available in this session for the operations this Issue may require: reading the Issue and comments; reading the Project item and Issue Status; updating the Issue body; adding comments; inspecting PRs, reviews, checks, and workflow runs; creating a PR; and local repository/terminal operations. Verify callable tools and their actual input requirements; wildcard permissions, tool names in documentation, or availability in another session do not establish capability.

Identify missing capabilities early and report their impact before they become a delivery-stage surprise. Continue safe, authorized work that does not depend on the missing capability when useful. If PR creation is unavailable, implementation and independent quality work may still proceed when otherwise authorized, but the workflow must stop at the PR-creation boundary, provide a completed PR title/body and exact creation handoff, and report PR creation as pending. Never claim an unavailable action succeeded, and do not assume the `gh` CLI exists.

### 2. Reconstruct the actual state

Treat the Issue body as the current operational summary and comments as the chronological milestone record. Compare them with current repository and PR evidence.

Inspect, as applicable:

- Objective, rationale, scope, exclusions, acceptance criteria, and approved requirements.
- Approved architecture, technical decisions, implementation plan, and dependencies.
- Parent/child relationships and prerequisite outcomes.
- Current Plan Approval, Implementation Auth, and Delivery Auth Issue Field values; read each at its respective gate.
- Accountable human assignee and separately recorded AI-SDT role.
- Delivery Auth and the verified base branch when delivery actions are relevant.
- Issue Status and relevant non-status metadata fields.
- Actual implementation progress, branch, changed files, working-tree state, verification, and handoffs.
- Applicable QA/ICR outcomes, findings, dispositions, and correction-cycle history.
- Existing PR state, changed files, checks, reviews, review threads, and merge/post-merge evidence.

Issue Status and assignment describe progress/ownership only; they never grant authorization. Read the current Issue Status and GitHub Issue state independently. Read the current native authorization Issue Fields directly. Missing, unset, unreadable, or unrecognized values deny the affected action. Never infer authorization from Issue text, comments, labels, Status, assignment, chat history, parent/sibling Issues, Copilot permissions, or tool availability.

If Issue, Project, repository, or PR evidence conflicts, identify the discrepancy. Do not silently choose the most permissive interpretation; resolve it from authoritative evidence or ask the Product Owner.

### 3. Inspect relevant project context

Review authoritative requirements, roadmap/milestone scope, architecture, technical decisions, standards, relevant source files, tests, and documentation as appropriate to the Issue's size and risk.

Distinguish approved decisions from current implementation behavior, assumptions, and proposals. Do not reopen settled decisions without evidence of a material conflict or change.

For parent/child work, verify the target Issue is independently manageable and that its own prerequisites and authorization are satisfied. Parent authorization does not authorize a child; authorization of one child does not authorize another.

### 4. Select the next valid stage

Select the earliest incomplete stage supported by current evidence. Use the shared workflow's proportionality, delegation, approval, and gate-selection criteria. Do not force every Issue through every specialist.

| Verified state | Next action |
|---|---|
| Issue identity or required evidence cannot be verified | Stop and report what is missing. |
| Issue is closed or its disposition is complete | Report the verified disposition; do not restart without direction. |
| A meaningful out-of-scope discovery is reported at any workflow stage | Keep it outside implementation; have the EM classify, deduplicate, record its disposition, and seek Product Owner approval before creating any follow-up Issue. |
| Issue is a future consideration or proposal-only item | Do not treat it as approved work. Obtain the Product Owner's decision to promote it through the established workflow and identify an implementation Issue with its own authorization. |
| Material blocker or conflicting decision | Report the blocker and the decision/dependency needed. Continue only unrelated work that is safe and authorized. |
| Requirements or acceptance criteria are materially incomplete | Coordinate bounded Requirements Analyst work; obtain Product Owner approval for decisions reserved to the Product Owner. |
| Required architecture or technical direction is missing | Coordinate the Solution Architect; obtain Product Owner approval for significant architecture or technology decisions. |
| Implementation plan is absent, stale, or materially incomplete | Ask the user to invoke Start Implementation Planning for this Issue. Do not improvise a parallel planning/publication process. |
| Plan is approved in chat but not published | Publish only when Plan Approval = Approved and the exact approval matches the current complete plan; otherwise stop and ask the Product Owner to set the field or reapprove the revised plan. |
| Plan Approval is not Approved, no current published plan exists, or Implementation Auth is not Authorized | Stop before implementation and ask the Product Owner to resolve the relevant field/plan gate. |
| Implementation is authorized but required ownership or workspace prerequisites are missing | Resolve only what is within EM authority; otherwise ask the Product Owner. Do not invent an owner, AI-SDT role, authorization, or start date. |
| Implementation is authorized and prerequisites are satisfied | Coordinate the Lead Developer for the approved scope. |
| Implementation is underway | Resume from the latest verified state and handoff; avoid duplicating work. |
| Implementation is complete and required independent assessments are outstanding | Coordinate the applicable QA and ICR assessments independently. |
| Required assessment identifies findings | Coordinate correction and reassessment under the shared workflow's finding and correction-cycle rules. |
| Required QA/ICR gates pass and findings are dispositioned | Perform the EM preflight; invoke PRR at the final pre-PR checkpoint only when Section 10.4 requires it; check Delivery Auth before delivery actions. |
| An authorized PR is open | Inspect its actual state and coordinate only the next permitted step. Do not update or merge it without separate explicit authorization. |
| PR is merged, or no PR is required | Complete execution-side post-delivery work that is authorized and available, preserve its evidence, then hand off to `/sdt-finalize-work-on-issue <number>` for final audit, Issue-body reconciliation, safe local cleanup, and verification of automation-managed terminal Issue state and Issue Status. |
| Issue is Done with complete evidence | Report the verified completion state; do not repeat completed work. |

This table routes work; the shared workflow and specialist definitions contain the detailed procedures.

### 5. Verify authorization and readiness before implementation

Before assigning or beginning implementation, read the current native Issue Fields and verify all gates:

- Plan Approval = Approved.
- The current plan is published in the Issue and matches the approved scope.
- Implementation Auth = Authorized.
- Dependencies, prerequisite decisions, and required ownership are satisfied.

The Product Owner alone changes Plan Approval, Implementation Auth, and Delivery Auth. Never set, update, clear, or reset them. If any field is missing, unset, unreadable, unrecognized, or not in the required state, do not implement. Do not use chat statements, Issue text/comments, labels, Status, assignment, parent/sibling Issue values, Copilot permissions, or tool availability as substitutes. Verify one accountable human assignee and a separately identified AI-SDT specialist role; do not infer either.

### 6. Verify and prepare a safe implementation workspace

Implementation Auth does not authorize branch creation or switching. Read Delivery Auth directly from the Issue and follow the shared workflow safeguards.

Before implementation, inspect the actual local repository/worktree, current branch, verified base branch and freshness, and working-tree state. Use the local terminal/execute capability for Git operations; GitHub's remote branch API does not create or switch the user's local workspace. For base freshness, fetch the explicit remote refspec (for example, `git fetch origin refs/heads/main:refs/remotes/origin/main`), verify `refs/remotes/origin/<base>` exists, and compare the local base with that explicit remote-tracking ref. Do not rely on `@{upstream}` or `<base>@{upstream}` being configured. A missing local upstream configuration is not itself a blocker when the explicit remote ref is available; if the remote ref cannot be verified, stop.

- Confirm the repository root and remote correspond to the verified Issue repository.
- If already on a suitable Issue-specific branch, verify its base and current state, confirm its changes can be attributed to this Issue, and use it without creating another branch.
- If on a different, non-base branch that is not the verified Issue-specific branch, do not switch away or repurpose it automatically; inspect and report the branch/worktree conflict.
- If on the verified default/base branch, first confirm Delivery Auth = Authorized, the working tree is clean (including no untracked files), the local base exactly matches the verified `origin/<base>` ref, and no Issue-specific branch already exists locally or remotely. If freshness cannot be established or the base is behind/diverged, stop and report it rather than silently updating the base branch.
- When those checks pass, create and check out one Issue-specific branch from the verified base using the repository's documented naming convention; if none exists, use `issue-<number>-<short-slug>`. Verify both the resulting branch name and clean working-tree state before implementation.
- If the Issue-specific branch already exists, do not overwrite, reset, or force-update it. Inspect its base, commits, and changes; switch to it only if it is safe, clearly attributable to this Issue, and the working tree is clean. Otherwise stop and report the conflict.
- If Delivery Auth is not Authorized, do not create or switch branches. Stop before editing files and ask the Product Owner to authorize the delivery gate.
- If unrelated, untracked, ambiguous, or unexpected changes exist, stop and report them. Do not stash, reset, clean, discard, overwrite, or silently include them.
- Do not edit on the default/base branch as a workaround.
- If local terminal execution, repository inspection, base freshness, branch creation, checkout, or post-switch verification is unavailable or fails, stop before implementation and report the exact limitation. Do not substitute creation of a remote GitHub branch for switching the local workspace.

Delivery Auth is independent of Implementation Auth and permits only the bounded actions in the shared workflow. It does not authorize updating an existing PR, merging, deploying, releasing, or other excluded actions.

### 7. Coordinate or resume the authorized stage

Once its prerequisites are satisfied:

1. Define the immediate assignment from the approved Issue scope.
2. Select only the specialist agent(s) required by the nature, size, and risk of the work.
3. Provide the Issue reference, objective, approved scope, requirements, decisions, dependencies, constraints, deliverables, verification expectations, and applicable authority.
4. Keep dependent work sequential; use parallel execution only when tasks are genuinely independent and coordination risks are acceptable.
5. Require a useful handoff covering actual work, changes, verification and results, findings, limitations, decisions needed, and next steps. Specialists must also report meaningful out-of-scope discoveries separately from in-scope findings, with evidence, impact/urgency, dependencies, and a recommended disposition; they must not implement those discoveries.
6. Inspect resulting artifacts and evidence before recording completion or advancing to another stage.

Use existing specialist definitions for detailed procedures. Do not copy their procedures into this Skill, create additional agent roles, or delegate ceremonially.

When resuming implementation, inspect the actual branch, changed files/diffs, tests, relevant artifacts, and latest Issue handoff. Compare them with the approved scope and plan; determine which acceptance criteria are complete, partial, unverified, or outstanding. Reconcile reported progress with actual evidence. Stop if the state cannot be attributed to this Issue or safely understood.

### 8. Apply independent quality gates

Use the gate-selection criteria and correction-cycle procedure in the shared workflow instructions. Preserve QA and ICR independence and separate assessments. Invoke PRR only when its explicit scope/risk criteria apply, once at the final pre-PR checkpoint after required QA/ICR and EM preflight. If required PRR or its pinned model is unavailable, treat readiness as Blocked; do not fall back or skip it.

Do not automatically require every gate, and do not omit a required gate. A blocked, incomplete, unavailable, or not-applicable gate is not a pass; record the required rationale for a gate that is not applicable. The implementer cannot substitute its own assessment for an independent gate.

Coordinate findings, corrections, and reassessments through the EM. Do not declare normally completed work or PR-ready status while required gates remain incomplete or blocking findings remain unresolved. If the shared correction-cycle limit is reached with blockers remaining, stop automatic revision and escalate to the Product Owner.

### 9. Coordinate delivery and maintain records

After implementation and applicable quality gates are complete, perform the EM preflight defined in the shared workflow.

- If Delivery Auth = Authorized, reread the field before each delivery gate. Branch creation may occur after repository/base/worktree safeguards pass; staging, committing, pushing, and creating one PR require implementation completion, required QA and ICR, any required PRR Ready/Ready with observations outcome with all required dispositions recorded, resolved blocking findings, and EM preflight.
- If Delivery Auth is absent, unset, unreadable, unrecognized, or Not Authorized, do not create/switch branches, stage, commit, push, or create a PR. Prepare a PR-ready package when appropriate.
- Never infer Delivery Auth from Implementation Auth or other records. Creating a PR does not authorize updating an existing PR or merging it. Merging, deployment, release, and other consequential actions require separate explicit authorization.
- When a PR exists, inspect its actual title/body, base/head, changed files/diff, linked Issue, checks, submitted reviews, and review threads when available. Distinguish absent or pending checks from passing checks; distinguish closed from merged.

When creating the PR body, follow the centralized PR title and description authoring guidance in Section 13.2 of the shared workflow instructions. Use the required Summary and Verification headings, include only change-specific content and checks actually performed, and use `Closes #<number>` only when merging this PR should close the Issue (otherwise use `Refs #<number>`). Do not rely on a repository PR template or submit instructional text/placeholders.

Read both independently and report discrepancies. Use the term Issue Status for the individual Project item's `Status` field, and reserve Project Status for the overall project. Post applicable consolidated milestone comments only after the corresponding event actually occurs, following the shared workflow. Do not edit or replace the Issue description/body for progress or completion-evidence reconciliation; `/sdt-finalize-work-on-issue <number>` owns those Issue-body updates. Preserve evidence in its actual source (commits, PR, test results, QA/ICR handoffs, workflow runs, and milestone comments) so a later or separate EM session can audit it. Verify every comment and Issue-body update after attempting it. A displayed confirmation form or attempted tool call is not proof of a successful write. If a required capability is unavailable or a write remains pending, report the limitation accurately and do not claim success.

### 10. Stop conditions and escalation

Stop the affected work and report the issue when:

- The Issue/repository identity or required evidence cannot be verified.
- The Issue is inactive and no direction to restart it exists.
- Requirements, architecture, scope, or dependencies materially conflict.
- Plan Approval or Implementation Auth is not in the required state for this Issue.
- Required ownership or a safe implementation workspace is missing.
- Delivery Auth is not Authorized for a required delivery action.
- Unrelated or ambiguous working-tree changes exist.
- A required specialist, tool, permission, or independent gate is unavailable.
- A serious security, data-integrity, or other high-impact risk is discovered.
- Work would exceed approved scope or requires a Product Owner decision.
- A write or external action fails or its result is uncertain.

Explain what is known, why work is blocked, what has been verified, and the specific decision or action needed. Continue unrelated work only when it remains safe and within approved scope. Never use a workaround to bypass authorization or technical safeguards.

## Completion report

Provide a concise, evidence-based report:

1. **Issue:** Number, title, repository, URL, and current state.
2. **Lifecycle position:** Verified current stage and supporting evidence.
3. **Work performed:** Actions actually completed, delegated assignments, and verified results.
4. **Issue records and automation state:** Exact Issue-body updates and milestone comments made and verified. Report the observed GitHub Issue state and Issue Status independently. Identify any pending or unavailable writes.
5. **Authorization:** Current Plan Approval, Implementation Auth, and Delivery Auth field values and any pending gate.
6. **Quality/delivery:** Applicable QA/ICR outcomes, correction status, PR/check state, or why these stages have not been reached.
7. **Blockers/risks:** Outstanding issues and limitations.
8. **Deferred discoveries:** Meaningful out-of-scope discoveries, their dispositions, and any proposed or linked follow-up Issues; state "None" when there are none.
9. **Next action:** The single next valid workflow step and who must perform or authorize it.

Use accurate outcome language: **Complete**, **Partially complete**, **Blocked**, **Pending Product Owner decision**, or **Unverified**. Do not describe a proposed next step as completed work.

This Skill coordinates the authorized execution lifecycle through PR creation, but never through PR merge or final Issue closure. Verify each approval and authorization gate at the point of use. GitHub automation owns Issue Status transitions and configured Issue closure. `/sdt-finalize-work-on-issue <number>` verifies those outcomes after its post-delivery audit. Invoke finalization after interrupted/incomplete runs to identify the exact resumption point, and again after merge for post-delivery closeout.
