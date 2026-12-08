# Kartuli frontend plan

The frontend is a static React and TypeScript application built with Vite. Its default path takes a learner who already reads Mkhedruli from the home screen into conversational Georgian practice. Alphabet help and placement are optional and available from Learn.

The MVP lesson runner serves ten stages from authored course content. It saves the stage and item on each Continue action, records the associated exercise attempt in the same update, and schedules missed scored exercises for review. In-progress responses and unsaved feedback last for the current page session. Current exercise renderers cover multiple choice, typed recall, word ordering, and open production with a self-check. Conversation Studio uses authored branching paths with both speaker perspectives, Guided, Independent, and Challenge modes, and a persisted completion event. The full exercise inventory and content-revision migration remain part of the expansion plan.

## Application structure

Use hash-based routes so direct links and refreshes work on static hosts without server rewrites. The launch shell contains navigation, the route title, a skip link, and status for connectivity or storage when relevant. The focused lesson shell contains the lesson objective, stage progress, and a clear way back to Learn. Preserve each session's checkpoint on committed learner actions so refreshes and exits allow resumption.

| Route | Screen and primary action |
|---|---|
| `#/` | Home with Continue, today's study plan, and links to due review, reading, and speaking |
| `#/learn` | Course map, unit outcomes, and progress. Links to optional `#/placement` and `#/learn/alphabet` |
| `#/learn/lessons/:lessonId` | Resume or start the selected lesson |
| `#/practice` | Vocabulary and studio entry points |
| `#/vocabulary` | Search and filter the lexical catalog. Open an entry or start flashcards in either direction |
| `#/conversation/:scenarioId?` | Browse scenarios or start a branching conversation with a selected mode and role |
| `#/reading/:passageId?` | Browse passages, read or reread a selection, answer comprehension questions, and view the result |
| `#/grammar/:topicId?` | Browse or practice a grammar topic with examples, tables, and sentence construction |
| `#/speaking/:promptId?` | Browse or run a speaking challenge with optional local recording |
| `#/review` | Start a due review, switch flashcard direction, and rate retrieval |
| `#/progress` | Review recorded evidence and switch between weekly and monthly views |
| `#/settings` | Adjust learning, accessibility, transliteration, audio, backup, and offline preferences |

Use Home, Learn, Practice, Review, and Progress as navigation anchors with direct routes into each studio. Settings is available from the shell. Keep study actions predictable across viewports. Restore focus to the prior control when dialogs close. Place focus on the new page heading after user-driven navigation and move it to the next exercise prompt only after an explicit Continue action. Unavailable content and stale links get a recovery link to the relevant catalog.

### Boundaries

- **Application shell.** Navigation, page layout, learner preferences, and error boundaries. Apply design-system tokens through CSS custom properties with Tailwind utilities and accessible primitives. Use Lucide icons with visible labels or accessible names.
- **Feature views.** Group screens by workflow. Share controls for Georgian text, glosses, feedback, exercise prompts, and study controls. Keep domain actions inside the owning feature and use ordinary React state for transient presentation.
- **Content repository.** Resolve bundled, validated JSON by stable ID. Keep content and author-authored feedback outside React components. Expose read models for route loaders and study sessions.
- **Learning engine.** Choose exercises and transitions with pure functions. Exercise renderers receive the typed prompt, submission state, and callbacks. They never calculate review intervals or write directly to storage.
- **Progress repository.** Use the async IndexedDB boundary for session checkpoints, attempts, preferences, reviews, and measurements. Await committed writes before presenting a completion or import confirmation. Surface recoverable errors and preserve the current response for retry.
- **Platform services.** Audio, recording, and offline caching have feature-detected adapters. Use the same lesson content whether the browser supports these capabilities or not.

The route owns IDs and deep links. The session owns exercise progress. Settings control transliteration, appearance, and reading presentation. Keep those responsibilities separate from the small amount of UI state held by individual controls. Prefer design token transitions over a motion dependency for the first milestone. Use a motion library if the approved interactions benefit from coordinated transitions.

## Lesson runner

An ordered lesson definition connects the learning objective to ten stages. Each stage references content and stable exercise instances. The course can sequence alternate items within a stage while keeping scoring and resumption deterministic.

| Stage | Learner interaction | Evidence recorded |
|---|---|---|
| 1. Context | Read a situation and select Start | Session checkpoint |
| 2. Vocabulary | Explore 8–15 words and expressions with examples | Exposure and explicitly marked difficulty |
| 3. Dialogue | Follow a transcript with speaker labels and optional glosses | Stage completion |
| 4. Grammar discovery | Inspect a recurring pattern and compare examples | Stage completion |
| 5. Guided practice | Complete constrained prompts with feedback | First submissions, hints, corrections |
| 6. Active production | Type a sentence or construct it from available tokens | Accepted answer or self-assessment |
| 7. Conversation | Work through a scenario seeded from the lesson | Completed turns, choices, and practiced objective |
| 8. Speaking | Use a read-aloud or situational prompt and assess it against a checklist | Optional self-assessment and speaking completion |
| 9. Assessment | Retrieve vocabulary and independently apply the target pattern | Item outcomes, separated by skill and hint use |
| 10. Review | See the learning outcome and due items created by the session | References to scheduled concepts and completion |

Keep the current stage, exercise instance, attempt revision, and feedback state in the checkpoint. Bind a resumed session to its content revision. If an update removes an item the learner was working on, keep committed evidence and guide the learner to the next valid stage or restart the lesson. Distinguish exposure, completion, measured correctness, and self-assessment in the analytics.

A submission moves from drafting to submitted feedback, then to the next item or an explicit retry. Commit the first result and its checkpoint atomically. Use a stable attempt ID so retrying a failed write or activating a button twice cannot create duplicate practice or review records. Continuing from feedback advances the checkpoint independently. Hints, answer reveal, and guided retries can support learning while the original recall outcome remains available.

## Exercise contracts and feedback

Use a discriminated TypeScript union validated against the content schema during the build. Every exercise has a stable ID, linked concept IDs, prompt and locale, feedback explanation, and optional progressive hints. Variant-specific data defines the input shape and accepted answers. Grading returns an outcome, feedback references, and a comparison payload the UI can present in text. Keep model-answer exercises and self-assessment independent from scored variants.

| Renderer and submission | Exercise mappings | Grading and feedback |
|---|---|---|
| Short text or named blanks | Translation, missing endings, dialogue completion, conjugation, declension, comparison, and error correction | Match only authored answer variants or explicitly specified rules. Explain the target word, ending, or form |
| Single selection | Multiple choice, comprehension, and formal or informal expression choice | Compare stable choice IDs. Provide choice-specific feedback where supplied |
| Token ordering | Sentence builder and controlled sentence transformation | Compare token-ID sequences with accepted orders. Display a complete natural order and point to the target construction |
| Matching | Vocabulary, definitions, and form-to-function pairs | Compare pairs by ID and identify mismatches in text |
| Open production | Personal responses, free writing, reading aloud, and speaking | Reveal examples after submission or an explicit reveal action. Ask the learner to assess the intended message and target features against a rubric |
| Timed wrapper | Vocabulary recall and repeated fluency tasks | Measure elapsed active task time. Use the nested renderer for correctness and keep timing as separate evidence |

Normalize strings to Unicode NFC, trim outer whitespace, and collapse repeated spaces. Accept optional punctuation or English case folding only where the item permits it. Preserve Georgian characters and distinctions in transliteration. For assessments targeting Mkhedruli, explain the expected script and provide keyboard guidance. Treat unsupported Georgian paraphrases as candidates for model comparison, with the original authored scoring outcome visible where score matters. Conjugation exercises use authored forms with context and agreement, so answers can be checked against a specific meaning and speaker.

After each answer, show the outcome, the relevant Georgian model, and a plain-language explanation of the target construction. Point to a specific phrase or slot only where the authored rule or structured answer supports that diagnosis. For all other free forms, put the original response and examples side by side with a self-check. Allow the learner to retry or mark a concept difficult. Use text labels and emphasis alongside color for every feedback state. Add graded practice types in order of curricular need and validate each renderer with at least one known correct, incorrect, alternate, and empty submission.

## Studio interactions

- **Conversation.** Render a labeled scripted exchange. The scenario schema selects valid branches, turn goals, authored language cues, and the counterpart's replies. Guided mode includes glosses, hints, and suggested responses. Independent mode starts with a productive prompt and hides supports behind intentional actions. Challenge mode adds authored complications and delays the gloss until feedback. Role reversal uses separately authored speaker variants. Offer it when present. The summary records the practiced goal, branches taken, and vocabulary to review.
- **Reading.** The learner starts and stops the timer with controls. Pause active timing when the document becomes hidden. Count words using one documented tokenization method per passage version. Keep attempts distinct, show words per minute alongside comprehension, and update the comprehension-qualified personal record only when the passage's validated criterion is met. Gloss taps can be offered as candidates for difficult-word review.
- **Grammar.** Render structured examples, a mobile-friendly conjugation table with associated headings, and guided construction. Accessible text explicitly names each highlight such as person marker, preverb, or ending. Reuse typed exercises for retrieval and supply dialogue examples for transfer.
- **Speaking.** Recording starts only from the learner's action. Show the live recording state and Stop, Play, and Delete controls. Stop media tracks after completion and on exit. Keep recordings in memory by default with an explicit optional local-save action if approved. If permission, MediaRecorder, or a reference voice is unavailable, the prompt and rubric still work. Only use a locally available Georgian system voice or bundled audio for the offline practice path.
- **Vocabulary and review.** Filter and search by Georgian, English, or displayed transliteration. Show grammatical characteristics and source verification. Review shows a prompt, answer reveal, and Again, Hard, Good, and Easy ratings with the next interval available. Saved actions are deduplicated and reflected in due counts. Catalog browsing never increases retrieval mastery.
- **Progress and settings.** Derive real visualizations from committed evidence, with values accessible as text and honest empty states. Distinguish timed, graded, and self-assessed results. Show the effects of accessibility and transliteration settings immediately. Validate backup content and allow a preview before any replacement of existing progress.

## Accessibility and performance

Test Mkhedruli rendering, set `lang="ka"` on Georgian passages and prompts, and set English as the document language. Bundle approved Georgian and Latin font subsets with system fallbacks. Keep Georgian text eligible for zoom and line wrapping. Use text-level emphasis plus labels for Georgian grammar. Announce progress, feedback, and timer milestones in polite live regions.

Give drag interactions keyboard and touch alternatives such as Select, Move earlier, and Move later. Support click-to-pair for matching. Use semantic forms, radio groups, and field-level errors. Deliberate reading timing requires no timed answer submission and can run untimed. Keep focus visible, respect reduced motion, and expose every action through keyboard controls. At narrow widths, avoid fixed exercise heights. Use sufficiently large targets and keep controls reachable above browser safe areas and the virtual keyboard. Avoid relying on hover or swipe.

Lazy-load studio bundles and read content assets per feature. Include lazy chunks and core content in the offline precache. Keep illustration and optional audio payloads independent of initial rendering. Validate on a phone-width viewport, desktop, zoomed layout, keyboard-only navigation, and reduced motion. Check Georgian script shaping through actual rendering and use automated accessibility checks alongside manual focus and announcement review.

## PWA and offline UX

Build an app manifest with a consistent scope and start URL, standalone display, app icons, and theme colors based on the design system. Set the build base so static subpath deployment remains possible. Use a build-time generated service-worker precache for the versioned app shell, core content, fonts, and lazy chunks. Treat optional audio as a separately cached resource with a clear storage control. Fetch and cache only known same-origin assets.

First-load offline availability begins after the core precache successfully installs. Surface an honest Offline ready status after confirmation. The installed app should support opening a new study session, reading, completing a lesson, and recording progress without a network connection. A connection banner should appear only when it affects a feature. Restrict service-worker registration to the production build. Check the first visit, reload offline, offline hard navigation through hash routes, and returning online in a real browser context.

When a new version is waiting, allow the learner to finish or explicitly checkpoint the current action before accepting an update. Activate the new cache only after its complete precache succeeds. Keep an existing page and its assets usable until reload so content and application versions stay aligned. Coordinate content version changes with the repository. Cache removal and progress deletion are separate controls. Explain device-local storage and backup options when storage persistence is unavailable or quota is exceeded. If install support is absent, browser use remains available. Offer installation according to the device's actual browser affordances.

## Integration order and acceptance

1. Establish tokens, reusable semantics, routes, and content and progress adapters against the approved design. Confirm every route resolves and renders at phone and desktop sizes.
2. Wire one complete vertical slice from lesson entry through assessment and review scheduling to recorded progress. Verify lost connections, storage write failures, revisiting feedback, and resuming after reload.
3. Add vocabulary search, practice studios, placement, and preferences on those contracts. Wire real content, verify expected evidence per feature, and check accessible feedback and keyboard alternatives as each renderer lands.
4. Validate static production build and offline startup with core content, then exercise install, cache updates, and operation during missing capabilities. Review the project QA matrix before signing off a milestone.

The [QA report](QA_REPORT.md) records the current browser and device verification for these workflows.
