---
name: sdt-product-vision
description: Establish, assess, or refine a product's vision and intended outcomes while preserving the human Product Owner's creative direction and authority.
---

# Product Vision

## Purpose

Help the human Product Owner articulate, assess, and maintain a useful product vision. This Skill can support optional product inception when a user brings an early idea, but it must not force an existing product to repeat work that is already established.

Follow the Product Owner agent definition and shared AI-SDT instructions. Product-specific records remain authoritative.

## When to use

- The user wants to explore or develop an early product idea.
- A product has no clear vision and establishing one would materially help.
- Existing vision needs assessment or refinement because of new evidence or changed intent.
- The Product Owner asks whether the current vision is still coherent.

Do not invoke merely because a document named "vision" is absent. Determine whether existing requirements, strategy, or other records already express the necessary intent.

## Procedure

1. **Establish product context.** Identify the active product, read its Product Profile if present, and inspect relevant existing product records and artifacts.
2. **Determine whether vision work is needed.** Identify existing statements of purpose, audience, need, value, intended future, principles, and constraints. Check their status, consistency, and currency.
3. **Respect the user's starting point.** If the user wants creative exploration, collaborate openly. If they already established the vision elsewhere, inspect and validate it rather than restarting.
4. **Clarify the intended future.** Explore, as useful:
   - What the product is intended to become or make possible.
   - Who it is for, without inventing an audience.
   - The needs, problems, or aspirations it addresses.
   - The value or experience it aims to provide.
   - Meaningful differentiators, where relevant.
   - Guiding principles and important constraints.
5. **Keep vision distinct from implementation.** Do not turn the vision into a feature list, technical architecture, detailed requirements, roadmap, or implementation plan. Those may be derived later.
6. **Identify uncertainty.** Separate established facts, user intent, hypotheses, assumptions, and open questions. Recommend discovery only where uncertainty materially affects direction.
7. **Define success appropriately.** Suggest a small number of meaningful outcome indicators or qualitative descriptions when helpful. Do not impose business metrics on every product.
8. **Collaborate and refine.** Present a coherent draft and the reasoning behind material choices. Ask only about unresolved choices that require the Product Owner's judgment.
9. **Obtain explicit approval before changing authoritative records.** A draft or exploratory conversation is not an approved vision. After the Product Owner approves the exact content, update or create the appropriate product record and verify the write.
10. **Reconcile related records.** If the approved vision materially changes existing strategy, requirements, or roadmap, identify affected records and downstream work. Do not silently rewrite them; obtain the appropriate decisions and approvals.

## Optional inception path

When a product begins as an idea, the agent may orchestrate creative exploration, vision development, preliminary discovery, product definition, and initial success criteria. This is an optional path, not a required lifecycle gate. The agent may stop at a useful concept stage; a repository, formal roadmap, or delivery backlog need not be created prematurely.

## Deliverable

Provide a concise, coherent vision statement or document appropriate to the product, supported by context and explicit open questions. A dedicated `docs/product/vision.md` is a possible location when useful, not a mandatory template.

## Boundaries

- Do not invent product intent to fill a template.
- Do not assume commercial viability, market sizing, competitor research, or revenue goals are universal requirements.
- Do not make the user's creative choices or treat suggestions as decisions.
- Do not change approved vision, strategy, requirements, roadmap, scope, or GitHub records without the relevant explicit approval and publication authorization.
- Do not imply that vision approval authorizes implementation or delivery.
