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
| Product requirements and expected behavior | `docs/product/requirements.md` | Product scope and behavior. Read its document status; it currently identifies itself as pending review. Verify its current status before treating its contents as approved. |
| Approved product decisions and deferrals | `docs/product/decisions.md` | Product behavior decisions, rationale, superseded choices, and deferrals. Distinguish approved decisions from proposals and unresolved items. |
| Roadmap and milestone sequencing | `docs/product/roadmap.md` | Currently defines the MVP implementation sequence, milestone boundaries, and completion criteria. Do not assume it is a comprehensive long-range product strategy roadmap. |
| User experience and interaction behavior | `docs/design/user-experience.md` | UX principles, screens, interactions, and user flows. |
| Architecture and data model | `docs/architecture/` | Technical architecture and domain model; use the relevant documents for the question at hand. |
| Technical decisions | `docs/architecture/technical-decisions.md` | Approved technical decisions and their history. |
| Product Owner milestone planning and product work-item plans | `docs/planning/` | Designated location for durable Product Owner planning records. No `docs/planning/` directory or such records currently exist; create the record when the first applicable planning activity is undertaken. Records will contain the milestone definition and, when developed, the separately versioned product work-item plan and its approval/publication history. Do not infer historical approvals from legacy milestone documents. |
| Existing Milestone 1 implementation plan | `docs/milestones/milestone-1.md` | Approved engineering implementation-planning baseline. Use it for its stated implementation-planning purpose; it is not a PO-133 milestone definition, a PO-134 product work-item plan, or evidence of those approvals or publication authorization. |
| Product Owner workflow state | `docs/product/product-owner-state.md` | Active lifecycle activity, last verified checkpoint, outstanding work, blockers/open decisions, and pointers to authoritative records. Use only for meaningful unfinished or awaiting-decision work; it is a navigation aid, not a replacement for source records or authorization. |
| Operational delivery state | The product's established delivery system; for this repository, GitHub Issues, GitHub Project, PRs, commits, and checks | Current ownership, authorization, progress, implementation, and delivery evidence. Reconcile operational records with planning records and actual implementation evidence. |

## Onboarding and source-of-truth rules

1. Read this Profile as an index, then load only the sources relevant to the current task.
2. Verify that referenced files still exist and inspect their current status and content before relying on them. Do not assume that a listed source is complete, approved, or current merely because it appears here.
3. Distinguish approved requirements and decisions from pending-review documents, proposals, assumptions, implementation behavior, and historical records.
4. Use repository and the product's established delivery-system state to verify current delivery status. For this repository, inspect relevant GitHub Issues, Project data, PRs, commits, and checks. Do not infer progress from this Profile or a workflow-state summary.
5. If sources conflict, report the conflict and the authority and currency of each source. Do not silently choose one or treat operational status as proof that a product decision or approval occurred.
6. Do not invent or retroactively declare a product vision, target audience, product objective, or strategic decision. Identify gaps and discuss whether establishing a dedicated vision record would be useful.
7. This Profile is a navigation aid. Do not duplicate the content of referenced authoritative records here.
8. Update this Profile only when the authoritative source map, product identity, or relevant integration changes; ordinary product decisions belong in their designated records.
9. Use the Product Owner workflow-state record to resume meaningful unfinished product-management work. Verify every referenced source and current approval before acting; do not treat the state record as approval or authorization.
10. Keep approval and authorization boundaries distinct. In particular, milestone-definition approval, product work-item plan approval, publication authorization, engineering Plan Approval, Implementation Auth, and Delivery Auth are separate. Verify the applicable approval or authorization at its authoritative source before taking the corresponding action.
11. For this repository, GitHub Milestones and Issues are the operational publication mechanism. Do not assume this mechanism applies to other products or create an alternative delivery system without an established basis.
12. Product Owner repository-document edits are planning/documentation work, not permission to create branches, stage, commit, push, or open PRs. Coordinate repository-document delivery through the Engineering Manager.
