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

List individually verifiable outcomes. Use observable behavior or implementation results wherever possible.

- [ ]

## Dependencies

List required prior work, decisions, or external dependencies. If there are none, write "None."

-

## Implementation Authorization

Record the Product Owner's explicit authorization before implementation begins.

- **Authorization:** Pending
- **Authorized by:**
- **Date:**
- **Authorized scope or conditions:**

Authorization applies only to this Issue and its recorded scope. Parent Issue authorization does not authorize child Issues, and authorization of one child does not authorize its siblings.

Implementation authorization permits in-scope implementation, local file modifications, testing, verification, and related Issue/Project coordination. It does not by itself authorize branch creation, staging, committing, pushing, creating or updating pull requests, merging, deploying, releasing, or other consequential external actions. The optional authorization below may separately authorize only the listed branch, staging, commit, push, and one-PR actions for this Issue. All other consequential actions remain separately unauthorized.

## Optional Git and Pull Request Authorization

This section is optional and defaults to **Not authorized**. Complete it only when the Product Owner wants Copilot to create an Issue-specific branch and, after implementation and required quality gates, stage, commit, push, and open one pull request using the repository's standard PR format.

- **Authorization:** Not authorized
- **Authorized by:**
- **Date:**
- **Authorized Issue scope:** This Issue's approved implementation scope only.
- **Base branch:** `main`
- **Branch name:** AI-SDT may generate `<type>/<short-kebab-case-description>` unless specified here.

Change **Authorization** to **Granted** and complete the authorization details to opt in. This authorization is separate from implementation authorization and does not authorize scope expansion.

When granted, the permitted sequence is: create one new branch before implementation when possible; after implementation, required QA and ICR, and EM preflight pass, stage only approved files, inspect the staged diff, commit, push that branch, and create one PR using `.github/pull_request_template.md`. The commit title and PR title should match.

It does **not** authorize updating an existing PR, merging, deleting branches, force-pushing, deploying, releasing, or changing repository settings. If the working tree contains unrelated or ambiguous changes, or any step cannot be verified safely, Copilot must stop and report rather than stash, reset, clean, discard, or include unrelated work.

If left as **Not authorized**, the existing user-controlled branch and PR process remains in effect.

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

## Completion Evidence

Record evidence demonstrating that the acceptance criteria and applicable quality gates have been satisfied.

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

- Native GitHub Project fields are maintained in the Project, not as labels: Status, Issue Type, Priority, Severity (Bug Issues only), Size, and Start Date. There is no separate Work Type field.
- Use the appropriate milestone/phase labels when applicable.
- **Backlog** means identified but not yet authorized and ready to begin. **Todo** means the work is sufficiently defined, dependencies are satisfied, and explicit Product Owner implementation authorization is recorded in this Issue; implementation has not yet begun.
- Creating this Issue, completing its plan, assigning an owner, or receiving a recommendation does not authorize implementation. Do not move it to **Todo** without explicit Product Owner authorization.
- Leave the Issue unassigned while implementation authorization is pending. Once implementation is explicitly authorized, assign one accountable human owner. Record the responsible AI-SDT specialist/agent role separately in the Issue. The Engineering Manager coordinates the work throughout, regardless of the human assignee.
- Do not expand scope based on an assumption. Record proposed additions and obtain the required decision before proceeding.
- Record material findings, their evidence, and their dispositions. Do not silently discard unresolved findings.
- Keep the Issue's status and completion evidence aligned with actual work and verification results. A report or checklist alone does not establish that the work is complete.
