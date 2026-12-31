---
name: sdt-start-implementation-planning
description: "Prepare and refine an implementation plan for a GitHub Issue, obtain Product Owner approval in chat, and only then publish the approved plan to the Issue."
disable-model-invocation: true
argument-hint: GitHub Issue number (for example, 34)
---
Start or resume implementation planning for a specific GitHub Issue in the active project repository.

The user must provide the GitHub Issue number after invoking this skill (for example, `/sdt-start-implementation-planning 34`). Treat the supplied argument as the Issue number. If no Issue number is supplied, ask the user for it before proceeding.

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
7. **Assign a whole-number plan version.** Use Version 1 for the first complete proposed plan, then increment by one for each materially revised complete plan presented for approval (Version 2, Version 3, etc.). Never use decimal, dotted, lettered, semantic, or date-based versions. Resume from the latest version recorded for this Issue. Preserve historical version labels; when a legacy decimal-version plan is materially revised, use the next whole number above it (for example, 2.1 becomes 3). Purely editorial corrections that do not change meaning may retain the current version.

8. **Obtain independent plan review when required.** Follow the shared workflow criteria. The reviewer must be qualified and must not be the plan's primary author. Give the reviewer the complete proposed plan and relevant source context. Resolve material findings before describing the plan as ready for Product Owner approval. If the reviewer is unavailable or findings remain unresolved, disclose that and label the plan pending; do not represent an EM self-check as independent review. Plan review is distinct from implementation QA and Independent Code Review.
9. **Present the plan in chat; do not publish it yet.** Return the complete current plan in the chat, not merely a summary or a link. Include its version, readiness, independent-review disposition (or why review was not required), assumptions, unresolved questions, blockers, and explicit Product Owner decisions needed. Clearly distinguish approved facts from proposals. **Do not update the Issue body, add Issue comments, change Project fields/status, or otherwise write to GitHub during plan preparation, specialist analysis, independent plan review, or revision.** The Issue remains unchanged while the plan is being negotiated.
10. **Revise in chat until the Product Owner approves.** Treat Product Owner feedback as requested plan changes, not approval, unless the user clearly approves the exact complete plan currently presented. Revise the complete plan in chat and show the full revised version after each meaningful revision. Do not publish partial changes or intermediate versions. Reassess whether a material revision requires another independent review; when it does, obtain that review before presenting the revised plan as ready. If feedback is ambiguous, ask one focused clarification. Never infer approval from silence, a request to continue, or approval of only one part.
11. **Publish only after both approval gates pass.** Explicit Product Owner approval of the exact complete plan version presented in chat and the current Issue Field Plan Approval = Approved are both required. The Product Owner alone changes the field; never set or reset it. Immediately before writing, reread the Issue, relevant comments, and current field values. If the field is missing, unreadable, unset, unrecognized, or not Approved, do not publish. Preserve unrelated Issue content. Update only the Implementation Plan section, retaining Plan Version and Independent Plan Review as plan-specific metadata. Do not copy authorization or workflow-status values into prose metadata. Add one concise milestone comment summarizing the published plan, review disposition, and approval. If the Issue or plan approval changed, reconcile in chat and obtain approval for the materially revised plan before publishing.
12. **Verify publication and stop.** Read the Issue body, comments, and Plan Approval field again after the write. Publication is complete only when the exact approved plan version and milestone comment are present and Plan Approval remains Approved. If a write fails or cannot be verified, report the incomplete part and do not claim success. Report the Issue URL, plan version, review disposition, and remaining decisions. Do not begin implementation.

## Issue Field authorization gates

The three Product Owner-controlled native Issue Fields are:

| Field | Values | Purpose |
|---|---|---|
| **Plan Approval** | Not Approved / Approved | Authorizes publication of the exact complete plan version approved in chat. |
| **Implementation Auth** | Not Authorized / Authorized | Authorizes implementation of the current published plan for this Issue. |
| **Delivery Auth** | Not Authorized / Authorized | Authorizes the bounded branch, stage, commit, push, and one-PR sequence. |

Agents may read these fields but must never set, update, clear, or reset them. Missing, unset, unreadable, or unrecognized values are equivalent to Not Approved or Not Authorized. Do not infer authorization from Issue text, comments, labels, Issue Status, assignment, chat history, parent/sibling Issues, Copilot permissions, or tool availability.

Plan publication requires explicit approval of the exact plan in chat and Plan Approval = Approved. Plan Version and Independent Plan Review remain as the only plan-specific metadata in the Issue body. Plan approval authorizes publication only.

Implementation requires Plan Approval = Approved, a current published plan, and Implementation Auth = Authorized. Delivery requires Delivery Auth = Authorized; branch creation is allowed only after repository/base/worktree safeguards pass, and stage/commit/push/one-PR actions additionally require implementation completion, required QA and ICR, any required PRR Ready/Ready with observations outcome with all required dispositions recorded, resolved blocking findings, and EM preflight.

All fields are Issue-specific; parent and sibling Issues do not inherit authorization. If the approved plan or scope materially changes, stop affected work and ask the Product Owner to reset Plan Approval to Not Approved and both authorization fields to Not Authorized. The AI must never perform those resets.

## Authorization boundary

This skill authorizes planning, relevant read-only investigation, specialist planning/review delegation, and—only after explicit approval of the exact plan in chat—the preservation-safe publication of that approved plan and a concise milestone comment to the Issue.

It does **not** authorize:
- Implementing or editing application code, tests, or implementation configuration.
- Treating plan approval or publication as implementation authorization.
- Setting, updating, clearing, or resetting any authorization Issue Field.
- Assigning the Issue or changing Issue Status or any authorization Issue Field.
- Creating or switching branches; staging, committing, or pushing changes.
- Creating, updating, or merging pull requests.
- Deploying, releasing, publishing, or performing other consequential actions.

Keep the Issue unassigned while implementation authorization is pending. Read and report the current automation-managed Issue Status. Do not begin implementation after publishing the approved plan; wait for separate explicit authorization for that Issue and scope.
