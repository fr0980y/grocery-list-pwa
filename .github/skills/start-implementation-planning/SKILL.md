---
name: start-implementation-planning
description: "Start or resume implementation planning for a specific GitHub Issue, coordinate required specialist analysis and independent plan review, and record the proposed plan for Product Owner review."
disable-model-invocation: true
argument-hint: GitHub Issue number (for example, 33)
---
Start or resume implementation planning for a specific GitHub Issue in the active project repository.

The user must provide the GitHub Issue number after invoking this skill (for example, `/start-implementation-planning 33`). Treat the supplied argument as the Issue number. If no Issue number is supplied, ask the user for it before proceeding.

Follow the Engineering Manager / Orchestrator role in [engineering-manager.agent.md](../../agents/engineering-manager.agent.md) and the shared [workflow instructions](../../instructions/workflow.instructions.md). This skill requests **planning only**.

## Required workflow

1. Verify the active repository. Retrieve the current Issue using the available, verified GitHub MCP read capability. Read its complete body and relevant comments. Confirm the repository, Issue number, title, and state. Do not mistake a pull request for an Issue.
2. If the Issue number is missing or invalid, ask the user for the Issue number. If the Issue cannot be read completely, stop without attempting to update it. If it is closed, materially blocked, or conflicts with approved project direction, report the condition and ask for direction.
3. Inspect linked parent/child Issues, dependencies, and related PRs when relevant. Review the authoritative product requirements, roadmap/milestone scope, architecture, technical decisions, standards, relevant source files, and existing tests. Use current repository and GitHub records, not remembered or reconstructed Issue content.
4. Assess the Issue's objective, scope, acceptance criteria, size, risk, dependencies, prerequisites, and readiness. Distinguish approved requirements and decisions from current implementation behavior, assumptions, and proposals.
5. Coordinate the Requirements Analyst and/or Solution Architect when their expertise is materially needed. Delegate specific questions and bounded deliverables; do not use ceremonial delegation.
6. Prepare or refine a proportionate implementation plan. Cover, as applicable:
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
7. Arrange an independent technical review of the plan when required by the shared workflow instructions. The reviewer must be qualified and must not be the plan's primary author. Resolve material findings before calling the plan ready for Product Owner review. If an appropriate reviewer is unavailable, disclose that and leave the plan pending. Do not describe an EM self-check as independent review. Plan review is distinct from formal implementation QA and Independent Code Review.
8. Update the existing Issue's `Implementation Plan` section with the current proposed plan, preserving all unrelated body content and existing decisions. Clearly label the plan as awaiting Product Owner review; retain assumptions and unresolved questions. Do not replace the entire Issue body with a summary. Add one concise Issue comment when the plan is ready for Product Owner review, summarizing the plan, plan-review disposition, and any decisions required. If a safe, minimal update cannot be made, do not write; report the limitation and provide the plan in your response.
9. Present the plan, review outcome, blockers, assumptions, and any decisions required to the Product Owner. Wait for the Product Owner's response.

## Authorization boundary

This skill authorizes planning, relevant read-only investigation, specialist planning/review delegation, and the necessary preservation-safe update of the Issue's implementation-plan record. It does **not** authorize:

- Implementing or editing application code, tests, or implementation configuration.
- Treating plan approval as implementation authorization.
- Recording implementation authorization unless the Product Owner separately and explicitly grants it.
- Assigning the Issue or changing GitHub Project status.
- Creating or switching branches; staging, committing, or pushing changes.
- Creating, updating, or merging pull requests.
- Deploying, releasing, publishing, or performing other consequential actions.

Keep the Issue unassigned and in its existing Project status while implementation authorization is pending. Do not begin implementation after presenting the plan; wait for separate explicit authorization for that Issue and scope.
