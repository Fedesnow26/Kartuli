# Georgian content validation

## Source inventory and coverage

Phase 0 inspected the project brief and all four members of the supplied `georgian_learning_all.zip`. The archive passed CRC verification. All members decoded as strict UTF-8. Each CSV passed strict parsing with the expected header `word,translation,example_sentence,part_of_speech`. The three files contain 300 complete records. Every record has a Georgian headword with a parenthesized transliteration, an English gloss, and a Georgian example paired with its English translation using an em dash.

| Source file | Observed coverage | Phase 0 check |
| --- | --- | --- |
| `georgian_cefr_plan.md` | Four quarters, 12 monthly outlines, 13 numbered week outlines, and four detailed Week 1–4 packets | Verified 35 numbered vocabulary rows per packet, including grouped numerals, and 53 numbered examples across the four packets |
| `georgian_vocab/georgian_top100_adjectives.csv` | 100 records labelled `adjective` | Complete structural fields, no repeated headwords in this file |
| `georgian_vocab/georgian_top100_nouns.csv` | 100 records labelled `noun` | Complete structural fields, no repeated headwords in this file |
| `georgian_vocab/georgian_top100_verbs.csv` | 100 records labelled `verb` | Complete structural fields, no repeated headwords in this file |

The 300 CSV records have 295 distinct Georgian headword strings. Five occur in both the noun and verb lists with different glosses or uses: `კითხვა`, `სიმღერა`, `თამაში`, `ცხოვრება`, and `სიყვარული`. Retain all ten entries and link their related meanings where appropriate. There are 293 distinct bilingual examples. Repeated examples across files remain attached to their corresponding source records.

The roadmap gives weekly themes through Week 13 and monthly scope for the rest of the year. Author lesson-level activities within Weeks 5–13 and individual weekly sequencing for Weeks 14–52. Its fuller Week 1–4 packets give reusable examples for introductions, family, daily routines, and food. The ten complete conversational lessons, twenty reading passages, and ten branching conversations still require dialogue, exercises, feedback, and review design. The CSVs provide lexical foundations. Add topic and difficulty metadata, sense-linked forms, noun paradigms, verb valency and screeve records, and adjective comparison where appropriate. The archive contains four text files and provides no audio or redistribution terms.

The local source import now contains verbatim originals, all 300 vocabulary entries in app-facing JSON, and a structured source roadmap. Regeneration validates the source hashes and record counts. Each vocabulary entry includes the four original CSV fields and a structural source locator. The supplied year plan and its editorial notes remain available alongside the curated curriculum. [Source data and rebuild commands](source-data/README.md)

## Phase 0 editorial findings

Record numbers below count CSV data records from 1, excluding the header. These findings are an editorial triage. The archived wording stays available with its original provenance.

| Source location | Finding and follow-up |
| --- | --- |
| Nouns, record 91 | `ტანსაცმელი (tansatsmeli)` omits the ejective marker for `ტ`. The application mapping produces `tʼansatsmeli`. The remaining 299 headword transliterations matched the mapping after normalizing the source apostrophe. |
| Adjectives, records 16–17 | `თბილა` and `გრილა` teach weather predicates. Label them as related forms of `თბილი` and `გრილი` and add a plain adjective example when assessing the headword. |
| Adjectives, records 63 and 94 | Review the collocation `ეს სულელი იდეაა` with a native editor. The example `ის მარტო ცხოვრობს` exhibits adverbial `მარტო`; tag the function of the example while retaining its source category. |
| Verbs, records 16, 28, and 36 | `შემოდით` illustrates entry toward the speaker and belongs with `შემოსვლა`. `ვპასუხობ` illustrates a distinct construction from `პასუხის გაცემა`. `არ მესმის` is a useful 'I don't understand' expression; distinguish it from the `გაგება` paradigm. Preserve all examples and mark the kind of relation before generating exercises. |
| Roadmap Part 2 and Weeks 3, 11–12 | Qualify case frames by verb class and construction. Week 11 gives Class II-style movement examples; Class III activity verbs can take an ergative subject in the aorist. Restrict the Week 12 imperative rule to the stated affirmative model and review irregular, polite/plural, and negative forms separately. Mark unavailable, periphrastic, or lexeme-specific series forms when converting the monthly outlines to paradigms. |
| Roadmap Week 4 | Reconcile the animate/inanimate mnemonic for `მყავს` and `მაქვს` with the source's car example and attested vehicle usage before grading this distinction. Give the relevant noun and context for each model. |
| Roadmap Week 1 | Review `შენ ვინ ხარ?` for tone in a first introduction. Use contextual name exchange examples and cover familiar and polite forms as separate goals. |
| Roadmap Part 2 | Present modern Mkhedruli as largely phonemic. Explain common uses of Mtavruli as uppercase-style display, including headings. Keep example pacing and vocabulary totals as planning estimates. A local checkpoint measures its documented tasks and cannot issue CEFR certification. |

## Import and provenance

1. Inventory archive entries, reject unsafe paths and unsupported types, and record a checksum for each source file. Preserve the original UTF-8 bytes separately from runtime content. Validate decoding strictly and account for a byte-order mark when present.
2. Read CSVs with a CSV parser that handles quoted commas, embedded newlines, and escaped quotes. Record actual headers, row totals, empty fields, count mismatches, and apparent duplicates. Preserve original headers, field values, and record positions alongside the structured copy.
3. Give each source entry a stable ID and record its file and record position. Retain homographs, multiple senses, and differing examples. Link duplicates for editorial review. Preserve the source record when proposing an edited learner-facing version.
4. Convert the Markdown roadmap into ordered weeks with source heading references, objectives, level tags, prerequisite links, and associated lessons. Record any inferred level tags or sequencing decisions as editorial additions. Account for all week headings and reconcile every source record with either a structured record or an explicit issue in the import report.
5. Normalize learner-facing search and answer text to Unicode NFC. Retain the original text for audit. Validate required fields, unique IDs, pronunciation/audio references, and relationships between curriculum, vocabulary, exercises, and review items. Report errors with the source locator.

Phase 0 measured these SHA-256 hashes for the supplied archive members.

| Member filename | SHA-256 |
| --- | --- |
| `georgian_cefr_plan.md` | `86ea41939d7c985a4ceab9916ecc2b3dc6624459c6d36589e3ae1e4785933c0c` |
| `georgian_top100_adjectives.csv` | `a02e2a50136594ff4be87d0d3dd5decac315300eaeff0faf774f267826da5f50` |
| `georgian_top100_nouns.csv` | `714e9539ba1e306bb5e86ff97957d02c8606563d32bd33ee037bd721a6818e1b` |
| `georgian_top100_verbs.csv` | `8257f1ed791c16f9d40be448f3a1801d496948ed79729378708d5de300032d22` |

Use separate provenance and verification fields. Suggested provenance values are `provided`, `authored`, and `adapted`. For adapted content, link the original and retain the original wording. Use `source_unreviewed`, `editorially_checked`, `needs_review`, and `native_reviewed` as verification states. Native review requires an actual reviewer record with the content revision, review scope, date, and decision. Recheck that scope after edits affecting wording, translation, or audio. A linguistically uncertain item stays out of graded exercises until the issue is resolved.

## Transliteration and answer matching

Use the following display mapping for modern Mkhedruli. Its multigraphs prioritize readability and match the roadmap’s documented conventions, with a typographic modifier apostrophe as the display character. Keep Georgian as the canonical text and use the explicitly documented mapping for transliteration generated by the app. Preserve competing transliterations from the source with their provenance.

| Mkhedruli | Display | Mkhedruli | Display | Mkhedruli | Display |
| --- | --- | --- | --- | --- | --- |
| ა | a | ბ | b | გ | g |
| დ | d | ე | e | ვ | v |
| ზ | z | თ | t | ი | i |
| კ | kʼ | ლ | l | მ | m |
| ნ | n | ო | o | პ | pʼ |
| ჟ | zh | რ | r | ს | s |
| ტ | tʼ | უ | u | ფ | p |
| ქ | k | ღ | gh | ყ | qʼ |
| შ | sh | ჩ | ch | ც | ts |
| ძ | dz | წ | tsʼ | ჭ | chʼ |
| ხ | kh | ჯ | j | ჰ | h |

The modifier apostrophe `ʼ` marks an ejective. Teach contrasts such as `თ`/`ტ`, `ქ`/`კ`, `ფ`/`პ`, `ც`/`წ`, and `ჩ`/`ჭ` using explicitly reviewed sound references when available. Transliteration may be persistent, on demand, hidden, or faded for familiar items. Keep it a reading aid. Multigraph boundaries can be ambiguous, so avoid treating transliteration as a reversible input method.

Apply exercise-specific normalization. Trim edge whitespace, normalize Unicode composition, and collapse whitespace where the task allows. Ignore punctuation only when the exercise explicitly excludes it from grading. For a transliteration-specific input, map the relevant apostrophe variants to `ʼ` while preserving the contrast with a plain consonant. Georgian typing tasks require accepted Georgian answers. Author and test alternatives for legitimate word order, omitted pronouns, and register differences. Use a reference response and an observable self-check for free production.

## Grammar editorial guidance

Organize grammar around what the learner wants to express. Give each new pattern a full sentence, an interpretation, its context and register, the forms involved, and examples with the governed cases. Use short layers for the initial lesson and a connected reference view for paradigms. Present topical word-order variation only in contexts that support it. Mark the seven case labels consistently as nominative, ergative, dative, genitive, instrumental, adverbial, and vocative. Include noun-stem and postposition effects where they matter to the taught pattern.

| Teaching group | Common tendencies | Review focus |
| --- | --- | --- |
| Class I | Many transitive verbs, e.g. `წერს` (writes) | Valency, person indexing, case frames across series, and principal forms |
| Class II | Many intransitive, change-of-state, or passive verbs, e.g. `დნება` (melts) | Which subtype the verb follows and which argument the verb indexes |
| Class III | Many activity verbs, e.g. `თამაშობს` (plays) | Aorist patterns and lexical argument structure, including verbs that do not pattern like Class II |
| Class IV | Many indirect or experiencer verbs, e.g. `მოსწონს` (likes) | Dative experiencer and the mapping between meaning, case, and agreement |

Treat the class association as a tendency within a conventional four-class teaching model. Confirm each paradigm by lexeme, sense, and construction. Record the lemma convention and the exact finite forms used. A verbal noun can be a useful lookup form. Generating finite forms calls for lexeme-specific morphology, including stems, preverbs, version vowels, person markers, and exceptions.

Use *screeve* for an inflectional set combining tense, aspect, mood, and related distinctions. Introduce present and future contrasts through complete utterances, then imperfect, aorist, and optative in contexts that motivate them. Cover the full reference grid progressively. Series I groups present, imperfect and present subjunctive with future, conditional and future subjunctive. Series II contains aorist and optative. Series III contains perfect, pluperfect, and perfect subjunctive. Retain common alternate terminology in a glossary. Teach how series and verb class affect the case and agreement frame. For example, `ნინო წერილს წერს` (Nino is writing a letter) uses a nominative subject and a dative object. `ნინომ წერილი დაწერა` (Nino wrote a letter) pairs the ergative subject with a nominative object in this construction. By contrast, `ნინოს ეს წიგნი მოსწონს` (Nino likes this book) has a dative experiencer in the present. Review perfect constructions for context-dependent resultative, experiential, or evidential readings where applicable. These examples are editorial illustrations pending native review.

## Draft example for review

| Speaker | Georgian | English | Editorial note |
| --- | --- | --- | --- |
| Ana | გამარჯობა! ანა მქვია. შენ რა გქვია? | Hello! My name is Ana. What's your name? | Singular familiar address. `რა გქვია?` is also suitable here. |
| Luka | გამარჯობა! ლუკა მქვია. | Hello! My name is Luka. | The explicit `მე` can be used if the conversational context calls for it. |
| Ana | სასიამოვნოა! | Nice to meet you! | Context supplies what is pleasant. Review natural alternatives for this setting. |

For a polite or plural question, draft `რა გქვიათ?`. When the exercise assesses register, give targeted feedback on the `-თ` ending and accept the same register with an explicit `თქვენ`. When the goal is identifying the name, accept the learner’s appropriate answer with or without `მე` and preserve the distinction between those two learning goals. The dialogue and its alternatives are newly authored and await native review.

## Review checklist

- Reconcile the import report against every actual source row and week. Confirm spelling, capitalization policy, definitions, examples, and English meanings against the source before editorial review.
- Check that each newly authored Georgian line sounds appropriate for its speaker, context, register, and level. Verify tense/aspect, case, person indexing, preverbs and spatial direction, and whether a dialogue branch can plausibly follow from the previous turn.
- Check matching instructions and feedback against both accepted alternatives and plausible near misses. For reading, make each correct answer recoverable from the text and review glosses in context. For speaking, check that the reference and self-assessment prompt address the same goal.
- Review examples for cultural fit and specificity. Record who made a native review, which revision it covered, and any unresolved issues. Keep generated content identifiable in the content metadata and editorial report.
- Check content licenses and audio consent before distributing materials. Record exact audio text, speaker or model provenance, permitted uses, and review status for each distributed asset.
