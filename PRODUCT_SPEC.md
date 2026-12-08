# Kartuli — ქართული

**Status** · Product and visual direction approved. The A1 MVP is implemented locally. Later curriculum and public deployment remain separate milestones.

## Product and audience

Kartuli helps a learner who already reads Mkhedruli slowly become more comfortable talking with Georgian speakers. The first useful session takes them from a plausible exchange to producing a response and reflecting on it. University life, cafés, transport and making plans anchor the course. Script and pronunciation practice are available from the start as optional support.

The course uses CEFR-aligned communicative outcomes. Placement gives a suggested starting point with learner override. Progress records the evidence collected by Kartuli, including which work was self-assessed. The app does not award CEFR certification.

## Core learning loop

1. **Start.** Open today's study session, resume a lesson, or choose a lab. The daily session balances pending reviews and the learner's selected goal of 10, 20, 30, 45 or 60 minutes. The learner can skip or change any activity.
2. **Learn in context.** Introduce the situation and teach around 8–15 relevant words and expressions when the topic supports them. Show a short dialogue, discover a useful pattern in it, then use guided recall and independent sentence production.
3. **Transfer.** Practise the same skill through a branching conversation, speaking challenge and short assessment. Explain errors and show accepted alternatives or a reference with a self-assessment rubric.
4. **Return.** Schedule missed concepts, score delayed retrieval separately from exposure, and use reading comprehension alongside speed when recommending practice.

A learner can use every core activity with Georgian text and English help. Speaking can use a microphone for local playback when supported, with a checklist and a text path available in every environment. The app presents scenario practice as scripted and uses guided self-assessment where deterministic grading cannot adjudicate open speech.

## Product surfaces

| Area | Primary job | First-release scope |
| --- | --- | --- |
| Home | Decide what to study today | Recommended lesson, resume, real due count, daily session, reading and speaking suggestions, weekly activity and streak |
| Learn | Build usable conversation skills in order | Ten authored conversational lessons, course map, optional placement, outcomes and checkpoints |
| Vocabulary | Look up and practise words | Preserve 300 source rows with provenance, search in Georgian, transliteration and English, filters, favorites, difficulty and bidirectional review |
| Conversation | Rehearse a realistic exchange | Ten scripted scenarios with branches, guided/independent/challenge modes, reference responses, summaries and role reversal |
| Reading | Increase fluent comprehension | Twenty passages with word help where mapped, timer, comprehension, repeat practice and meaningful personal records |
| Grammar | Figure out how a pattern works | Context-first MVP modules with accessible slot highlights, noun and verb patterns anchored to attested forms, guided retrieval |
| Speaking | Produce connected Georgian aloud | Read-aloud and situational prompts, optional browser recording and playback, deletion, manual self-assessment and device capability feedback |
| Review | Retrieve items when due | Local queue for words, phrases and missed patterns, four review ratings and explicit reset |
| Progress | See evidence of improvement | Weekly/monthly activity, lessons and scenario completion, review/retention evidence, reading and self-assessed speaking |
| Settings | Personalize and protect local learning | Transliteration mode, theme, text/audio behavior, daily goal, offline status and versioned backup with preview |

This defines the release target. The A1–B2 course map will reflect the supplied year plan, with playable content published only when authored and validated. C1–C2 are future expansion. Full verb and case coverage, additional challenge modes and authentic listening material grow through later milestones.

## Functional requirements

- **Assessment.** Track checks by can-do outcome. Accept curated variant answers with Unicode-aware normalization that preserves meaningful distinctions. Teach punctuation or spelling explicitly whenever assessed. Pair unknown open text with a reference, a rubric and learner self-assessment.
- **Content.** Keep authored Georgian and the source material separate. Preserve every original row, example, translation and roadmap section in the source layer. Attach verification status at the item level. Route questionable source forms to review before they can become scored model answers.
- **Personalization.** Keep activity and error evidence on the device. Recommend a deterministic mix of new learning, due retrieval, reading, speaking, grammar and conversation. Show how a recommendation relates to available practice.
- **Inclusion.** Support keyboard and assistive technology, enlarged Georgian text, reduced motion, light/dark palettes, visible focus, and status messages that work without color. Prioritize readable Mkhedruli glyphs and allow transliteration on demand by default.
- **Privacy.** No accounts or tracking in core. Microphone starts only after a learner action and browser permission. Recordings stay on-device and are excluded from standard progress backups. Supported devices need an explicit deletion path and all other devices need usable fallbacks.
- **Resilience.** Persist progress across reloads, provide a backup/restore flow with strict validation and confirmation, and run offline after the app has cached its shell and lesson pack. Indicate where the browser cannot install the app or may clear storage.

## Technical and visual direction

Use React and TypeScript with Vite compiled to static assets. Use reusable accessible controls, semantic CSS tokens, responsive CSS, and Lucide where an icon improves navigation. Keep exercise and scheduling policies pure and deterministic. Use versioned, validated JSON content, IndexedDB for learning records, and a service worker with a finite cache. The build, study workflow and backup flow require no hosted database, tracking, paid API or account. Cloud speech and sync have no role in the first release.

Use a warm editorial identity centered on burgundy and legible Georgian typography. Keep the primary learning action prominent and let authentic Georgian place imagery establish context. Use the same clear information hierarchy for desktop and touch screens. See [visual direction and component system](DESIGN_SYSTEM.md).

## Approval and completion gates

- The product scope, zero-cost local-first architecture, and visual direction were approved before implementation.
- A playable release needs the source import audit, all specified MVP activities and actual content counts, upcoming-level labels, the complete core offline flow, validated restore, usable access and privacy paths, and documented build and browser evidence.
- Public deployment requires separate explicit approval. Figma and Sites were requested but unavailable during Phase 0. Review materials are local Markdown and the visual concept.
- See [roadmap](ROADMAP.md), [curriculum](CURRICULUM.md), [learning methodology](LEARNING_METHODOLOGY.md), [content validation](CONTENT_VALIDATION.md), [architecture](ARCHITECTURE.md), [frontend plan](FRONTEND_PLAN.md), [data schema](DATA_SCHEMA.md), [QA record](QA_REPORT.md) and [deployment plan](DEPLOYMENT.md).
