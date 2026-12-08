# Kartuli architecture

Kartuli is a static, local-first PWA. The core workflow will use bundled Georgian content and browser capabilities. The initial architecture has no server, accounts, telemetry, runtime AI calls, or paid dependencies.

## Application layers

| Layer | Responsibility |
| --- | --- |
| React, TypeScript, Vite | Responsive application, hash navigation, and static build with a configurable base path |
| Semantic CSS and accessible React primitives | Shared tokens and components for navigation, lesson steps, forms, and feedback |
| Content build pipeline | Parse UTF-8 source files, preserve provenance, validate the content graph, and emit versioned static JSON |
| Learning domain | Pure functions for answer scoring, review scheduling, reading metrics, placement, and daily activity selection |
| `ProgressRepository` | Async IndexedDB access for learning state, migrations, durable transactions, and backup import/export |
| Platform integrations | Service worker, manifest, device speech when supported, and user-initiated microphone recording |

Use the existing project checkout. Route views share the same content IDs and progress repository. Each feature can read through a common repository interface, and exercises return typed outcomes the repository can persist. Tooling should stay small. A schema validator and build-time CSV parser are justified by the ingestion and backup requirements. Add animation or component dependencies only where the design calls for capabilities the browser primitives do not provide.

## Content delivery and offline use

Convert and validate content at build time. Bundle core content alongside the application and use stable content IDs across releases. Local changes in progress go to IndexedDB, independently of app and content caches. The functional MVP ships its core study content for offline use after one successful online load and completed caching. Optional reference audio can use separately managed caches and an explicit download action once reviewed assets exist.

Generate the service worker precache manifest from the exact production build so that hashes, assets, fonts, and required JSON stay in sync. Scope the worker and manifest to the deployed base path. Use versioned caches and asset URLs, and provide a reload prompt when an update is ready. Allow in-progress activities to finish before activating the update. Keep assets available to clients still using the prior build until they have reloaded or closed. A failed cache install leaves the working release available. Settings can show when core content is ready offline and report cache failures. Progress export remains available offline.

Hash navigation keeps direct links and reloads portable across static hosts. Use HTTPS for deployed service workers, installation, and microphone support. Browsers can evict data, and storage is origin-scoped. The interface should explain the effect of browser clearing, private browsing, and moving to another URL. Ask for persistent storage when supported after the learner establishes progress, and offer an export regardless of the result.

## State and recovery

Use IndexedDB for settings, lesson resumes, submissions, review schedules, study events, and progress summaries derived from events. Recordings use in-memory Blob URLs in the current speaking tab. Persist attempt and review updates transactionally, with a unique event ID for each submitted answer. A repeated request with the same event ID returns the existing result. Check the exercise or review revision on writes to prevent a stale tab from recording a second rating against the same card state. Timestamp events using UTC and capture a study date for reporting and cross-session metrics.

Keep the learner’s ongoing activity in memory until its next checkpoint, and persist the checkpoint with any associated progress in one transaction. Reload restores the last saved step. Request a refresh from other open tabs after a successful transaction when cross-tab messaging is available. If writes fail, keep the current activity available in memory, surface that it is unsaved, and provide/export the available state as supported. A success message follows a committed transaction.

Validate backups before writing any data. Teach the learner how to export the current profile, show what an import would replace, and make replacement a single transaction. Recordings are stored and deleted locally and remain outside the standard progress backup. Use `[content ID, direction]` or another scoped compound key to keep independent flashcard retrieval directions separate. Preserve progress against retired content IDs for export and history. Apply only explicit content migration aliases, and exclude unresolved IDs from active queues.

## Review scheduling proposal

Use one deterministic scheduling function. Given a previous schedule, rating, and timestamp, it computes the new schedule. Compute overdue cards by UTC timestamp and sort first by due time and then by review ID. Keep review counts and difficulty with each target, and preserve the rating and source of each review event. An unsuccessfully answered lesson exercise can enqueue its linked vocabulary or grammar targets immediately. Merely viewing content does not generate a retrieval success.

The initial rule set is simple enough to explain and test. Days below are elapsed periods of 24 hours. Durations use fixed units so the same inputs always produce the same result. Record the scheduling rule version for reproducibility.

| Rating | Interval | Streak and difficulty |
| --- | --- | --- |
| Again | 10 minutes | Reset the qualifying success streak and increase difficulty by 1 |
| Hard | 1 day when new, otherwise 1.2 × the prior interval in days, rounded up | Keep the qualifying streak unchanged and increase difficulty by 1 |
| Good | 2 days when new, otherwise 2 × the prior interval in days, rounded up | Add a qualifying success and keep difficulty unchanged |
| Easy | 4 days when new, otherwise 3 × the prior interval in days, rounded up | Add a qualifying success and decrease difficulty by 1 |

Start difficulty at 3 and clamp it to 1–5. Clamp day intervals to 180 days. For a previous interval under a day, treat it as new when computing a day-based interval. Qualifying successes are Good or Easy ratings after an unaided recall attempt, with a maximum of one counted per study date. Record whether the learner used a hint or saw the answer before attempting recall. Again is a lapse and resets qualifying evidence. Hard records effort. For the proposed Retained status, require at least three qualifying successes since the last lapse on distinct dates, including a success at least seven elapsed days after the previous review of the target in that direction. Compare actual review timestamps. The curriculum can tune these thresholds after observing learner experience. Learner overrides are stored separately and shown as manual. Automatic calculations and the event record remain available after an override. Resetting a schedule affects future review and mastery, with historic attempts retained.

For exact automatic exercise scoring, track correct and incorrect answers as such. For open-ended prompts and flashcards, track learner judgments separately. Progress can show both without presenting manual ratings as objectively scored accuracy.

## Personalization

Build a daily plan from unfinished lessons, due reviews, and available activities at the learner’s level. Offer 10, 20, 30, 45, and 60 minute plans. Give the first slot to a small batch of due work when available and use remaining time for a lesson and rotating reading, speaking, grammar, or conversation practice. Estimate duration from activity metadata. Let the learner substitute or skip activities, and show concrete outcomes per activity. Use due availability, previous errors, and recent activity to choose deterministic recommendations. Keep older review items visible if a plan cannot cover them.

Study sessions drive consistency metrics. Correct and incorrect scored attempts drive accuracy, with separate self-assessment counts. Calculate reading WPM from passage word count and elapsed time. Store comprehension alongside it. The proposed speed record requires an independent attempt with at least 80% comprehension on three or more questions and compares passages of similar difficulty and length. Store a timing anomaly marker when an interrupted timer makes a measurement unrepresentative.

## Speech and privacy

- Use browser speech synthesis only after a learner presses play, and select an available local Georgian `ka` voice. Device support varies. Offer Georgian text, translation, and silence-compatible practice whenever no usable voice is available.
- Wrap `getUserMedia` and `MediaRecorder` with capability checks, a visible timer, stop/discard controls, and local playback. Start permission requests only after an explicit recording action. Stop media tracks on completion, cancellation, and navigation. Offer local playback and deletion. Release recordings when the learner leaves the exercise.
- A future reference audio pass can generate approved clips once, following a check of Georgian speech coverage, terms, redistribution rights, pronunciation, file size, and cost. Bundle or serve the approved assets as static files. No API key belongs in the application or in version control.
- Cloud speech free tiers still require accounts and have changing terms. A separately approved evaluation would verify limits and hard stops before any integration. Local model options require device and language quality testing. Do not assign pronunciation scores from transcription confidence. Use reference comparison and self-assessment for speaking feedback.

Render curated and user-supplied values as text. Use strict schemas and bounded imports. Browser storage gives origin isolation, with no encryption claim. Sensitive recordings and backups stay under the learner’s control. Any future synchronization or paid integration would need separate approval.
