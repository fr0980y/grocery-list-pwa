---
name: Review Finding / Correction
about: Record a QA or Independent Code Review finding and its disposition.
title: ""
labels: []
assignees: []
---

## Source Implementation Issue

Link the Issue whose implementation or work is being reviewed.

-

## Reviewer

Identify the independent review gate that produced this finding.

- [ ] QA
- [ ] Independent Code Review

## Finding

Describe one distinct concern clearly. State the expected behavior or requirement and what was observed instead.

## Evidence

Provide enough evidence for another person to understand and verify the finding.

- Relevant file paths / symbols:
- Test results, reproduction steps, or other evidence:
- Related acceptance criterion or requirement:

## Classification

Select the best fit and add context as needed.

- [ ] Defect or incorrect behavior
- [ ] Missing or incomplete requirement
- [ ] Data-integrity or relationship concern
- [ ] Maintainability or design concern
- [ ] Documentation concern
- [ ] Other:

## Severity

Select a severity and explain why it is appropriate. Severity describes the impact of the finding; it does not determine its disposition or automatically authorize a correction.

- [ ] Low
- [ ] Medium
- [ ] High
- [ ] Critical

Rationale:

## Reviewer Recommendation

State the recommended disposition and explain the reasoning. This is a recommendation, not authorization.

- [ ] Recommend correction
- [ ] Recommend acceptance as-is
- [ ] Recommend deferral
- [ ] Recommend rejection of the concern or proposed correction
- [ ] Recommend further investigation

Recommendation and rationale:

## Product Owner Disposition

Complete this section when Product Owner judgment is required. Leave it pending rather than assuming a decision.

- [ ] Authorize correction
- [ ] Accept as-is
- [ ] Defer
- [ ] Reject the recommendation
- [ ] Require further investigation

Decision rationale:

Decision date / reference, if useful:

If the Product Owner authorizes a correction as a disposition, identify the proposed correction scope and conditions here. This disposition is not implementation authorization; the separate correction Issue still requires its own current plan and authorization Issue Field values.

## Correction Tracking

Complete when a correction is authorized or otherwise required.

- **Correction cycle:** [1, 2, or 3]
- **Authorized correction / follow-up:**
- **Related correction Issue, if one was justified:**
- **Pull request:**
- **Verification evidence and outcome:**

Correction-cycle accounting is shared across QA and Independent Code Review for the originating implementation Issue. All findings raised against the same submitted revision belong to the same correction cycle; do not count a separate cycle for each finding or reviewer.

The maximum is three correction cycles. If required findings remain unresolved after the third cycle, stop and escalate the evidence, history, and available options to the Product Owner. Do not start a fourth cycle or expand scope automatically.

---

## Workflow Reminders

- Normally record findings directly in the originating implementation Issue. This template is primarily for a finding that justifies a separate, independently tracked Issue.
- Create a separate correction Issue only when the correction is substantial enough to warrant its own scope, acceptance criteria, ownership, automation-managed Issue Status tracking, and coordination. AI-SDT never sets Issue Status or closes/reopens the Issue.
- Link a separate correction Issue to the originating implementation Issue. Preserve the finding and its disposition in the originating Issue as well.
- Reviewers identify findings and recommend dispositions; the Product Owner makes decisions requiring Product Owner judgment. A disposition in this template does not replace Plan Approval or Implementation Auth Issue Fields.
- Severity does not automatically determine disposition or authorization.
- A finding or reviewer recommendation does not authorize a correction or scope expansion.
- When a separate correction Issue is created, it requires its own current published plan, Plan Approval = Approved, and Implementation Auth = Authorized before implementation begins. Delivery Auth must independently be Authorized for delivery actions. Authorization of the originating Issue does not authorize the separate Issue. Agents read but never modify these fields.
- Use the `qa` or `independent-review` label to identify the review gate when tracking a finding as a separate Issue. Use `needs-product-owner` when a Product Owner decision is pending.
- Keep QA and Independent Code Review as separate, independent gates. One gate cannot substitute for the other when both are required.
- Do not silently discard findings. Record their evidence, disposition, rationale, and resolution or remaining impact.
