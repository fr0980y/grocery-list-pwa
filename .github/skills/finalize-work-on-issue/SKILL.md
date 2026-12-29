---
name: finalize-work-on-issue
description: "Audit and reconcile the actual lifecycle state of a GitHub Issue, report unfinished work for safe resumption, and perform verified post-delivery finalization and local cleanup when eligible."
disable-model-invocation: true
argument-hint: GitHub Issue number (for example, 49)
---

Audit and finalize one existing GitHub Issue in the active project repository. Invoke with an Issue number, for example, **/finalize-work-on-issue 49**. If no number is supplied, ask for it. Do not infer the target from conversation history.

The user must select the **Engineering Manager / Orchestrator** agent before invoking this Skill. Follow that agent's responsibilities and the authoritative common, workflow, and security instructions.

This Skill is independent and repeatable. It may run in the same or a different EM session from **/start-work-on-issue**. The Issue, repository, Project, PR, Git history, test evidence, and milestone comments are the sources of truth—not the current conversation or a prior session's report.

## Responsibilities and boundaries

- Audit actual work, including interrupted or incomplete start-work-on-issue runs.
- Identify the last verified workflow milestone and every remaining action.
- Reconcile the Issue body only after gathering and verifying current evidence.
- Report missing, incomplete, failed, blocked, and unverified work distinctly.
- Perform post-delivery verification and safe local cleanup only after a PR is merged and cleanup safeguards pass.
- Mark the Issue and Project Done only after all applicable requirements and final record updates are verified.

This Skill audits, documents, and reports. It does **not** perform unfinished implementation, run QA/ICR in place of independent agents, correct findings, create/update/merge a PR, deploy, release, change approved scope, or change authorization fields. Report the next action so the user can resume through **/start-work-on-issue <number>** or the appropriate planning workflow.

The Product Owner alone controls Plan Approval, Implementation Auth, and Delivery Auth. Never set, change, clear, or reset those fields.

## Outcomes

Use exactly one overall outcome:

- **Complete:** All applicable work, independent gates, delivery and post-delivery verification, Issue reconciliation, Project reconciliation, and required local cleanup are verified. Issue and Project Done updates succeeded and were re-read successfully.
- **Incomplete:** Required activities remain, but next actions and dependencies are sufficiently clear.
- **Blocked:** Work cannot safely continue because of missing authorization, unresolved decision, active concurrent work, unavailable capability, unsafe repository state, or another blocker.
- **Unverified:** Evidence is insufficient to establish whether required activities occurred or succeeded.

An open PR is not delivered work. Do not report Complete merely because implementation, QA, ICR, or PR creation is complete.

## 1. Establish and inspect the target

1. Verify the active repository and default/base branch.
2. Retrieve the specified Issue. Confirm repository, number, title, state, complete body, native authorization Issue Fields, and Project item/fields when accessible.
3. Retrieve all Issue comments and inspect them chronologically.
4. Find associated PRs using explicit Issue links, closing references, branch names, commit references, and repository search. Never assume the PR number equals the Issue number.
5. Inspect actual PR state, base/head, commits, changed files/diff, checks, reviews, review threads, merge state, and merge commit when available.
6. Inspect repository history and local workspace state when local execution is available and relevant.
7. Inspect implementation handoffs, QA and ICR reports, correction history, test output, workflow runs, and linked evidence.
8. If a required record cannot be read, report the limitation and mark the affected item Unverified. Do not fill gaps from memory or agent claims.

If the Issue is closed, determine whether it was delivered, canceled, superseded, deferred, or otherwise closed. Do not reopen it or change its disposition without explicit Product Owner direction.

## 2. Concurrent work and stale records

Different Issues may be worked concurrently, including in separate EM sessions. Before modifying an Issue or local repository:

- Inspect current Issue activity, comments, Project changes, PR updates, branch commits, working-tree state, and linked worktrees for evidence that another session/person is actively changing the same Issue, branch, or workspace.
- Do not assume separate chat sessions have separate local worktrees; sessions may share the same repository.
- If another session appears to be actively working on the same Issue, branch, or local worktree, do not reconcile or clean it up. Report the conflict and stop the affected operation.
- Immediately before an Issue-body write, re-read the Issue and compare its body and relevant metadata with the audit snapshot. If it changed, discard the prepared update, reconstruct the audit, and re-evaluate.
- Re-read immediately after the write and verify the exact result. If a concurrent change or uncertain write is detected, stop; do not retry blindly.

GitHub Issue writes may not provide an atomic compare-and-swap guard. Re-reading reduces but cannot eliminate a race. If same-Issue concurrent modification cannot be ruled out, do not write; ask the user to serialize finalization. Never claim a distributed session lock exists.

## 3. Reconstruct actual lifecycle progress

Compare approved scope, plan, acceptance criteria, authorization fields, comments, repository state, PR state, and evidence. Identify the last **verified** milestone, not merely the latest claimed milestone.

Audit applicable activities:
- Planning, exact plan approval, and plan publication.
- Implementation authorization, ownership, branch creation, and implementation start.
- Actual changed files, commits, implementation coverage, and Lead Developer handoff.
- Focused/full tests, lint, type-check, build, and other required verification.
- Required QA and criterion-by-criterion outcomes.
- Required Independent Code Review, findings, and dispositions.
- Correction cycles, reassessments, and finding resolution.
- Implementation-and-quality milestone comment.
- PR creation and PR-opened milestone comment.
- PR delivery inspection and its milestone comment.
- Merge state and merge commit.
- Post-merge verification and documentation updates.
- Project Status and relevant Project fields.
- Work-complete milestone comment, when applicable.

For each check, use one disposition:
- **Verified:** Direct evidence establishes the activity and result.
- **Not performed:** Evidence establishes it did not occur; state why when known.
- **Pending:** A future lifecycle step has not yet become due.
- **Blocked:** It cannot proceed because of a specific blocker.
- **Unverified:** Available evidence cannot establish whether it occurred or succeeded.
- **Not applicable:** It is not required for this Issue; give the reason.

Do not infer that a check passed because a tool query succeeded, a report says it passed, a checkbox is checked, a PR exists, or a workflow run is absent. A missing milestone comment is a missing record even if other evidence suggests the underlying activity happened.

## 4. Acceptance-criteria reconciliation

For every approved criterion:
1. Preserve its approved wording and order.
2. Compare it with actual implementation evidence, Lead Developer handoff, QA's criterion-by-criterion assessment, relevant ICR findings, and final correction/reassessment evidence.
3. Check the Issue checkbox only when the criterion is fully satisfied and supported by verification evidence.
4. Leave partially met, unmet, unverified, deferred, and not-applicable criteria unchecked. Record their actual disposition and evidence or reason.
5. A general QA suite-level Pass is insufficient when criterion-level assessment is required.
6. Inspect ICR findings for contradictions, omissions, or unsupported claims. ICR does not replace QA's functional assessment.
7. Keep accepted exceptions distinct from passed criteria. An exception does not make an unmet criterion met.
8. Never change, remove, or reinterpret an approved criterion without explicit Product Owner approval.

If required criterion-level QA evidence is missing, do not perform QA yourself or mark criteria complete. Record the gap and report the QA assignment still required.

## 5. Milestone comments and lifecycle records

Inspect existing comments before deciding whether a milestone comment is present. Verify each comment only when its corresponding event was applicable and actually reached:

1. **Implementation started:** substantive implementation began; comment records scope, accountable human owner, AI-SDT role(s), start date, and branch/base when applicable.
2. **Implementation and quality complete:** implementation completed, required QA/ICR passed, and blocking findings were resolved; comment summarizes files, verification, outcomes, correction cycles, observations, and limitations.
3. **Review findings and correction plan:** formal QA/ICR findings required coordinated correction; comment identifies source, evidence, blocking/non-blocking status, correction, cycle, and owner.
4. **Pull request opened:** PR was created; comment records PR URL/title, branch/base, commit, changed paths, and observed checks/review state.
5. **PR delivery inspection complete:** EM inspected the PR; comment records inspection disposition, findings, and readiness for the user's merge decision.
6. **Work complete:** PR merged when required, post-merge verification completed, and final disposition established; comment records merge commit, acceptance and quality outcomes, evidence, documentation, follow-up, and Issue/Project disposition.

A missing historical milestone comment is a missing record. Do not fabricate it or post it as though it occurred at the historical time. Report it as missing and include the gap in the audit summary. Avoid duplicate comments. If a final audit comment is appropriate, label it clearly as a finalization audit, never as a retroactive milestone.

## 6. Completion Evidence and Issue-body ownership

Preserve existing Issue template structure and Completion Evidence field names. For each field, record actual evidence or:
- **Pending** — the relevant future lifecycle event has not occurred.
- **Not Performed** — the activity was applicable but was not performed; include the reason.
- **Not Applicable** — the activity is not required; include the reason.

Do not leave a required field blank when its lifecycle stage is reported complete. Do not use Pending for overdue work or Not Applicable to conceal missing work. Do not invent URLs, commit SHAs, test results, review outcomes, dates, or milestone comments.

The finalizer owns Issue-body updates for acceptance-criteria and Completion Evidence reconciliation. start-work-on-issue and specialists must not edit the Issue description/body as a progress-tracking substitute. They preserve evidence in its actual source (commits, PR, test results, QA/ICR handoffs, workflow runs, and milestone comments) and maintain Project status at meaningful transitions. The finalizer consolidates verified information into the Issue body.

Before writing, preserve unrelated Issue content, approved criteria, plan metadata, findings, and decisions; make the smallest complete update supported by evidence; keep next action, blockers, PR reference, and evidence accurate; do not copy authorization values into prose; and re-read immediately before writing using Section 2 concurrency safeguards.

If an Issue-body write presents an interactive confirmation form, wait for the user's submission and the actual tool result. An unsubmitted form or pending confirmation is not a successful write; do not retry, claim success, or proceed to Done while it remains pending. After writing, re-read the Issue and verify every changed section. If the update cannot be verified, finalization remains Incomplete, Blocked, or Unverified.

## 7. Progress audit and post-delivery finalization

### Progress audit — any lifecycle point

If implementation is underway, assessments are outstanding, findings remain, delivery is not authorized, a PR is open, or other required work remains:
- Reconcile only evidence and criteria that can currently be established.
- Record future evidence as Pending and applicable-but-missing evidence as Not Performed or Unverified with a reason.
- Keep Project Status at its accurate non-Done value.
- Do not perform implementation, corrections, QA/ICR, PR operations, or other unfinished work.
- Report the last verified milestone and an ordered list of remaining tasks, each with dependency, responsible role, authorization requirement, and verification needed.
- Identify the exact next action a new EM session should perform.

A progress audit normally returns **Incomplete**, **Blocked**, or **Unverified**. It must not claim final completion while a required PR remains open.

### Post-delivery finalization — after required delivery

For PR-based work, proceed only after the linked PR is confirmed **merged** (not merely closed), the merge commit is available, and required post-merge verification has been performed. For work that does not require a PR, verify its approved delivery path is complete.

Then:
1. Verify the merged code/commit contains the approved deliverables.
2. Verify required post-merge tests/checks and documentation. A pre-merge result is not a post-merge result unless the workflow establishes that it verifies the merged commit.
3. Complete acceptance-criteria and Completion Evidence reconciliation.
4. Verify applicable QA/ICR gates passed, findings have valid dispositions, and no required work remains.
5. Verify applicable milestone comments and Project fields.
6. Perform safe local cleanup under Section 8 when a local workspace is available.
7. Post the Work complete milestone comment after all other finalization work succeeds; verify it was created.
8. Set the Project Status to Done and close the GitHub Issue with the completed disposition only after the milestone comment and all other required writes succeed. If either operation fails, report the exact partial state and do not claim Complete; do not silently reverse the successful operation.
9. Re-read the Issue and Project item and verify the closed Issue, Done Project Status, and final evidence.

If any required item is incomplete, blocked, or unverified, do not mark Done. Return the appropriate non-complete outcome and list exact remaining work.

## 8. Safe post-merge local cleanup

Local cleanup is part of post-delivery finalization, not ordinary execution or Delivery Auth's branch-creation/staging/commit/push/PR sequence. It is permitted only after the linked PR is verified merged and only within the user's local working repository.

Use local terminal/execute capability. A GitHub remote branch API is not a substitute for local cleanup.

Before cleanup:
1. Verify repository root and origin remote match the Issue repository.
2. Verify the target Issue branch is the actual PR head branch; do not infer it from the Issue number or a naming guess.
3. Inspect git status --short --branch, including untracked files, and git worktree list.
4. Require a clean working tree and ensure the target branch is not checked out in a different worktree. If it is the current branch, switch away only after all safeguards pass.
5. Verify the PR head commit is contained in the merged base branch history. Do not delete a branch with unmerged commits. If the local Issue branch is already absent, record that fact and skip deletion rather than treating it as an error.
6. If another session/person may be using the branch or worktree, stop cleanup. If active use cannot be ruled out, leave the branch intact and report the limitation.
7. Fetch the base branch from origin and verify local base can be fast-forwarded safely. Do not reset, rebase, force-update, stash, clean, or discard changes.

When all checks pass:
1. Switch to the verified base branch (normally main).
2. Fast-forward synchronize it with origin (for example, git pull --ff-only), after a successful fetch.
3. Verify local base HEAD equals its upstream and the working tree remains clean.
4. Delete only the merged local Issue branch using safe deletion (git branch -d <verified-branch>). Never use -D.
5. Verify the branch is absent locally, the remote branch remains untouched, the active branch is the synchronized base, and the working tree is clean.

If local terminal is unavailable, the working tree is dirty, the branch is active elsewhere, the base diverged, the branch has unmerged commits, or any command fails, stop cleanup without destructive work. Report the exact state. Do not mark finalization Complete while required cleanup remains unresolved. Never delete the remote branch.

## 9. Status and Done gate

The Project's configured Status values are To Do, In Progress, and Done. Issue Type is a classification field, not a progress status. Do not invent or set **In Review** unless that option is actually present in the current Project configuration; the currently documented configuration has no In Review option.

Keep Issue/Project at the accurate non-Done status while finalization is incomplete, blocked, or unverified. For active implementation, review, correction, or an open PR, this is normally **In Progress**.

Only successful post-delivery finalization may perform the transition to **Done**, and only when all approved acceptance criteria are fully met with evidence; all applicable QA and ICR gates passed; findings have valid dispositions; required delivery and post-delivery verification is complete; applicable milestone comments and Completion Evidence fields are reconciled; no required work or dependency remains; safe local cleanup is complete; and Issue/Project writes succeed and are re-read successfully.

An approved exception does not qualify unmet criteria or unpassed gates as complete. Follow the workflow's exception and closure rules without reporting normal completion.

If Project field operations are unavailable, do not claim the Project item is Done. Report the manual action required and leave the overall outcome Incomplete until Project state is verified. If a Project update presents an interactive confirmation form, wait for submission and the actual result; do not claim success or close the Issue while it is pending. Do not close the GitHub Issue merely because Project Status was changed.

## 10. Required finalization report

Provide a self-contained report that can be handed to a different EM session:
1. **Issue:** number, title, repository, URL, GitHub state, Project Status, and Issue Type.
2. **Outcome:** Complete, Incomplete, Blocked, or Unverified.
3. **Last verified milestone:** furthest lifecycle event established by direct evidence.
4. **Verified work:** implementation, tests, QA, ICR, corrections, PR, merge, and post-merge results actually verified.
5. **Acceptance criteria:** fully met, partial, unmet, unverified, deferred, and not applicable, with concise evidence references.
6. **Lifecycle audit:** applicable milestone comments and activities found, missing, pending, or not applicable.
7. **Completion Evidence:** fields updated, evidence references, and dispositions.
8. **Remaining work:** ordered tasks with responsible role, dependencies, authorization gate, and required evidence.
9. **Blockers and uncertainty:** what prevents progress or could not be verified.
10. **Repository cleanup:** active branch, synchronization result, local branch deletion result, and remaining cleanup.
11. **Records changed:** exact Issue and Project updates made and verified; explicitly state if none.
12. **Next action:** single next action and a ready-to-use handoff instruction for the next EM session.

The handoff is a summary of verified state, not an authorization grant. A new session must independently re-read the current Issue, fields, repository, branch, and PR before acting. Do not claim success for an attempted but unverified action or hide missing work behind a general Complete statement.
