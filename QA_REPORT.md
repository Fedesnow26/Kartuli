# Kartuli QA report

## Phase 0 verification

| Check | Result | Evidence |
|---|---|---|
| Project brief is readable | Passed | The uploaded `Pasted text.txt` contains the requirements, implementation phases, and approval gate. |
| Repository baseline is readable | Passed | `git rev-parse --short HEAD` returned `1a66173`. `git ls-files` listed only `README.md` before planning edits. |
| Source archive integrity and inventory | Passed | Python `zipfile.testzip()` passed. The archive contains the 52-week CEFR plan and three vocabulary CSVs. All four members decoded as strict UTF-8 with optional BOM handling. |
| Source vocabulary structure | Passed | Strict CSV parsing found 100 rows each for nouns, verbs, and adjectives. Each file has the expected four headers, no blank fields or malformed row widths, unique headwords within the file, and the expected part-of-speech value. All 300 rows include a Mkhedruli headword with parenthesized transliteration and a bilingual example separated by an em dash. |
| Application import and full linguistic review | Unrun at Phase 0 | Structural checks established the source inventory. App import, source-to-output reconciliation, and linguistic review require their own evidence. See [Content validation](CONTENT_VALIDATION.md). |
| Application build, behavioral tests, and browser audit | Unrun at Phase 0 | The baseline had no package manifest, application, or test runner. |

## MVP verification

| Check | Result | Evidence |
|---|---|---|
| Reproducible content import | Passed | `python3 scripts/import-content.py --check` passed against the checked-in source files and the uploaded source ZIP. The generated vocabulary has 300 stable entry IDs and preserves all source fields. The roadmap structures 12 months, 13 source week outlines, and four detailed packets. An archive with an altered noun translation was rejected before writing outputs. |
| Course, scheduling and progress tests | Passed | `npm test` passed 11 tests. Eight cover due boundaries, recall evidence, stale revisions, streaks, backup validation, serialized updates, and fallback rollback behavior. Three cover links between ten lessons and their exercises, all 20 passages and comprehension items, and reachable endings for both roles in all ten conversations. |
| Lockfile install and production build | Passed | A clean `npm ci` succeeded in a temporary directory using the lockfile. TypeScript validation and the Vite production build succeeded. The generated service worker precaches 18 static files. |
| Chromium production flows | Passed | `npm run test:e2e` passed 13 Playwright scenarios in headless Chromium 156. The suite covers dashboard navigation and route focus, ten-stage lesson completion and resume, vocabulary and review, branching and role reversal, timed reading records, contextual grammar review, recording and permission fallback, backup errors and restore, narrow layout, and saving progress while offline. |
| Recording privacy smoke check | Passed | A synthetic microphone session produced a local Blob recording, supported playback and deletion, and saved speaking self-assessment. No external requests were observed in that check. |
| Theme palette contrast | Passed | Calculated contrast for 14 token pairs across light and dark. Text pairs met 4.5:1 and control or focus pairs met 3:1. This covers the checked palette pairs. |
| Responsive route sweep | Passed | A Chromium sweep loaded 15 routes at 320, 390, and 1440 CSS pixels without horizontal overflow or page exceptions. Desktop and mobile dashboard screenshots were inspected. |
| Service worker update and subpath | Passed | A simulated production update at `/kartuli/` was applied through Settings. The refreshed app retained IndexedDB settings and opened the lazy Vocabulary route offline. |
| Physical devices and broader browser checks | Pending | The tested browser was desktop Chromium, including mobile-width emulation. Physical iPhone and Android installation, Firefox, WebKit and manual screen-reader checks remain pending. |
| Native-speaker review | Pending | Structural checks, editorial inspection, and course fixture tests cannot establish native-speaker review. See [Content validation](CONTENT_VALIDATION.md). |

## Functional MVP acceptance

This matrix defines full acceptance scope. The verification record above shows checks exercised in this build. Record future runs against the tested revision, content, browser or device, and fresh or migrated learner profile.

| Feature | Acceptance check |
|---|---|
| Home and navigation | A fresh learner can start conversational study immediately and reach every primary section from desktop or mobile. A returning learner resumes an in-progress lesson and sees due reviews and an accurate goal and streak. Test direct navigation, browser history, refresh, empty progress, and a broken route. |
| Learn and placement | Verify 10 authored conversational lessons, each with a communicative outcome and all 10 lesson stages. Use placement to skip familiar skills and confirm the optional alphabet module stays accessible. Finish a lesson, resume mid-lesson after a refresh, and revisit a completed lesson without double-counting progress. |
| Vocabulary and CSV import | Match every supplied source row to a stable entry and reconcile counts by file against the stated target of 300. Compare Georgian, translations, and sentence fields byte-for-byte where text is preserved verbatim. Check UTF-8, BOM and line-ending handling, quoted commas and newlines, missing fields, duplicates, malformed rows, provenance, and deterministic reimport. Search using Georgian, transliteration, and English. Test part-of-speech, status, topic and level filters, favorites, and flashcards in both directions. |
| Lesson and answer feedback | For each implemented exercise family, test canonical answers, explicitly allowed alternatives, common errors and useful Georgian and English feedback, blank answers, whitespace, Unicode normalization, and punctuation rules as applicable. Preserve distinctions that change Georgian meaning. Check that free production exposes a reference and records self-assessment without awarding an automatic correctness score. |
| Conversation Studio | Verify 10 scenarios and traverse every reachable branch. Test guided, independent, and challenge assistance, eligible alternative replies, role reversal, feedback, and summaries. Check that early exits and reloads leave a coherent state and that scripted guidance is identified as scripted. |
| Reading Lab | Verify 20 authored passages with comprehension items. Test timed and untimed reading, interrupted timing, repeated reading, adjustable type, glosses, translation settings, and tracking difficult words. Use a known word count and elapsed time to check words per minute. Include a fast attempt with low comprehension and check that it stays outside personal records. |
| Grammar Lab | For each published topic, verify examples, marked grammatical elements, common mistakes, practice, and assessment. Test visual labels in monochrome and screen-reader output. Verify the supported verb tables and sentence builders with known valid and invalid forms. |
| Speaking Studio | Test permission granted, permission denied, unavailable or busy devices, unsupported recording, successful playback, and deletion. Check cleanup of microphone tracks and playback resources. Observe network traffic while recording and replaying. Check audio-unavailable lesson completion and ensure any checklist score is labeled as self-assessed. |
| Review and personalization | Use controlled times to check Again, Hard, Good, and Easy, queue ordering, due boundaries, manually reset mastery, time zone and daylight transitions, and failed-answer rescheduling. Verify familiarity and mastery require actual retrieval. Change weaknesses and study duration, then compare the generated study plan with persisted data. |
| Progress and goals | Supply known study data and check weekly and monthly aggregation, vocabulary retention, completed lessons, reading and comprehension records, attempts, streaks, and achievements. Verify zero-data states and correct labels for measured and self-assessed results. Retain valid historical results when a study day is missed. |
| Settings and backup | Save and reload audio, accessibility, transliteration, and study preferences. Round-trip a populated progress export in a clean profile. Test unsupported versions, duplicate records, invalid references, oversized inputs, repeated imports, and interruption or write failure. Confirm rejected imports preserve existing data and show the reason. |

## Expanded exercise coverage

Group regression fixtures by interaction so every enabled exercise type has a valid answer, invalid answer, and feedback or completion case.

- Typed and recall exercises cover both translation directions, fill-in-the-blank, missing endings, conjugation, declension, comparison, timed recall, error correction, and sentence transformation.
- Selection and arrangement exercises cover multiple choice, sentence ordering, word and definition matching, dialogue completion, conversation response selection, comprehension, and register distinctions. Check keyboard operation and a touch interaction for each arrangement control.
- Open production and reading aloud use reference answers or a self-assessment rubric. Check revealed guidance and progress on completion, including operation without microphone access.

## Browser and release checks

| Area | Release evidence |
|---|---|
| Production build | Run installation from the lockfile, type checking, content validation, unit tests, and browser smoke tests against the production static build. Record failures, skips, and runner exit status. |
| Device coverage | Exercise Chromium, Firefox, and WebKit desktop. Test core study and recording flows on actual iPhone Safari and Android Chrome before claiming device support. Verify tablet and narrow layouts, zoom, touch targets, rotation, mobile keyboard behavior, and Georgian text rendering. Record simulator coverage separately. |
| Accessibility | Verify keyboard-only study from navigation through feedback and review. Check visible focus, focus movement after navigation and dialogs, screen-reader controls and feedback, contrast in both themes, reduced motion, and text zoom. Scan representative desktop and mobile screens with an automated accessibility checker and record manual results. |
| Offline and install | Use a production build on a secure origin. Verify first online load and content caching, offline reload and direct route entry, persistence while offline, reconnection, service worker update, and reinstall where supported. Confirm Settings identifies when a first download is still needed. Verify manifest and icons, and check that behavior remains useful on browsers that offer no install prompt. |
| Local reliability and privacy | Verify progress across browser restarts and upgrades. Exercise denied storage, quota failure, and browser data clearing. Inspect the built app and network traffic for secrets, tracking, paid API dependencies, or unintended recording transfers. Test an offline session with optional integrations disabled. |
| Content integrity | Run schema, stable-ID, reference, answer, and conversation branch checks. Account for all original rows, keep generated and source content distinguishable, and record linguistic review states. Resolve errors that teach incorrect usage before release. Label content pending native-speaker review and keep CEFR-aligned progress separate from certification. |

## Approval and completion gates

1. The learner approved the product specification and visual direction before implementation.
2. The MVP passes all applicable acceptance checks and reconciles the 10 lessons, 20 readings, 10 scenarios, and supplied vocabulary. Record lower actual counts or unavailable material as open scope.
3. Before release, capture the production build and test results, resolve defects that cause data loss, break core learning flows, or make unsupported claims, and record browser, optional audio, localization, and review limitations.
4. Public deployment requires explicit approval. Prepare and verify the static artifact separately from publication.
