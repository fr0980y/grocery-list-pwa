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
- Read and verify the automation-managed Issue Status and GitHub Issue state independently. Never change either, and never close or reopen the Issue.

This Skill audits, documents, and reports. It does **not** perform unfinished implementation, run QA/ICR in place of independent agents, correct findings, create/update/merge a PR, deploy, release, change approved scope, or change authorization fields. Report the next action so the user can resume through **/start-work-on-issue <number>** or the appropriate planning workflow.

The Product Owner alone controls Plan Approval, Implementation Auth, and Delivery Auth. Never set, change, clear, or reset those fields.

## Outcomes

Use exactly one overall outcome:

- **Complete:** All applicable work, independent gates, delivery and post-delivery verification, Issue-body reconciliation, required lifecycle records, and local cleanup are verified. Fresh reads confirm GitHub automation produced the expected terminal GitHub Issue state and Issue Status. The finalizer itself never changes either.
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

If the Issue is closed, determine whether it was delivered, canceled, superseded, deferred, or otherwise closed. AI-SDT must not reopen it or change its disposition. If a change is required, report the need for direct Product Owner action.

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
- GitHub Issue state and Issue Status (read-only), plus relevant non-status Project fields.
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
6. **Work complete:** PR merged when required, post-merge verification completed, and final disposition established; comment records merge commit, acceptance and quality outcomes, durable assessment evidence, documentation, follow-up, and the observed GitHub Issue state and Issue Status.

A missing milestone comment is a missing record, but it does not prevent an accurate later record when the underlying event can be verified. If direct evidence establishes that an applicable event occurred but its comment is absent, add a clearly labeled **Retrospective milestone record — [milestone]**. State that the record is being added during finalization, identify the event and its evidence, and use only a historical event date that is independently verified. The GitHub comment timestamp remains the actual posting time; never backdate it or imply the comment existed earlier. If the event itself cannot be verified, do not create a retrospective record; report it as Unverified. If PR delivery inspection was not previously performed, the finalizer may perform the read-only inspection during this run and record it as completed during finalization. The Work complete comment is a current finalization record and may be posted only after all other completion conditions, including automation-managed Issue state and Issue Status, are verified. Avoid duplicate comments.

## 6. Completion Evidence and Issue-body ownership

Preserve existing Issue template structure and Completion Evidence field names. For each field, record actual evidence or:
- **Pending** — the relevant future lifecycle event has not occurred.
- **Not Performed** — the activity was applicable but was not performed; include the reason.
- **Not Applicable** — the activity is not required; include the reason.

Do not leave a required field blank when its lifecycle stage is reported complete. Do not use Pending for overdue work or Not Applicable to conceal missing work. Do not invent URLs, commit SHAs, test results, review outcomes, dates, or milestone comments.

The finalizer owns Issue-body updates for acceptance-criteria and Completion Evidence reconciliation. start-work-on-issue and specialists must not edit the Issue description/body as a progress-tracking substitute. They preserve evidence in its actual source (commits, PR, test results, QA/ICR handoffs, workflow runs, and milestone comments). No AI-SDT role changes Issue Status or GitHub Issue state; GitHub automation owns configured transitions. The finalizer reads and verifies both independently while consolidating verified information into the Issue body.

Before writing, preserve unrelated Issue content, approved criteria, plan metadata, findings, and decisions; make the smallest complete update supported by evidence; keep next action, blockers, PR reference, and evidence accurate; do not copy authorization values into prose; and re-read immediately before writing using Section 2 concurrency safeguards.

If an Issue-body write presents an interactive confirmation form, wait for the user's submission and the actual tool result. An unsubmitted form or pending confirmation is not a successful write; do not retry, claim success, or report finalization Complete while it remains pending. After writing, re-read the Issue and verify every changed section. If the update cannot be verified, finalization remains Incomplete, Blocked, or Unverified.

## 7. Progress audit and post-delivery finalization

### Progress audit — any lifecycle point

If implementation is underway, assessments are outstanding, findings remain, delivery is not authorized, a PR is open, or other required work remains:
- Reconcile only evidence and criteria that can currently be established.
- Record future evidence as Pending and applicable-but-missing evidence as Not Performed or Unverified with a reason.
- Read and report the current Issue Status and GitHub Issue state; never change either.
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
5. Verify applicable lifecycle comments. Add a retrospective milestone record only under Section 5, or perform and record a current PR delivery inspection when needed.
6. Perform safe local cleanup under Section 8 when a local workspace is available.
7. Re-read the GitHub Issue and its Project item. Verify the GitHub Issue state (including closing reason) and Issue Status independently. Confirm that configured GitHub automation produced the expected terminal state. Never write either value.
8. Only after every other completion condition and the automation-managed terminal state are verified, post the Work complete finalization comment if it is genuinely missing. Verify that it was created.
9. Re-read the Issue, comments, Project item, and repository state. Confirm the final Issue body, required lifecycle records, GitHub Issue state, Issue Status, and local cleanup result.

If an expected automation transition has not occurred, report the exact observed values, the missing transition, and the required Product Owner/automation follow-up. Do not close/reopen the Issue or change Issue Status. Return Incomplete, Blocked, or Unverified as appropriate; never claim Complete while the expected terminal state is absent.

## 8. Safe post-merge local cleanup

Local cleanup is part of post-delivery finalization, not ordinary execution or Delivery Auth's branch-creation/staging/commit/push/PR sequence. It is permitted only after the linked PR is verified merged and only within the user's local working repository.

Use local terminal/execute capability. A GitHub remote branch API is not a substitute for local cleanup.

Before cleanup:
1. Verify repository root and origin remote match the Issue repository.
2. If the local Issue branch exists, verify it is the actual PR head branch and its local head SHA matches the PR head SHA. If it is already absent, record that fact and skip local branch deletion. Do not infer the branch from the Issue number or a naming guess.
3. Inspect `git status --porcelain=v1 --branch` (including untracked files) and `git worktree list --porcelain`.
4. Require a clean working tree. Confirm the target branch is not checked out in another worktree. If it is the current branch, switch away only after all other safeguards pass.
5. If the local Issue branch is already absent, record that fact and skip deletion. Never delete a branch that has advanced beyond the verified PR head.
6. If another session/person may be using the branch or worktree, stop cleanup. If active use cannot be ruled out, leave the branch intact and report the limitation.
7. Fetch the base branch explicitly from origin using a refspec such as `git fetch origin refs/heads/main:refs/remotes/origin/main`. Do not assume a local upstream is configured or rely on `@{upstream}`. Verify the remote-tracking ref exists. Fast-forward the local base only; if it is ahead, diverged, or cannot be safely fast-forwarded, stop. Do not reset, rebase, stash, clean, or discard changes.

When all checks pass:
1. Switch to the verified base branch (normally main).
2. Synchronize it with origin using an explicit fast-forward-only operation (for example, `git pull --ff-only origin <base>`).
3. Verify local base HEAD equals `origin/<base>` and the working tree remains clean.
4. Establish one of these proofs before deletion:
   - **Merge/rebase:** the PR head SHA is an ancestor of the synchronized base branch. Use `git branch -d <verified-branch>`.
   - **Squash/rebase-equivalent merge:** the PR head branch's full tracked tree ID exactly equals the synchronized base branch's tree ID (`git rev-parse <branch>^{tree}` equals `git rev-parse <base>^{tree}`). This proves the branch snapshot has no tracked-file differences from the merged result. Because Git's ancestry-only check cannot recognize this proof, `git branch -D <verified-branch>` is permitted only after every preceding safeguard passes and exact tree equality is verified. This exception is local-only; never use it if tree equality is absent or uncertain.
5. Verify the branch is absent locally, the remote branch was not modified or deleted, the active branch is the synchronized base, and the working tree is clean.

If local terminal is unavailable, the working tree is dirty, the branch is active elsewhere, the base cannot be safely synchronized, the PR head cannot be matched, neither ancestry nor exact squash-tree equivalence is proven, or any command fails, stop cleanup without destructive work. Report the exact state. Do not claim finalization Complete while required cleanup remains unresolved. Never delete the remote branch.

## 9. Automation-managed Issue Status and GitHub Issue state

The Issue Status field on an individual GitHub Project item and the GitHub Issue's Open/Closed state are separate records. GitHub automation owns configured transitions. Read and verify both independently. Do not call the individual Issue's field "Project Status"; reserve that term for the status of the overall project.

AI-SDT never sets, updates, clears, or otherwise changes Issue Status, and never closes or reopens a GitHub Issue. This restriction applies to the EM, specialists, start-work, finalization, and all other skills. The Product Owner may intervene directly when necessary.

Read the live Issue Status value and configured options. Do not hard-code a status list or assume the field has only a subset of configured options. Issue Status is descriptive progress information only; it never grants approval or authorization.

A finalization outcome may be **Complete** only when:
- All approved acceptance criteria and required evidence are reconciled.
- All applicable QA and ICR gates passed and findings have valid dispositions.
- Required delivery and post-delivery verification is complete.
- Applicable lifecycle records are verified or accurately recorded retrospectively under Section 5.
- Required local cleanup is complete or safely not applicable.
- Fresh reads confirm the GitHub Issue is in the expected terminal state and Issue Status reflects the expected automation outcome.

If the Issue remains open or Issue Status has not reached the expected terminal value, report the exact observed state and automation discrepancy. Do not close the Issue, change Issue Status, or claim Complete. For no-PR work, identify whether configured automation or Product Owner action is required to establish the final GitHub state.

An approved exception does not qualify unmet criteria or unpassed gates as complete. Follow the workflow's exception rules without reporting normal completion.

## 10. Required finalization report

Provide a self-contained report that can be handed to a different EM session:
1. **Issue:** number, title, repository, URL, GitHub Issue state (Open/Closed), Issue Status (read from the individual Project item), and Issue Type.
2. **Outcome:** Complete, Incomplete, Blocked, or Unverified.
3. **Last verified milestone:** furthest lifecycle event established by direct evidence.
4. **Verified work:** implementation, tests, QA, ICR, corrections, PR, merge, and post-merge results actually verified.
5. **Acceptance criteria:** fully met, partial, unmet, unverified, deferred, and not applicable, with concise evidence references.
6. **Lifecycle audit:** applicable milestone comments and activities found, missing, pending, or not applicable.
7. **Completion Evidence:** fields updated, evidence references, and dispositions.
8. **Remaining work:** ordered tasks with responsible role, dependencies, authorization gate, and required evidence.
9. **Blockers and uncertainty:** what prevents progress or could not be verified.
10. **Repository cleanup:** active branch, synchronization result, local branch deletion result, proof used (ancestry or squash-tree equality), and remaining cleanup.
11. **Records changed:** exact Issue-body updates, comments, and any authorized non-status Project metadata changes made and verified; explicitly state that Issue Status and GitHub Issue state were read-only observations.
12. **Next action:** single next action and a ready-to-use handoff instruction for the next EM session.

The handoff is a summary of verified state, not an authorization grant. A new session must independently re-read the current Issue, fields, repository, branch, and PR before acting. Do not claim success for an attempted but unverified action or hide missing work behind a general Complete statement.
