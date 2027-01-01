# Grocery List PWA — Product Profile

- **Profile purpose:** Discover the authoritative product knowledge and current delivery context for the Product Owner agent.
- **Profile status:** Initial index; verify referenced records and their current status on each relevant invocation.

## Product identity

- **Product:** Grocery List PWA
- **Product type:** Local-first grocery shopping Progressive Web App.
- **Current integration:** Product Owner agent and Skills are initially hosted in this repository's local AI-SDT implementation.
- **Context boundary:** One Product Owner invocation operates on this product only. Do not load or infer facts from another product.

## Authoritative product knowledge

| Subject | Source | Use |
|---|---|---|
| Product requirements and expected behavior | `docs/product/requirements.md` | Product scope and behavior. Read its document status; it currently identifies itself as pending review. |
| Approved product decisions and deferrals | `docs/product/decisions.md` | Product behavior decisions, rationale, superseded choices, and deferrals. |
| Roadmap and milestone sequencing | `docs/product/roadmap.md` | Currently defines the MVP implementation sequence, milestone boundaries, and completion criteria. Do not assume it is a comprehensive long-range product strategy roadmap. |
| User experience and interaction behavior | `docs/design/user-experience.md` | UX principles, screens, interactions, and user flows. |
| Architecture and data model | `docs/architecture/` | Technical architecture and domain model; use the relevant documents for the question at hand. |
| Technical decisions | `docs/architecture/technical-decisions.md` | Approved technical decisions and their history. |
| Milestone detail | `docs/milestones/` | Authoritative milestone objectives, scope, dependencies, and completion criteria. |
| Product Owner workflow state | `docs/product/product-owner-state.md` | Active lifecycle activity, last verified checkpoint, outstanding work, blockers/open decisions, and pointers to authoritative records. Use only for meaningful unfinished or awaiting-decision work; it is a navigation aid, not a replacement for source records. |
| Operational delivery state | GitHub Issues, GitHub Project, PRs, commits, and checks | Current ownership, authorization, progress, implementation, and delivery evidence. |

## Onboarding and source-of-truth rules

1. Read this Profile as an index, then load only the sources relevant to the current task.
2. Verify that referenced files still exist and inspect their current status and content before relying on them.
3. Distinguish approved requirements and decisions from pending-review documents, proposals, assumptions, implementation behavior, and historical records.
4. Use repository and GitHub state to verify current delivery status. Do not infer progress from this Profile.
5. If sources conflict, report the conflict and the authority of each source. Do not silently choose one.
6. Do not invent or retroactively declare a product vision, target audience, product objective, or strategic decision. Identify gaps and discuss whether establishing a dedicated vision record would be useful.
7. This Profile is a navigation aid. Do not duplicate the content of referenced authoritative records here.
8. Update this Profile only when the authoritative source map or product identity changes; ordinary product decisions belong in their designated records.
9. Use the Product Owner workflow-state record to resume meaningful unfinished product-management work. Verify every referenced source and current approval before acting; do not treat the state record as authorization.
