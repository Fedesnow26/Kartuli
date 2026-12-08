# Kartuli project instructions

Kartuli is a text-first, local-first Georgian learning PWA. Read PRODUCT_SPEC.md and ROADMAP.md for scope and current approval gates. During Phase 0, deliver specifications and source audits. Begin app implementation after the user approves the product scope and visual direction. Obtain separate approval before public deployment, paid resources, sensitive integrations or destructive operations.

- Use the existing isolated checkout. Create a Git worktree only when the user requests one. Preserve user changes and scope edits to the project.
- Treat supplied Georgian files as source data. Preserve their UTF-8 text and provenance. Keep source, curated corrections and new material distinct. Only claim native-speaker review when a review record exists.
- Design around communicative outcomes and active retrieval. Offer optional alphabet support, adjustable transliteration, realistic dialogue and a text fallback. Use self-assessment for responses the app cannot grade accurately.
- Keep the core static and local. Use deterministic exercises, versioned data, safe backups and a deliberately scoped offline cache. Store practice recordings locally and request microphone permission only after a learner action. Keep secrets and personal data out of source, fixtures and logs.
- Follow DESIGN_SYSTEM.md. Prioritize Georgian legibility, keyboard operation, assistive technology, reduced motion, responsive layouts and meaningful feedback.
- Update the relevant product, content, design and QA documentation with substantive changes. Run checks that exercise the actual learner path and record real outcomes, devices and limitations.
