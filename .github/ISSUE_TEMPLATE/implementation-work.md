---
name: Implementation Work
about: Track a defined unit of authorized or proposed implementation work.
title: ""
labels: []
assignees: []
---

## Purpose

Describe the outcome this work should achieve and why it is needed.

## Scope

### Included

-

### Excluded

-

Keep this Issue focused. Reference authoritative product, architecture, and milestone documents rather than copying their full contents here.

## Acceptance Criteria

List individually verifiable outcomes. Use observable behavior or implementation results wherever possible. During verification, preserve a concise outcome and evidence reference for each criterion in the Issue body or an accessible linked QA record. The Engineering Manager updates the checkboxes after final reconciliation; a checkbox alone is not verification evidence.

- [ ]

## Dependencies

List required prior work, decisions, or external dependencies. If there are none, write "None."

-

## Authorization Issue Fields

The following native GitHub Issue Fields are controlled directly by the Product Owner:

- **Plan Approval:** Not Approved / Approved.
- **Implementation Auth:** Not Authorized / Authorized.
- **Delivery Auth:** Not Authorized / Authorized.

AI-SDT agents must read these fields at their respective workflow gates but must never set, update, clear, or reset them. Missing, unset, unreadable, or unrecognized values deny the affected action. Do not record substitute authorization statuses in this Issue body or comments.

Implementation requires Plan Approval = Approved, a current published plan, and Implementation Auth = Authorized. Delivery Auth is separate and controls only the bounded branch, stage, commit, push, and one-PR sequence defined in the shared workflow. Parent/sibling Issues do not inherit authorization.

## Verification Expectations

Identify the verification appropriate to this work. Not every item applies to every Issue; document the rationale for any item or gate that is not applicable.

- [ ] Relevant automated tests pass.
- [ ] Linting passes.
- [ ] Type-checking passes.
- [ ] Production build passes.
- [ ] Relevant manual or integration verification is completed.
- [ ] Failure paths and invalid inputs are covered where applicable.

**Independent quality gates:**

- App code changes and test code or test-infrastructure changes require both QA Engineer verification and Independent Code Review.
- Architecture or technical design changes require Independent Code Review. QA applies where the change affects testable requirements, behavior, or operational procedures.
- Product or process documentation changes require content and consistency verification. Independent Code Review and QA apply where appropriate to the nature and impact of the changes.
- Minor administrative or formatting-only changes receive proportionate checks; they do not automatically require formal gates.

A gate that is not applicable must have a specific rationale recorded. A skipped gate is not a passed gate. Required gates cannot be waived without explicit Product Owner approval, which must be documented.

Add work-specific verification details:

-

## Documentation Expectations

- [ ] Add or update JSDoc for new or edited functions where needed.
- [ ] Add a JSDoc-like file-header comment to each new file or page that needs one.
- [ ] Update authoritative documentation when implementation resolves or changes documented behavior.
- [ ] Record material technical decisions through the established project process.

## Deferred Discoveries and Follow-Up Work

Record meaningful work discovered during this assignment that is outside the approved scope and is being deferred. Do not use this section for in-scope defects, unmet acceptance criteria, or blockers; record those under the applicable findings or blocker process.

For each discovery, include its evidence/location, why it is out of scope, impact or urgency, recommended disposition, and follow-up reference when one exists. Do not treat a proposal as approved work. A separate follow-up Issue requires explicit Product Owner approval of its proposed content before creation and must have its own planning and authorization gates.

- None identified.

## Completion Evidence

Maintain these fields as the work progresses; do not wait until Issue closure to populate them. Record actual evidence when each event or assessment occurs. Until a lifecycle event has occurred, use **Pending**. Use **Not Performed** or **Not Applicable** only with a specific reason. Before reporting a lifecycle stage complete, every field applicable to that stage must contain evidence or an explicit, accurate disposition. Before reporting finalization complete, no required completion-evidence field may remain blank. AI-SDT never changes Issue Status or closes the Issue. Never use a status label in place of evidence that should already exist.

- **Branch / commit:**
- **Pull request:**
- **PR inspection outcome and evidence:**
- **Merge commit:**
- **QA outcome and evidence:**
- **Independent Code Review outcome and evidence:**
- **Relevant test, lint, type-check, and build results:**
- **Implementation notes or other evidence:**

If a required gate is not applicable, record its rationale. If an approved exception or alternative disposition is used, document the approval, rationale, impact, and remaining limitations. Do not represent an unpassed gate as passed.

---

## Workflow Reminders

- Native GitHub Project fields are maintained in the Project, not as labels. The `Status` field on an individual Project item is referred to as Issue Status; GitHub automation owns its transitions and AI-SDT must never set or update it. Issue Type, Priority, Severity (Bug Issues only), Size, and Start Date are separate metadata fields. There is no separate Work Type field.
- Use the appropriate milestone/phase labels when applicable.
- GitHub automation owns Issue Status transitions. Read the live Issue Status value; do not assume a fixed set of options or manually set it. The GitHub Issue's Open/Closed state is separate and AI-SDT must never close or reopen the Issue.
- Creating this Issue, completing its plan, assigning an owner, or receiving a recommendation does not authorize implementation. Status never grants authorization; implementation requires Plan Approval = Approved, a current published plan, and Implementation Auth = Authorized.
- Leave the Issue unassigned while Implementation Auth is not Authorized. Once Implementation Auth = Authorized and prerequisites are satisfied, assign one accountable human owner. Record the responsible AI-SDT specialist/agent role separately in the Issue. The Engineering Manager coordinates the work throughout, regardless of the human assignee.
- Do not expand scope based on an assumption. Record proposed additions and obtain the required decision before proceeding.
- Record material findings, their evidence, and their dispositions. Do not silently discard unresolved findings.
- Verify and report Issue Status and GitHub Issue state independently; do not change either. Keep completion evidence accurate to actual work and verification results. A report or checklist alone does not establish that the work is complete.
