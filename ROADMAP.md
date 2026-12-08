# Implementation roadmap

| Milestone | Work and exit criteria |
| --- | --- |
| 0 · Specification and source audit | Review the 52-week plan and the three UTF-8 vocabulary tables. Inventory source issues, define the learning workflow, technical boundaries, design and validation strategy. Obtain user approval of product scope and visual direction. |
| 1 · Design and content foundation | Establish bilingual type, design tokens, responsive navigation and lesson templates. Review Home, one lesson flow and Conversation at narrow and wide sizes. Implement schema validation and a repeatable, lossless source import with a separate curated overlay. Add project-scoped roles and reusable skills if supported by the runtime. |
| 2 · Vertical slice | Deliver Home → A1 lesson → scenario → review using shared study primitives. Validate semantic navigation, reload persistence, due scheduling, safe backup/restore and offline across a reload. Clear schema, performance and accessibility blockers before increasing content volume. |
| 3 · Functional MVP | Complete all ten conversational lessons, twenty readings, ten scenarios and baseline grammar. Import all 300 source rows. Deliver vocabulary discovery/flashcards, optional placement, reading and speaking, review, progress, and settings. Record missing or provisional content visibly. |
| 4 · Learning depth and audio exploration | Expand typed production, transformations, and noun/verb interactions. Assess Georgian device voices and licensed, reusable reference audio. Evaluate local speech tooling separately. Keep every activity usable with audio disabled. |
| 5 · Curriculum expansion | Add validated A2–B2 units, longer readings, register and listening material, and assessments. Track facilitated and independent evidence separately. Plan C1/C2 only after substantive B2 coverage. |
| 6 · Release QA | Verify deterministic and stateful behavior, device/browser limits, keyboard and screen-reader access, content integrity, privacy, backups, offline upgrades and production builds. Publish actual outcomes in the QA report. |
| 7 · Deployment | Verify static packaging, service worker scope, host configuration and export instructions. Request separate publishing approval. Confirm the deployment works only after an authorized smoke test. |

## Phase 0 checklist

- [x] Read the source archive, verify its structure and inventory the content gaps.
- [x] Define the product scope, design direction, teaching methodology, architecture and acceptance criteria.
- [x] Approve the product scope and visual direction.
- [x] Implement the design foundation and versioned source import.
- [x] Implement the A1 MVP and add production QA checks.
- [ ] Review Georgian content, run release tests and obtain separate publishing approval.

## Project agent tooling

Keep permanent instructions in AGENTS.md. At the design and content foundation milestone, verify whether the project runtime supports `.codex/agents/` and reusable skills. Set up independent design, Georgian content, curriculum, frontend, systems, and QA roles where supported. Add the `georgian-language-tutor`, `georgian-content-validator`, `language-learning-design`, `premium-education-ui`, `spaced-repetition-engine`, and `application-quality-assurance` skills. Define each skill’s inputs, workflow, output contract, validation and common mistakes. Verify the runtime discovers the files before relying on them.

## Decisions to revisit at a gate

- The MVP uses semantic CSS tokens and shared responsive styles. Revisit framework dependencies only when a component needs them.
- Launch with text-first scripted conversations and optional local recording. Treat listen-and-respond targets as pending until licensed or contributed reference audio is reviewed and tested.
- Set quality thresholds through assessment design. Keep the time budget flexible enough for delayed retrieval and review weeks, and distinguish roadmap coverage from proficiency evidence.
- Consider a backend only if a later approved feature needs cross-device sync. Reassess storage, privacy, free-tier constraints and migration before adding one.
