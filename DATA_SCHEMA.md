# Kartuli data schema

Kartuli keeps source, authored content, browser storage, backup files, and scheduling rules separate. The MVP implementation is in the source importer, the typed course files, and the progress repository. The tables also describe contracts for planned content expansion. The content build emits UTF-8 JSON. Application logic reads stable IDs and forms through typed interfaces. Validate all source files and interchange formats at their trust boundaries.

## Source inventory and import

The supplied `georgian_learning_all.zip` contains `georgian_cefr_plan.md` and the adjective, noun, and verb CSVs in `georgian_vocab/`. Each CSV contains 100 records with the same four columns. Preserve and ingest the source in the design and content foundation milestone, then validate the full MVP corpus in the MVP milestone. [CONTENT_VALIDATION.md](CONTENT_VALIDATION.md)

| CSV column | Conversion |
| --- | --- |
| `word` | Preserve cell verbatim. Split its final parenthesized transliteration from the Georgian headword into distinct fields. |
| `translation` | Preserve the English gloss, including punctuation and alternatives. Create explicit practice answers during review. |
| `example_sentence` | Preserve the cell verbatim. Split at the first literal ` — ` into Georgian and English fields. Report ambiguous or incomplete pairs. |
| `part_of_speech` | Validate the expected `adjective`, `noun`, or `verb` value. |

An initial structural audit found the expected count and format across all three files. The audit established parseability. A separate linguistic review will determine practice eligibility.

1. Parse CSV as UTF-8 with optional BOM, standard quoting, and embedded newline support. Report malformed records, invalid UTF-8, unknown headers, and blank or invalid values with source file and record number. Parse ZIP entries from the expected inventory if archive intake is automated. Reject entries with unsafe paths and apply compressed and uncompressed size limits.
2. Retain the original markdown and CSV fields with archive filename, archive digest, internal path, and one-based record or section locator. The supplied year plan frames 52 weeks, gives individual titles for Weeks 1–13, and develops Weeks 1–4 in detail. Map the source sections and ranges into a proposed 52-slot curriculum with stable week IDs. Point source-backed portions to their exact sections or ranges, and mark gaps filled by the project as authored. Keep all source text available when app-facing lessons adapt its sequence or explanations.
3. Assign immutable entry IDs through a checked-in ID mapping, seeded from the initial source and record location. Maintain ID mappings explicitly as source revisions reorder or split rows. Detect normalized spelling collisions and retain distinct senses or grammatical forms pending editorial review. Keep raw source text alongside app-facing revisions.
4. Store editorial changes separately with source references, change rationale, and review state. Review the source and derived content independently. A row is retained even when a particular translation or example is awaiting correction or excluded from grading.
5. Produce content and verification manifests plus counts and an import report before rebuilding. The foundation milestone accounts for all 300 vocabulary rows and preserves every supplied roadmap section. The 52 planned curriculum slots carry explicit provenance according to the coverage in step 2. At MVP sign-off, validate playable lessons, readings, and scenarios against the resulting content graph and verification requirements. Additional CSVs use the same schema with their own source ID and review queue. Additional JSON lessons declare a schema version and pass graph validation before bundling.

## Content records

All addressable entities carry an opaque stable `id`. Localized examples or corrections that change answer meaning increment `contentRevision`. Use `provided`, `adapted`, or `authored` provenance. A provided or adapted portion requires a source reference identifying `sourceId`, `path`, and the applicable record, section, or excerpt locator. Authored portions can omit a source locator. Human review records identify what was reviewed and the revision reviewed.

| Entity | Core fields and invariants |
| --- | --- |
| `ContentManifest` | `schemaVersion`, `contentVersion`, source, file, and collection manifests, retired IDs, explicit ID aliases. Alias targets exist, and alias graphs contain no cycles. |
| `Source` | `id`, name, kind (`provided`, `authored`, or `reference`), optional archive digest, attribution and usage notes |
| `VerificationRecord` | `id`, target content ID and revision, scope, status (`source_unreviewed`, `editorially_checked`, `needs_review`, `native_reviewed`), reviewer role, date, and notes. Native review needs actual reviewer involvement. |
| `VocabularyEntry` | `id`, `contentRevision`, Georgian headword, transliteration, English gloss, part of speech, topic IDs, level, examples, grammar notes, optional pronunciation asset ID, source fields and verification refs. An example has Georgian and English text and may include transliteration. |
| `Morphology` | Discriminated optional data for nouns (plural, case forms), adjectives (comparison, opposites), and verbs (headword form, optional class, explicit screeve/person/subject/object forms, agreement and usage notes). Store forms as evidence-backed examples and keep gaps explicit. Verbal nouns cannot supply inferred conjugation answers. |
| `RoadmapWeek` | `id`, sequence number, per-section provenance and applicable source locators, level and communicative outcomes, grammar and vocabulary references, activity links, notes on changes to the supplied roadmap |
| `Unit` and `Lesson` | `id`, level, sequence, prerequisites, objective, time estimate, linked targets, ordered stage records and checkpoint references. A stage links to vocabulary, dialogue, grammar, exercise, speaking, or assessment data. |
| `Exercise` | `id`, revision, discriminated activity `kind`, prompt, optional options/tiles/pairs, scoring mode, valid answer or self-assessment refs, target IDs, feedback and applicable hints |
| `AnswerSet` | `id`, scoring mode, language and accepted variants or keyed options, normalization rule version, rationale, and optional per-answer feedback. Store answer limits explicitly. |
| `GrammarTopic` | `id`, level, explanation blocks, token annotations, examples, contrast with English, common errors and linked activities. An annotated token has a role label and Unicode-safe boundaries or is authored as a complete display token. |
| `Dialogue` | `id`, scenario, goal, roles, difficulty settings and starting node per allowed role. Nodes define speaker, utterance, optional translation/transliteration/audio, and response/transition IDs. Branch transitions specify accepted responses, feedback, and next node. Terminal nodes link summary and review targets. |
| `ReadingPassage` | `id`, level, genre, text, count under a named word-count rule, optional gloss links and translation, comprehension exercise IDs, and record eligibility threshold |
| `SpeakingPrompt` | `id`, task type, instructions, timed goal if applicable, reference text and audio IDs, and a learner self-assessment checklist |
| `Assessment` | `id`, level, objective and exercise IDs, scoring rubric and named mastery criterion, retry rules, and optional placement recommendation rules |
| `AudioAsset` | `id`, local path, language, MIME type, size, source and usage rights, corresponding text revision, approval and optional download metadata |
| `ReviewTarget` | `id`, activity kind and content reference, retrieval direction or subtype, scoring mode and lesson associations |

### Graph validation and answer behavior

Validate every ID, document reference, lesson stage, exercise payload, scoring scheme, and content revision before publishing. Report duplicate IDs, missing references, inaccessible required nodes, and branches with no way to finish. Explicit loop exits may support dialogue retries. Media references should resolve to approved build assets. Unverifiable model-generated material requires appropriate labeling and review flags.

For automatic text grading, normalize to Unicode NFC, trim, and collapse whitespace. Use a documented per-exercise policy for case and punctuation. Preserve Georgian spelling and meaningful transliteration differences, including ejective marks. If punctuation variants are equivalent for an exercise, explicitly document the normalization or list the accepted variant. Avoid transliteration as a default answer when the task measures Georgian-script production. Match only against explicit accepted text or exact structured selections. Allow multiple correct word orders if the author includes those variants. Open production uses learner self-assessment with reference answers, possible alternatives, and concrete criteria.

## Local learning records

Use one origin-scoped IndexedDB database with migration steps and transactional writes. Put progress indexes on due time, activity ID, event ID, and study date as needed.

| Record | Data |
| --- | --- |
| `Settings` | Transliteration mode, audio preference, reading text size and theme, daily goal, placement and current level choices |
| `LessonState` | Lesson ID and revision, stage/exercise resume position, state, last updated, completion timestamp when earned |
| `Attempt` | Unique event ID, activity ID/revision, target IDs, `auto` or `self` scoring, correctness or learner judgment, pre-attempt assistance, feedback ID, UTC timestamp and study date. Long typed responses stay transient by default. |
| `ReviewSchedule` | Target and direction, due and last-review UTC timestamps, interval, review/success/error counts, difficulty, qualifying unaided streak, last counted study date, qualifying seven-day retrieval evidence since the last lapse, revision, rule version, optional manual override |
| `ReviewEvent` | Event ID, target/direction, prior revision, rating, source, pre-attempt assistance (`unaided`, `hinted`, or `answer_revealed`), UTC timestamp and study date, previous review timestamp, resulting interval and rule version |
| `ReadingRun` | Passage and revision, elapsed duration, word count, comprehension score and question count, assistance, timing validity, timestamp, and lookup target IDs counted as difficulty signals |
| `StudyEvent` | Event ID, category, content ID, time, study date, duration when measurable, and optional automatic or self-assessed outcome |
| `Recording` | Optional locally saved Blob, MIME type, creation time, optional prompt ID, and duration. Metadata is kept with the clip to simplify deletion. |

Use UTC instants and ISO `YYYY-MM-DD` dates captured in the learner’s local study zone. Aggregations record the applicable metric version. Keep daily and weekly views reproducible under timezone changes without using mutable summary counters as the only evidence. Derive summaries from committed records and rebuild disposable indexes and summaries when necessary.

## Progress backup format

A Kartuli backup is UTF-8 JSON with envelope `format: "kartuli-progress"`, integer `schemaVersion`, `contentVersion`, `exportedAt`, and `payload`. The payload has named settings and progress collections from the schema above. Audio recordings stay in the local recording store. Export must work offline after the app loads. The backup may contain private learning history and remains under the learner’s control.

Before import, check a bounded file size and record counts, parse supported schema versions, migrate in memory, and validate types, field lengths, timestamps, allowed keys, uniqueness, cross-record references, numeric ranges and revision compatibility. State unsupported versions clearly. Keep unresolved legacy content IDs as historical records and surface their count. Render imported values as text. Present a local summary, offer a backup of current progress, and ask for confirmation before overwriting. Perform the chosen replacement atomically and retain saved recordings. Keep existing progress intact on unsuccessful imports. Importing the same backup twice must produce the same progress state. Automated checks should cover malformed files, migration, partial failures, larger valid archives, malicious keys, and successful round trips.
