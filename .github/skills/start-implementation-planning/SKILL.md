---
name: start-implementation-planning
description: "Prepare and refine an implementation plan for a GitHub Issue, obtain Product Owner approval in chat, and only then publish the approved plan to the Issue."
disable-model-invocation: true
argument-hint: GitHub Issue number (for example, 34)
---
Start or resume implementation planning for a specific GitHub Issue in the active project repository.

The user must provide the GitHub Issue number after invoking this skill (for example, `/start-implementation-planning 34`). Treat the supplied argument as the Issue number. If no Issue number is supplied, ask the user for it before proceeding.

Follow the Engineering Manager / Orchestrator role in [engineering-manager.agent.md](../../agents/engineering-manager.agent.md) and the shared [workflow instructions](../../instructions/workflow.instructions.md). This skill requests **planning only**. Its default operating mode is **prepare and revise in chat; publish to the Issue only after explicit Product Owner approval**.

## Required workflow

1. **Verify the assignment.** Verify the active repository. Retrieve the current Issue using the available, verified GitHub read capability. Read its complete body and relevant comments. Confirm the repository, Issue number, title, and state. Do not mistake a pull request for an Issue.
2. **Stop on invalid or blocked intake.** If the Issue number is missing or invalid, ask for it. If the Issue cannot be read completely, stop. If it is closed, materially blocked, or conflicts with approved project direction, explain the condition and ask for direction. Do not modify the Issue.
3. **Investigate the project context.** Inspect linked parent/child Issues, dependencies, and related PRs when relevant. Review authoritative product requirements, roadmap/milestone scope, architecture, technical decisions, standards, relevant source files, and existing tests. Use current repository and GitHub records, not remembered or reconstructed Issue content.
4. **Assess readiness.** Assess the Issue's objective, scope, acceptance criteria, size, risk, dependencies, prerequisites, and readiness. Distinguish approved requirements and decisions from current implementation behavior, assumptions, and proposals. Identify scope conflicts, missing information, and decisions requiring Product Owner direction.
5. **Coordinate specialists when useful.** Involve the Requirements Analyst and/or Solution Architect when their expertise is materially needed. Delegate specific questions and bounded deliverables; do not use ceremonial delegation.
6. **Prepare a complete proposed plan.** Make the plan proportionate to the assignment. Cover, as applicable:
   - Objective, rationale, and expected outcome.
   - In-scope and explicitly out-of-scope work.
   - Approved requirements, acceptance criteria, constraints, and relevant decisions.
   - Proposed technical approach and affected files/modules/data.
   - Implementation sequence, dependencies, and prerequisites.
   - Important edge cases, validation, and error handling.
   - Test changes and verification strategy, including regression checks.
   - Documentation impact.
   - Risks, mitigations, assumptions, unresolved questions, and Product Owner decisions needed.
   - Acceptance-criteria-to-implementation/verification coverage.
   - Responsible AI-SDT specialist role(s) and required implementation quality gates.
7. **Obtain independent plan review when required.** Follow the shared workflow criteria. The reviewer must be qualified and must not be the plan's primary author. Give the reviewer the complete proposed plan and relevant source context. Resolve material findings before describing the plan as ready for Product Owner approval. If the reviewer is unavailable or findings remain unresolved, disclose that and label the plan pending; do not represent an EM self-check as independent review. Plan review is distinct from implementation QA and Independent Code Review.
8. **Present the plan in chat; do not publish it yet.** Return the complete current plan in the chat, not merely a summary or a link. Include its version, readiness, independent-review disposition (or why review was not required), assumptions, unresolved questions, blockers, and explicit Product Owner decisions needed. Clearly distinguish approved facts from proposals. **Do not update the Issue body, add Issue comments, change Project fields/status, or otherwise write to GitHub during plan preparation, specialist analysis, independent plan review, or revision.** The Issue remains unchanged while the plan is being negotiated.
9. **Revise in chat until the Product Owner approves.** Treat Product Owner feedback as requested plan changes, not approval, unless the user clearly approves the exact complete plan currently presented. Revise the complete plan in chat and show the full revised version after each meaningful revision. Do not publish partial changes or intermediate versions. Reassess whether a material revision requires another independent review; when it does, obtain that review before presenting the revised plan as ready. If feedback is ambiguous, ask one focused clarification. Never infer approval from silence, a request to continue, or approval of only one part.
10. **Publish only after explicit approval.** Explicit Product Owner approval of the exact plan version presented in chat authorizes publication of that approved plan to the existing Issue; it does not authorize implementation or any other consequential action. Immediately before writing, reread the Issue and relevant comments to detect intervening changes. Preserve all unrelated Issue content and decisions. Update only the existing `Implementation Plan` section (or add it if absent). Use the metadata lifecycle defined below. Add one concise milestone comment summarizing the published plan, review disposition, and approval; do not duplicate the complete plan in a comment. If the Issue changed in a way that makes the approved plan stale, reconcile the change in chat and obtain approval for any materially changed plan before publishing. If a safe, minimal update cannot be made, do not write; explain the limitation and provide the approved plan in chat.
11. **Verify publication and stop.** Read the Issue body and comments again after the write. Treat publication as complete only when the body contains the exact approved plan version with final metadata and the milestone comment is actually present. If either write fails, a confirmation form remains unsubmitted, or the resulting record cannot be verified, report the specific incomplete part and do not claim success. Report the Issue URL, published plan version, review disposition, and any remaining decisions. Keep implementation authorization pending unless the Product Owner separately and explicitly authorizes the specific Issue scope. Do not begin implementation.

## Implementation Plan Metadata Lifecycle

Use these exact field labels in the Issue's `Implementation Plan` section. Keep their meanings consistent; do not conflate approval, publication, or implementation authorization.

| Field | While the plan is being prepared in chat | After explicit approval, before publication | After successful publication |
|---|---|---|---|
| **Plan Status** | Proposed — awaiting Product Owner review (chat only; do not write this draft to the Issue) | Approved for publication | Published |
| **Plan Version** | Current proposed version | Exact approved version | Same published version |
| **Product Owner Review** | Pending | Approved | Approved |
| **Plan Approval** | Not yet approved | Product Owner approval and approval date | Preserve approver and date |
| **Independent Plan Review** | Actual current disposition, or Not required with rationale | Final disposition of the approved version | Preserve final disposition |
| **Implementation Authorization** | Pending unless separately authorized | Pending unless separately authorized | Pending unless separately authorized |

Both intermediate states—Proposed and Approved for publication—are maintained in chat only; neither is written to the Issue. The first Issue body update after approval must contain the final **Plan Status: Published** value together with the other approved metadata. Do not require a second Issue update merely to change Approved for publication to Published. If the publication write fails or cannot be verified, the Issue remains unchanged and publication must be reported as incomplete.

Preserve the exact approved plan version and its review disposition. Do not change the Implementation Authorization field, authorized-by identity, date, or scope as a side effect of plan approval or publication. Those values may change only after a separate, explicit Product Owner implementation authorization for the specific Issue scope, recorded according to the shared workflow instructions.

The milestone comment should identify the Issue and plan version, state that the approved plan was published, and briefly record the independent-review and Product Owner approval dispositions. It must not duplicate the plan or imply implementation authorization.

## Authorization boundary

This skill authorizes planning, relevant read-only investigation, specialist planning/review delegation, and—only after explicit approval of the exact plan in chat—the preservation-safe publication of that approved plan and a concise milestone comment to the Issue.

It does **not** authorize:
- Implementing or editing application code, tests, or implementation configuration.
- Treating plan approval or publication as implementation authorization.
- Recording implementation authorization unless the Product Owner separately and explicitly grants it.
- Assigning the Issue or changing GitHub Project status or fields.
- Creating or switching branches; staging, committing, or pushing changes.
- Creating, updating, or merging pull requests.
- Deploying, releasing, publishing, or performing other consequential actions.

Keep the Issue unassigned and in its existing Project status while implementation authorization is pending. Do not begin implementation after publishing the approved plan; wait for separate explicit authorization for that Issue and scope.
