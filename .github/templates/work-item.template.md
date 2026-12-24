# Managed Work-Item Template

Use this template for one PR-sized managed assignment. The work-item document combines the approved execution plan with the live execution record.

Create the work-item record during planning, before implementation authorization. Update it incrementally as work progresses. Retain it after cancellation or abandonment until project completion and framework review.

The work-item record is the operational source of truth for its assignment. Do not duplicate milestone objectives, requirements, or live execution status in milestone documents.

Replace instructional placeholders with actual information. Do not record an approval, authorization, assignment, handoff, verification result, gate outcome, or Git operation unless it actually occurred and supporting evidence is available. Use `Not applicable` with a reason where appropriate; do not leave ambiguous blanks.

---

# Work-item metadata

| Field | Value |
|---|---|
| Work-item ID | `[standalone-work-item-001 or milestone-01-phase-03-work-item-07]` |
| Title | `[Work-item title]` |
| Classification | `[Standalone / Milestone-associated]` |
| Parent milestone | `[Milestone identifier / Not applicable]` |
| Parent phase | `[Phase identifier / Not applicable]` |
| Intended PR purpose | `[Brief description of the intended delivery]` |
| Workflow | `Managed` |
| Engineering Manager | `[Agent responsible for orchestration]` |
| Authoritative record | `This document` |
| Template revision | `Revision 1` |
| Created | `[Date]` |
| Last updated | `[Date]` |

# Part A — Approved plan

## 1. Objective

[Describe the intended outcome and why this work is being undertaken.]

## 2. Scope

### In scope

- [Specific deliverable or change]
- [Specific deliverable or change]

### Out of scope

- [Explicitly excluded work]
- [Work deferred to another work item or milestone]

### Scope boundaries

[Record important constraints, assumptions, dependencies, and boundaries that help prevent unintended scope expansion.]

## 3. Authoritative references

List the documents that define or constrain this work. Identify the authority each document provides.

| Reference | Authority or relevance |
|---|---|
| `[Repository-relative link]` | `[What this document governs]` |
| `[Repository-relative link]` | `[What this document governs]` |

## 4. Requirements and acceptance criteria

Requirements and acceptance criteria must be testable or objectively reviewable. Each criterion should identify its source and how completion will be demonstrated.

| ID | Requirement or acceptance criterion | Source | Verification method |
|---|---|---|---|
| AC-01 | `[Criterion]` | `[Authoritative source]` | `[Test, inspection, or other evidence]` |

## 5. Ordered implementation plan

List the planned work in dependency order. Steps may be delegated to specialists. The Engineering Manager remains responsible for orchestration and validating reported completion.

| Step | Responsible agent | Dependencies | Expected output | Completion evidence |
|---|---|---|---|---|
| 1 | `[Agent]` | `[Dependency / None]` | `[Expected artifact or result]` | `[How completion will be verified]` |

## 6. Verification plan

Identify the verification activities planned for the work. Record actual execution and results in Part B.

| Area | Planned command or inspection | Expected evidence |
|---|---|---|
| `[Area]` | `[Command or inspection]` | `[Expected result]` |

## 7. Quality-gate plan

Managed work requires QA and Independent Code Review by default. PR Readiness is the final independent readiness gate.

A gate may be marked not applicable only when it genuinely does not apply. Record the reason and supporting evidence. If the exception materially weakens expected assurance or bypasses an expected independent check, obtain user approval. A skipped or not-applicable gate is never a passed gate.

| Gate | Required | Planned owner | Initial status | Not-applicable rationale | Required approval or decision owner |
|---|---|---|---|---|---|
| QA | Yes | QA Engineer | Pending | `[None / Justification]` | `[Not required / Decision owner and evidence]` |
| Independent Code Review | Yes | Independent Code Reviewer | Pending | `[None / Justification]` | `[Not required / Decision owner and evidence]` |
| PR Readiness | Yes | PR Readiness Reviewer | Pending | `[None / Justification]` | `[Not required / Decision owner and evidence]` |

Gate statuses:

- `Pending`
- `In progress`
- `Passed`
- `Passed with observations`
- `Requires revision`
- `Blocked`
- `Not applicable` — requires a specific justification and any required approval evidence.

PR Readiness outcomes:

- `Ready`
- `Ready with observations`
- `Requires revision`
- `Blocked`

The PR Readiness Reviewer is an independent, read-only final gate. It does not implement corrections, disposition or waive its own findings, or authorize Git or PR operations.

## 8. Completion criteria

The work-item may be declared complete only when:

- [ ] The approved objective and acceptance criteria are satisfied.
- [ ] All applicable required quality gates have acceptable passing outcomes.
- [ ] No unresolved blocking findings remain.
- [ ] Required verification has been performed and its evidence recorded.
- [ ] All required gate reassessments are complete.
- [ ] Non-blocking observations have documented dispositions.
- [ ] The PR-ready package is complete.
- [ ] No unapproved material scope change or unauthorized consequential action occurred.

Acceptable gate outcomes:

| Gate | Acceptable outcome |
|---|---|
| QA | `Passed` or `Passed with observations` |
| Independent Code Review | `Passed` or `Passed with observations` |
| PR Readiness | `Ready` or `Ready with observations` |

`Requires revision`, `Blocked`, `Pending`, `In progress`, or an incomplete assessment is not an acceptable passing outcome.

A gate marked `Not applicable` does not count as passed. It may be excluded from completion requirements only when its exception has been properly justified and approved where required.

Local implementation completion, successful local verification, and work-item completion are separate states. Do not treat one as proof of another.

`Closed with accepted exception` is a separate final work-item disposition, not a quality-gate outcome and not managed-work completion. It requires explicit user approval of the documented exception, rationale, accepted risk, unresolved findings, and follow-up. It never changes a gate outcome and does not make the work PR Ready or authorize merge or other consequential Git actions.

## 9. Approval and authorization record

Record approvals and authorizations separately. Each entry must identify the decision, authority, date, and supporting evidence.

| Decision | Status | Approving authority | Date | Evidence or approved scope |
|---|---|---|---|---|
| Requirements approval | `[Pending / Approved / Not applicable]` | `[User / Other authorized authority]` | `[Date]` | `[Reference or decision]` |
| Architecture approval | `[Pending / Approved / Not applicable]` | `[User / Other authorized authority]` | `[Date]` | `[Reference or decision]` |
| Implementation plan approval | `[Pending / Approved]` | `[User / Other authorized authority]` | `[Date]` | `[Reference or decision]` |
| Implementation authorization | `[Not authorized / Authorized]` | `[User]` | `[Date]` | `[Explicitly authorized scope]` |
| Commit authorization | `[Not authorized / Authorized]` | `[User]` | `[Date]` | `[Scope or conditions]` |
| Push authorization | `[Not authorized / Authorized]` | `[User]` | `[Date]` | `[Scope or conditions]` |
| PR create/update authorization | `[Not authorized / Authorized]` | `[User]` | `[Date]` | `[Scope or conditions]` |
| Merge authorization | `[Not authorized / Authorized]` | `[User]` | `[Date]` | `[Scope or conditions]` |
| Deploy/publish authorization | `[Not authorized / Authorized]` | `[User]` | `[Date]` | `[Scope or conditions]` |

Plan approval is not implementation authorization. Implementation authorization is not authorization to commit, push, create or update a PR, merge, deploy, or publish.

Silence, inferred agreement, and tool permission settings do not constitute approval or authorization.

---

# Part B — Live execution record

## 10. Current execution state

The Engineering Manager owns this section and keeps it current. It must describe the actual state, not merely the planned state.

| Field | Value |
|---|---|
| Work-item status | `[Pending / In progress / Blocked / Complete / Canceled]` |
| Current lifecycle stage | `[Intake / Requirements / Architecture / Awaiting approval / Implementation / QA and review / Corrections / Integration and verification / PR readiness / Final review / Closed]` |
| Current plan revision | `[Revision number]` |
| Current submitted revision | `[Commit, revision identifier, or description / None yet]` |
| Current correction cycle | `[0–3]` |
| Completed correction cycles | `[0–3]` |
| Next permitted action | `[Specific next action and responsible agent]` |
| Blocking issue | `[Issue ID / None]` |
| Final disposition | `[Not determined / PR ready / PR created / PR merged / PR closed without merge / Closed with accepted exception / Canceled]` |

The next permitted action must respect the approved plan, current gate outcomes, authorization record, and any active blockers.

## 11. Actual work completed

Record completed work, not planned work. Link to the relevant artifacts and verification evidence.

| Date | Work completed | Responsible agent | Artifacts or evidence |
|---|---|---|---|
| `[Date]` | `[Actual completed work]` | `[Agent]` | `[Repository-relative links or evidence]` |

## 12. Assignments and handoff history

Track assignments separately from completed handoffs. An assignment being listed does not prove it was issued, accepted, or completed.

### Assignments

| ID | Sender | Recipient | Assigned task | Status | Issued date | Expected output |
|---|---|---|---|---|---|---|
| A-01 | Engineering Manager | `[Agent]` | `[Specific task]` | `[Planned / Issued / In progress / Completed / Blocked / Canceled]` | `[Date / Not issued]` | `[Expected result]` |

### Completed handoffs

| Handoff ID | Assignment ID | Sender | Recipient | Date | Outcome | Evidence |
|---|---|---|---|---|---|---|
| H-01 | A-01 | `[Agent]` | `[Agent]` | `[Date]` | `[Completed / Partial / Blocked / Failed]` | `[Handoff artifact or reference]` |

Managed handoffs must report:

1. Work-item ID.
2. Sending agent.
3. Assigned task.
4. Outcome: completed, partial, blocked, or failed.
5. Files and artifacts.
6. Changes made.
7. Verification performed and results.
8. Findings.
9. Decisions needed.
10. Suggested next action.

The Engineering Manager validates reported artifacts and evidence before updating authoritative work-item status. Specialists report their work; they do not independently change the authoritative lifecycle record.

If a handoff is interrupted or missing, the Engineering Manager checks the work-item record and verifies actual artifacts and results before deciding whether to resume, reassign, or escalate. Never assume a planned handoff occurred.

## 13. Changed files and artifacts

| Path or artifact | Change made | Responsible agent | Verification status | Evidence |
|---|---|---|---|---|
| `[Repository-relative path]` | `[Actual change]` | `[Agent]` | `[Pending / Verified / Failed / Not applicable]` | `[Reference or result]` |

Include relevant generated artifacts, documentation, tests, and other deliverables. Do not mark an artifact verified solely because an agent reported completion.

## 14. Verification execution and evidence

Record actual commands and inspections, including failures and subsequent successful reruns. Preserve enough detail to reproduce or independently assess the result.

| Date | Revision tested | Command or inspection | Result | Evidence |
|---|---|---|---|---|
| `[Date]` | `[Revision]` | `[Exact command or inspection]` | `[Passed / Failed / Blocked / Not run]` | `[Output, report, or reference]` |

## 15. Quality-gate execution

Record each gate's actual assessment. Keep the planned gate requirements in Part A and the execution evidence here.

| Gate | Owner | Status | Outcome | Assessment revision | Findings | Evidence | Reassessment required |
|---|---|---|---|---|---|---|---|
| QA | QA Engineer | Pending | `[Not assessed]` | `[Revision / None]` | `[Finding IDs / None]` | `[Reference / None]` | `[Yes / No / Not determined]` |
| Independent Code Review | Independent Code Reviewer | Pending | `[Not assessed]` | `[Revision / None]` | `[Finding IDs / None]` | `[Reference / None]` | `[Yes / No / Not determined]` |
| PR Readiness | PR Readiness Reviewer | Pending | `[Not assessed]` | `[Revision / None]` | `[Finding IDs / None]` | `[Reference / None]` | `[Yes / No / Not determined]` |

For a `Not applicable` gate, record its justification, decision owner, and approval evidence in the corresponding fields in Part A and reference that decision here.

QA and Independent Code Review may run independently or in parallel. The Engineering Manager must not advance beyond their required gate checkpoint until all applicable required outcomes are available.

Material implementation changes normally require both QA and Independent Code Review to reassess. The Engineering Manager may narrow reassessment only when the change is demonstrably isolated and the gate rules permit it. PR Readiness must be repeated when subsequent changes invalidate its prior assessment.

## 16. Findings and dispositions

Maintain a single finding register across QA, Independent Code Review, and PR Readiness. Use stable finding IDs and preserve their history through correction and reassessment.

| Finding ID | Source gate | First identified revision | Severity or class | Description | Status | Assigned correction | Resolution evidence | Reassessment result |
|---|---|---|---|---|---|---|---|---|
| F-001 | `[Gate]` | `[Revision]` | `[Severity / Must-fix / Should-fix / Optional]` | `[Finding]` | `[Open / In correction / Resolved / Accepted / Deferred / Rejected with rationale]` | `[Agent and task / None]` | `[Evidence / Pending]` | `[Pending / Verified resolved / Unresolved]` |

A finding is not resolved merely because a correction was attempted. Record the evidence and reassessment result that demonstrate whether it was actually resolved.

### PR Readiness finding dispositions

The PR Readiness Reviewer classifies findings as:

- **Must-fix:** Blocks readiness. The Engineering Manager assigns correction and required reassessment.
- **Should-fix:** Does not automatically block readiness, but requires a documented disposition, rationale, impact, and decision owner. If the risk is unacceptable, it must be escalated or treated as Must-fix.
- **Optional:** May be incorporated, accepted, or deferred with an appropriate record.

The PR Readiness Reviewer must not disposition, waive, or approve its own findings. Disposition decisions belong to the authorized decision owner, with user approval when required by the framework's approval rules.

| Finding ID | Class | Proposed disposition | Decision owner | Rationale and impact | Approval evidence |
|---|---|---|---|---|---|
| `[Finding ID]` | `[Must-fix / Should-fix / Optional]` | `[Correction / Accept / Defer / Escalate]` | `[Owner]` | `[Reason and impact]` | `[Reference / Pending]` |

## 17. Shared correction-cycle history

QA, Independent Code Review, and PR Readiness share one correction-cycle limit of three cycles.

- Initial assessments do not count as correction cycles.
- A formal correction assignment opens a cycle.
- Findings against the same submitted revision from multiple gates belong to the same cycle.
- A cycle remains in progress until all applicable required reassessments of the corrected revision have determinate outcomes.
- An interrupted correction resumes the existing cycle; it does not open another cycle or count as a completed cycle.
- A blocked or missing reassessment is not a pass and does not complete the cycle.
- If reassessment identifies unresolved blockers, the next formal correction assignment opens the next cycle.
- Newly discovered findings against the same submitted revision are included in that revision's cycle.
- Non-blocking observations alone do not open a correction cycle.
- Do not reset or evade the limit by splitting unchanged scope or changing gate ownership.
- Materially new scope requires an explicit scope decision and, where appropriate, a separate work-item.

| Cycle | Submitted revision | Opened by and date | Findings included | Correction assignment and outcome | Required reassessments and results | Completion status |
|---|---|---|---|---|---|---|
| 1 | `[Revision]` | `[Assignment ID and date]` | `[Finding IDs]` | `[Correction summary]` | `[Gate outcomes and evidence]` | `[In progress / Completed]` |

After three completed cycles with blocking findings remaining, stop automatic corrections and escalate to the user. The escalation must summarize remaining blockers, supporting evidence, attempted corrections, likely causes, options, and risks.

Do not describe an incomplete or blocked cycle as completed.

## 18. Blockers, decisions, scope deviations, and risks

| Type | ID | Description | Impact | Owner | Status | Resolution or decision evidence |
|---|---|---|---|---|---|---|
| `[Blocker / Decision / Deviation / Risk]` | `[ID]` | `[Description]` | `[Impact]` | `[Owner]` | `[Open / Resolved / Approved / Rejected / Escalated]` | `[Evidence or decision]` |

### Accepted-exception record

Use this section only when the user explicitly approves closing the work item with an accepted exception.

| Field | Value |
|---|---|
| Exception | `[Documented exception]` |
| Rationale | `[Why the exception is proposed]` |
| Accepted risk and consequences | `[Risk, impact, and limits]` |
| Unresolved findings | `[Finding IDs and unchanged gate outcomes]` |
| Required follow-up | `[Follow-up work item, issue, date, or owner / None]` |
| User approval authority | `User` |
| Approval evidence | `[Decision reference]` |
| Gate outcomes unchanged | `Original gate outcomes remain unchanged; a blocked gate remains Blocked` |
| PR-readiness effect | `Not PR Ready` |
| Git-operation effect | `No merge or other consequential authorization` |

Changes to objectives, acceptance criteria, architecture, dependencies, or material scope require user approval. Record the approved change in the plan revision history. Do not silently overwrite the approved plan.

Materially new scope requires an explicit scope decision and may require a separate work-item.

## 19. Observations

Record meaningful, evidence-based observations about the project, execution process, agents, tools, or framework. The Engineering Manager owns this record and updates it as observations arise.

Observations are candidates for evaluation and improvement, not findings against the current implementation or authorization to change requirements or framework instructions.

Use the dispositions defined in Workflow Section 13. Preserve the original observation when follow-up occurs and add a reference to the resulting issue, decision, or work item when applicable.

| Observation ID | Date / stage | Category | Observation | Source and evidence | Impact | Confidence | Suggested improvement | Disposition | Follow-up reference |
|---|---|---|---|---|---|---|---|---|---|
| O-001 | `[Date / stage]` | `[Category]` | `[Observation]` | `[Source and evidence]` | `[Impact]` | `[Confirmed / High / Medium / Low]` | `[Improvement / None]` | `[Pending / Under review / Accepted for follow-up / Deferred / Not actionable / Implemented / verified]` | `[Reference / None]` |

## 20. Plan revision history

Preserve the original approved plan and record material revisions. Do not silently replace previously approved requirements, scope, or architecture.

| Revision | Date | Changed by | Reason | Changes | Approval required and status | Approval evidence |
|---|---|---|---|---|---|---|
| 1 | `[Date]` | Engineering Manager | Initial plan | Initial proposed scope and plan | `[Required / Not required; Pending / Approved]` | `[Reference / Pending]` |

## 21. PR readiness package

The Engineering Manager prepares this package after all applicable gates have acceptable outcomes. It must accurately represent the actual proposed change and its verification.

| Item | Value |
|---|---|
| Proposed PR title | `[Title]` |
| PR description or summary | `[Description or reference]` |
| Scope and principal changes | `[Summary]` |
| Verification performed | `[Commands, results, and evidence]` |
| QA outcome | `[Outcome and evidence]` |
| Independent Code Review outcome | `[Outcome and evidence]` |
| PR Readiness outcome | `[Outcome and evidence]` |
| Remaining observations and dispositions | `[Summary / None]` |
| Known limitations | `[Limitations / None identified]` |
| Deviations from approved plan | `[Summary / None]` |
| PR Readiness report | `[Reference]` |
| Final user review | `[Pending / Completed with findings / Completed]` |
| ChatGPT review assistance | `[Pending / Completed / Not applicable]` |
| Outstanding user decisions | `[Decisions / None]` |

The PR-ready package is prepared for user review. It does not itself authorize creating or updating a PR, committing, pushing, merging, deploying, or publishing.

The Engineering Manager presents this package to the user for final review. ChatGPT may assist the user in evaluating the package and evidence, but it is not a separate approver or mandatory independent quality gate. Any resulting corrections or material changes must be handled through the applicable workflow and reassessment rules.

## 22. Final disposition and closure

The final disposition describes what actually happened to the work-item. It is distinct from the current execution status.

| Field | Value |
|---|---|
| Final disposition | `[PR ready / PR created / PR merged / PR closed without merge / Closed with accepted exception / Canceled]` |
| PR URL | `[URL / Not applicable]` |
| Commit references | `[References / Not applicable]` |
| Final approved revision | `[Revision / Not applicable]` |
| Closure or cancellation reason | `[Reason / Not applicable]` |
| Outstanding limitations or follow-up work | `[Summary / None]` |
| Closed by | `[Engineering Manager]` |
| Date | `[Date]` |

Retain the work-item record after cancellation or abandonment until project completion and framework review. Record the reason, actual work completed, outstanding issues, and any follow-up work-item references.

---

**End of managed work-item template**
