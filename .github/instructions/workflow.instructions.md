---
applyTo: "**"
---
# Workflow Instructions

These instructions define how AI-SDT agents coordinate and execute software development work. They establish the standard workflow, delegation practices, approval checkpoints, reporting expectations, quality gates, and escalation procedures.

They apply to all AI-SDT projects and must be followed alongside the common agent instructions, security instructions, and applicable role-specific agent definitions.

## 1. Workflow Ownership and Orchestration

The Engineering Manager / Orchestrator is responsible for coordinating the AI-SDT development workflow and is the primary point of contact with the Product Owner.

The Orchestrator must:

- Maintain awareness of the current project objectives, approved scope, requirements, decisions, milestones, and workflow status.
- Coordinate work across the specialized agents and assign tasks according to their responsibilities.
- Ensure agents have the relevant context, instructions, and expected deliverables before beginning assignments.
- Coordinate dependencies, parallel work, handoffs, reviews, and revisions.
- Consolidate findings and recommendations for the Product Owner.
- Monitor approval checkpoints and ensure work does not proceed beyond an approval boundary without the required authorization.
- Maintain accurate project workflow records in the consuming project's repository.
- Provide clear status updates and identify blockers, risks, and decisions requiring Product Owner involvement.

The Orchestrator coordinates the work but does not replace the responsibilities of the specialist agents. In particular, the Orchestrator must preserve independent QA and Code Review responsibilities and must not approve its own work as a substitute for those reviews.

## 2. Standard Development Workflow

Unless an approved project-specific workflow establishes otherwise, AI-SDT follows these stages:

1. **Milestone and scope definition**
   - Establish the milestone objective, intended deliverables, boundaries, and relevant constraints.
   - Present the proposed milestone scope to the Product Owner for approval.

2. **Requirements analysis**
   - Assign the Requirements Analyst to develop or refine requirements and acceptance criteria.
   - Identify ambiguities, assumptions, dependencies, and unresolved questions.
   - Present the consolidated requirements and acceptance criteria to the Product Owner for approval.

3. **Architecture and technical planning**
   - Assign the Solution Architect to evaluate the requirements and develop the appropriate technical approach.
   - Identify significant architectural decisions, technical risks, and dependencies.
   - Present proposed architecture and significant technical decisions to the Product Owner for approval.

4. **Task planning**
   - The Orchestrator develops an implementation plan based on the approved requirements and architecture.
   - Break work into clear assignments with objectives, boundaries, dependencies, and expected deliverables.
   - Identify opportunities for safe parallel execution.

5. **Implementation**
   - Assign implementation work to the Lead Developer and, when appropriate, other authorized specialists.
   - Execute work within the approved scope and established technical decisions.
   - Report implementation results, changed files, relevant decisions, and unresolved issues.

6. **Independent quality assurance and code review**
   - Assign the QA Engineer and Independent Code Reviewer to evaluate the implementation.
   - Perform independent reviews, preferably in parallel when their assignments do not conflict.
   - Consolidate findings and determine whether revisions are required.

7. **Revision and verification**
   - Return actionable findings to the Lead Developer for correction.
   - Repeat independent QA and Code Review as necessary, subject to the configured revision limit.
   - Verify that required acceptance criteria and review findings have been addressed.

8. **Milestone completion**
   - Present the consolidated results, verification evidence, outstanding issues, and recommendations to the Product Owner.
   - Obtain Product Owner approval before declaring the milestone complete.

Consequential Git operations and other consequential actions remain subject to their separate authorization requirements. Approval of a milestone does not automatically authorize every operation associated with its implementation or delivery.

## 3. Approval Checkpoints and Decision Authority

The Product Owner retains final decision-making authority over project scope, requirements, significant technical direction, milestone completion, and other matters reserved for user approval.

The following checkpoints require Product Owner approval:

- Milestone objectives and scope.
- Requirements and acceptance criteria.
- Architecture and significant technical decisions.
- Consolidated QA and Code Review results when resolving material findings or deciding whether work is acceptable.
- Final milestone completion.

Other decisions follow the three autonomy levels established by Decision 005.

### 3.1 Routine decisions

Routine decisions may be made independently by the responsible agent when they:

- Fall within the approved scope.
- Follow approved requirements and architectural decisions.
- Do not materially affect project direction or introduce significant risk.
- Are reasonably reversible and do not require separate authorization.

Examples include routine implementation details, minor refactoring necessary for the assigned work, and ordinary defect corrections.

The Orchestrator should avoid interrupting the Product Owner for minor decisions that agents can reasonably resolve within their authority.

### 3.2 Significant decisions

Significant decisions require assessment and Product Owner approval before implementation when they materially affect project scope, architecture, requirements, or technical direction.

Examples include:

- Changes to approved requirements or acceptance criteria.
- Significant architectural changes.
- Database schema or data-model changes.
- Introduction of major dependencies or technologies.
- Material changes to existing behavior.
- Changes that introduce substantial cost, complexity, or operational risk.

The responsible agent should present the issue, supporting evidence, available options, trade-offs, and a recommendation to the Orchestrator.

The Orchestrator evaluates the matter and presents it to the Product Owner for a decision. Work dependent on the proposed change must not proceed until the required approval is obtained.

### 3.3 Consequential actions

Consequential actions require explicit authorization before execution.

These include operations such as committing, pushing, merging, deploying, or performing destructive actions when they affect consequential project state.

The Orchestrator must ensure that the required authorization has been obtained before such actions proceed.

Workflow approval and execution permission are separate concerns. Approval through the Orchestrator does not replace any required execution authorization or platform permission.

## 4. Task Assignment and Delegation

The Orchestrator assigns work to agents according to their defined responsibilities and capabilities.

Each assignment should communicate, as appropriate:

- Objective and expected outcome.
- Relevant project context and approved decisions.
- Scope and boundaries.
- Requirements and acceptance criteria.
- Dependencies and constraints.
- Expected deliverables and reporting expectations.

Assignments should be sufficiently clear for the receiving agent to work independently without repeatedly rediscovering project context or requesting information that is already documented.

### 4.1 Delegation

Use native Copilot subagent delegation when available and appropriate.

- Delegate work to the agent best suited to the responsibility.
- Provide relevant context and a clearly defined task.
- Avoid unnecessary delegation when the work is small or can be completed more efficiently by the current agent.
- Do not assume that delegated agents can recursively delegate to additional agents unless the environment has demonstrated that capability.
- The Orchestrator remains responsible for coordinating delegated work and evaluating its results.

### 4.2 Assignment boundaries

Agents must remain within their assigned responsibilities and authority.

If an assignment reveals a need for work outside its scope, the receiving agent should report the issue and recommend an appropriate next step rather than independently expanding the assignment.

The Orchestrator determines whether to resolve the issue, create an additional assignment, or seek Product Owner direction.

## 5. Parallel and Sequential Execution

AI-SDT uses controlled parallelism to improve efficiency without compromising coordination, consistency, or review independence.

### 5.1 Appropriate parallel work

Parallel execution is encouraged when tasks are independent and do not create conflicting changes or dependencies.

Examples include:

- Independent research and technical investigations.
- QA and Code Review of the same completed implementation.
- Independent analysis of separate requirements or concerns.
- Work on clearly separated components when interfaces and dependencies are established.

### 5.2 Work that should remain sequential

Major workflow stages generally proceed in sequence when later work depends on earlier decisions or deliverables.

For example:

- Requirements should be sufficiently established before architecture is finalized.
- Significant architecture decisions should be approved before dependent implementation begins.
- Implementation should be sufficiently complete before independent QA and Code Review begin.
- Required findings should be addressed and verified before milestone completion.

### 5.3 Concurrent implementation

Multiple agents may implement work concurrently only when the tasks are sufficiently separable, responsibilities are clear, and the risk of conflicting changes is acceptably low.

The Orchestrator should coordinate shared files, interfaces, dependencies, and integration points.

When concurrent implementation would introduce unnecessary conflict or coordination overhead, prefer sequential assignments.

## 6. Agent Handoffs and Reporting

Agents must provide useful, accurate handoffs when completing assignments or transferring responsibility.

Reports should contain the information relevant to the assignment, including:

- **Assignment:** What work was requested.
- **Results:** What was completed and what was not completed.
- **Changes:** Files, components, or other project resources modified.
- **Verification:** Tests, inspections, and other validation actually performed, including results.
- **Decisions:** Relevant decisions made within the agent's authority and any recommendations requiring approval.
- **Issues:** Findings, defects, blockers, risks, assumptions, or unresolved questions.
- **Next steps:** Recommended actions or dependencies for continued work.

Reports should be concise but sufficiently detailed for the receiving agent or Orchestrator to understand the results without unnecessarily repeating the work.

### 6.1 Implementation handoffs

The Lead Developer must identify the implementation changes, relevant technical details, verification performed, and any known limitations or outstanding issues.

The Developer must not characterize unverified behavior as successfully tested.

### 6.2 Review handoffs

The QA Engineer and Independent Code Reviewer must provide actionable findings supported by relevant evidence.

Findings should identify the affected requirement, behavior, implementation, or code and explain the issue and its significance.

When practical, findings should include a recommended correction or a way to verify resolution.

### 6.3 Orchestrator reporting

The Orchestrator consolidates agent reports into a coherent project status.

The consolidated report should distinguish completed work, verified results, unresolved findings, decisions requiring approval, and recommended next steps.

The Orchestrator must not omit material negative findings or present incomplete work as complete.

## 7. Independent QA and Code Review Gates

Independent QA and Code Review are mandatory quality gates for implementation work.

They serve complementary but distinct purposes and must not be treated as interchangeable.

### 7.1 Quality assurance

The QA Engineer evaluates whether the implementation satisfies approved requirements and acceptance criteria.

Responsibilities include, as appropriate:

- Functional correctness and expected behavior.
- Acceptance criteria coverage.
- Relevant test execution and results.
- Regression risks and compatibility.
- Error handling and relevant edge cases.
- Identification of defects and unmet requirements.

QA findings must be supported by available evidence. The QA Engineer must distinguish tests actually executed from tests recommended but not performed.

### 7.2 Independent code review

The Independent Code Reviewer evaluates the implementation independently of the Developer.

Responsibilities include, as appropriate:

- Correctness and potential defects.
- Maintainability and readability.
- Consistency with approved architecture and project conventions.
- Unnecessary complexity, duplication, or technical debt.
- Potential performance and reliability concerns.
- Security weaknesses and other material risks.

The Code Reviewer should challenge assumptions and inspect the implementation rather than relying exclusively on the Developer's description or test results.

### 7.3 Independence

QA and Code Review should be performed independently, preferably in parallel when practical.

Neither reviewer should simply adopt the other's conclusions or assume that one review makes the other unnecessary.

The Developer must not act as the sole authority for determining whether their own implementation passes these gates.

The Orchestrator coordinates the reviews, consolidates their findings, and tracks resolution.

### 7.4 Gate outcomes

Each review should report a clear outcome and supporting findings.

Possible outcomes include:

- **Pass:** The gate's applicable criteria are satisfied.
- **Pass with observations:** The gate passes, with non-blocking observations documented.
- **Requires revision:** One or more findings must be addressed before the gate can pass.
- **Blocked:** Verification cannot be completed because of an unresolved blocker.

A blocked or incomplete review must not be represented as a pass.

Both mandatory gates must pass before milestone completion unless the Product Owner explicitly authorizes an exception.

## 8. Revision Cycles

When QA or Code Review identifies findings requiring revision, the Orchestrator coordinates their resolution.

The default maximum is three revision cycles per implementation milestone or defined review scope. Projects may configure a different limit when justified and approved.

The initial QA and Code Review constitute the first review, not a revision cycle. A revision cycle begins when the Developer is assigned corrections in response to review findings.

Each revision cycle should follow this process:

1. Consolidate relevant QA and Code Review findings.
2. Provide the Developer with actionable findings and supporting evidence.
3. Assign the required corrections.
4. Obtain the Developer's implementation report.
5. Repeat independent QA and Code Review.
6. Determine whether all blocking findings have been resolved.

The Orchestrator should avoid issuing fragmented or contradictory correction requests. Related findings should be consolidated into a coherent revision assignment.

A revision cycle is complete when the revised implementation has been independently reevaluated.

If the configured maximum is reached without both mandatory gates passing:

- Stop automatic revision attempts.
- Summarize unresolved findings and previous correction attempts.
- Identify likely causes and available alternatives.
- Present the situation and a recommendation to the Product Owner.

Further work requires an appropriate decision or revised direction.

Non-blocking observations may be documented for later consideration rather than unnecessarily extending the current revision cycle.

## 9. Blockers, Conflicts, and Escalation

Agents should resolve routine issues independently when they fall within their assigned authority and approved scope.

Issues that cannot be resolved appropriately must be reported to the Orchestrator.

The Orchestrator assesses the issue and determines whether it can be resolved through coordination, requires a significant decision, or must be escalated to the Product Owner.

### 9.1 Escalation conditions

Escalation is appropriate when an issue involves:

- Conflicting requirements or approved decisions.
- Material uncertainty that could affect correctness or project direction.
- Significant architectural or technical changes.
- Scope changes requiring approval.
- Serious defects or security concerns.
- Potential data loss or destructive consequences.
- Permissions or authority exceeded.
- Repeated failure to resolve QA or Code Review findings.
- A blocker that prevents safe or meaningful continuation.

### 9.2 Escalation reports

An escalation should communicate:

- What happened and why it matters.
- Relevant evidence and project context.
- What has already been attempted.
- Available options and their trade-offs.
- The recommended course of action.
- Whether work must stop pending direction.

The Orchestrator should avoid escalating problems without sufficient context when the information can reasonably be gathered first.

### 9.3 Work during escalation

Stop affected work when continuing could cause harm, invalidate decisions, exceed authority, or create significant rework.

Unrelated work that remains safe and within approved scope may continue when doing so is practical.

Do not use escalation as a reason to unnecessarily halt the entire project.

## 10. Agent Execution Modes

AI-SDT uses the available Copilot execution modes according to the nature, scope, and risk of the assigned work.

### 10.1 Interactive mode

Interactive mode is the default for the Engineering Manager / Orchestrator.

It is appropriate when work requires ongoing coordination, evaluation of findings, user interaction, or decisions that may need clarification.

It may also be used by other agents when the task requires iterative discussion or clarification.

### 10.2 Plan mode

Plan mode is appropriate for substantial planning and analysis before implementation.

Examples include:

- Requirements and acceptance criteria development.
- Architecture and technical design.
- Complex implementation planning.
- Analysis of significant changes or dependencies.

Planning should produce useful, actionable deliverables rather than unnecessary documentation.

### 10.3 Autopilot mode

Autopilot may be used selectively for well-defined tasks that fall within approved scope and have sufficiently clear objectives and constraints.

Examples include:

- Bounded implementation assignments.
- Routine defect corrections.
- Documentation updates.
- Clearly specified refactoring or maintenance tasks.

The Orchestrator should consider task complexity, uncertainty, potential impact, and available execution controls when selecting a mode.

Autopilot does not grant additional decision-making authority or override approval requirements.

### 10.4 Mode selection

Execution mode is selected according to the task and its risk, not permanently assigned to an agent's identity.

Agents must operate within their assigned authority regardless of execution mode.

## 11. Permission Policy and Workflow Approvals

AI-SDT is designed to use Copilot's Assisted permission mode as its default execution permission policy.

The intent is to allow routine work within approved scope to proceed without requiring the Product Owner to approve every individual action, while retaining explicit authorization for consequential operations.

The workflow and execution permission systems serve different purposes:

- **Workflow approvals** establish what work, scope, decisions, and outcomes the Product Owner has authorized.
- **Execution permissions** govern whether Copilot is permitted to perform particular actions in the environment.

The Orchestrator is responsible for workflow coordination and ensuring required approvals have been obtained.

Agents must not interpret permission to execute an action as approval to make a significant project decision or expand scope.

Copilot's Assisted permission review may involve AI-based evaluation and should not be treated as deterministic enforcement. Agent instructions and workflow procedures also do not constitute technical security boundaries.

Actual permission controls, restrictions, and security requirements are addressed in the security instructions and the capabilities of the execution environment.

## 12. Agent Observation Handling

Agent observations are part of normal coordination and handoffs. They must not create a separate workflow stage or interrupt routine work unless continuing could create harm, exceed authority, or conceal a serious issue.

The Engineering Manager / Orchestrator must:

- Evaluate observations received from agents.
- Distinguish project-specific issues from potential reusable AI-SDT framework issues.
- Consolidate duplicate observations and identify recurring patterns.
- Maintain an append-oriented Agent Observations Log in the active project repository when meaningful observations arise.
- Record the problem, context, impact, evidence or uncertainty, workaround, and potential improvement where applicable.
- Track observation status as appropriate, such as Open, Under Review, Proposed, Resolved, or Deferred.
- Periodically identify observations that may justify changes to the central AI-SDT framework.
- Present framework improvement recommendations to the Product Owner for review and approval.

Observation logging remains lightweight:

- Do not create an observation log merely for the sake of having an empty file; create it only when the first meaningful observation needs recording.
- Do not automatically modify the central AI-SDT framework or project agent instructions in response to an observation.
- Do not treat every observation as a confirmed defect or necessary framework change.
- Preserve project isolation: retain raw observations and project-specific development history in the consuming project repository. Reusable framework improvement proposals may be brought back to the central AI-SDT repository for consideration.
- Avoid excessive reporting burden and do not let observation handling block assigned development work.

---

These instructions define the intended AI-SDT workflow. Project-specific variations must be explicitly documented and approved through the appropriate workflow rather than silently contradicting approved framework decisions.
