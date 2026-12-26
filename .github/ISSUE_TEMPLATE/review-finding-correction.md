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

Select a severity and explain why it is appropriate. Severity describes the impact of the finding; it does not decide its disposition.

- [ ] Low
- [ ] Medium
- [ ] High
- [ ] Critical

Rationale:

## Reviewer Recommendation

State the recommended disposition and explain the reasoning. This is a recommendation, not authorization.

- [ ] Authorize correction
- [ ] Accept as-is
- [ ] Defer
- [ ] Reject recommendation
- [ ] Needs further investigation

Recommendation and rationale:

## Product Owner Disposition

Complete this section when Product Owner judgment is required. Leave it pending rather than assuming a decision.

- [ ] Authorize correction
- [ ] Accept as-is
- [ ] Defer
- [ ] Reject recommendation
- [ ] Needs further investigation

Decision rationale:

Decision date / reference, if useful:

## Correction Tracking

Complete when a correction is authorized or otherwise required.

- Correction cycle: [1, 2, or 3]
- Authorized correction / follow-up:
- Related correction Issue, if one was justified:
- Pull request:
- Verification evidence and outcome:

The maximum is three correction cycles. If the finding remains unresolved after the third cycle, escalate it to the Product Owner. Do not start a fourth cycle or expand scope automatically.

---

## Workflow reminders

- Reviewers identify findings and recommend dispositions; the Product Owner makes the decision.
- Severity does not automatically determine disposition.
- A finding or reviewer recommendation does not authorize a correction or scope expansion.
- Normally record findings in the originating implementation Issue. Create a separate correction Issue only when the correction is substantial enough to need its own scope, acceptance criteria, status, and pull request.
- Use the `qa` or `independent-review` label to identify the review gate when tracking the finding as a separate Issue. Use `needs-product-owner` when a Product Owner decision is pending.
- Keep QA and Independent Code Review as separate, independent gates.
