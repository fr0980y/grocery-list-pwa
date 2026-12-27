<!-- Use the conventional-commit title format. By default, the PR title should match its commit title. -->

## Summary

Describe the outcome and the material changes included in this pull request. Keep the summary aligned with the approved Issue scope.

## Testing and Verification

List only checks that were actually run and report their observed results. Remove checks that do not apply.

- [ ] Focused tests: [result]
- [ ] Full test suite: [result]
- [ ] Lint: [result]
- [ ] TypeScript type-check: [result]
- [ ] Production build: [result]
- [ ] `git diff --check`: [result]
- [ ] Other relevant verification: [result or not applicable with rationale]

## Review

- QA: [outcome and evidence, or not applicable with rationale]
- Independent Code Review: [outcome and evidence, or not applicable with rationale]
- Correction cycles: [count, or not applicable]
- Blocking findings: [none, or list with current disposition]
- Non-blocking observations: [none, or list with disposition]

<!-- Include the closing reference only when merging this PR should close the linked implementation Issue. -->
Closes #[issue number]