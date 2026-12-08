# Kartuli learning methodology

Status — Phase 0 proposal for approval.

Kartuli uses short situations in which a learner understands Georgian, retrieves what they need, and produces a meaningful response. The default learner can decode Mkhedruli and benefits from more conversational practice and less time spent on letter recognition. Each lesson states an observable communicative outcome, such as ordering coffee and responding to a follow-up.

## Design principles

| Principle | How the learner experiences it |
| --- | --- |
| Active recall | Show the situation and prompt first. Let the learner speak, type, or build a response before revealing hints, transliteration, or references. |
| Spaced retrieval | Revisit stable vocabulary, phrase, grammar, and sentence targets across days. Adjust due dates after explicit review ratings. |
| Interleaving | Introduce a new distinction with focused examples. Mix it with previously learned distinctions once the learner can recognize the pattern. Include one previous scenario in each unit checkpoint. |
| Progressively reduced support | Move from annotated dialogue and guided choices to a prompt with fewer cues, then apply the same skill to an unfamiliar situation. Let the learner reveal support when needed and record its use. |
| Communicative transfer | Change a location, item, interlocutor, or follow-up so a correct response depends on understanding the task. Reuse targets in reading, conversation, and review. |
| Actionable feedback | Show the missed part, an explanation linked to the exercised target, and a natural reference answer. Offer a new attempt on the same distinction. |
| Learner agency | Allow users to skip familiar letter practice, select a support mode, set a study duration, and resume any unfinished lesson. A missed day changes the review queue and invites a short return session. |

A lesson follows a rhythm of context, vocabulary, dialogue, grammar discovery, guided practice, active production, conversation, speaking, assessment, and review. Guide the learner through a complete first experience, then make replay of individual activities available. A checkpoint draws on alternate prompts, preferably on another study date.

## Exercise and feedback rules

- Give each exercise a target and specify what makes an answer acceptable. Match formats to that skill. Typed recall or sentence building works for productive text, response decisions work for comprehension, and role-play works for combining skills under changing conditions.
- Keep alternate Georgian expressions per item. Normalize harmless input differences such as leading whitespace, repeated whitespace, and punctuation when the objective permits it. Preserve differences that carry meaning, including Georgian letters that represent distinct consonants and grammatical endings targeted by the prompt.
- Use authored feedback for common mistakes. If a checked answer fails and the system cannot reliably infer the reason, show the target pattern and accepted examples. Offer a guided self-assessment for a plausible variation outside the authored list.
- During instruction, explain an error after the attempt and let the learner revise it. In a checkpoint, retain the first-attempt result and let the learner practice later without overwriting that evidence.
- In open production, let the learner compare their answer with reference responses and mark task completion, intelligibility or clarity, the relevant form, and register where meaningful. Record the evidence as self-assessed.
- Avoid relying on color to distinguish word roles, feedback, or whether hints are active. Use accessible labels and feedback that remains available for rereading.

## Review and mastery

Use a deterministic scheduler keyed by stable item or concept IDs. Support Georgian to English and English to Georgian. Where possible, retain the tested direction in attempt history so recognition success cannot stand in for productive recall. Grammar and phrase prompts should require use of a form in context.

Rate attempts with **Again**, **Hard**, **Good**, or **Easy**. **Again** means the learner could not retrieve the answer with the chosen support and schedules a short retry. **Hard** means retrieval took substantial effort and returns the item sooner than **Good**. **Good** confirms successful retrieval at a normal challenge. **Easy** confirms fast, confident retrieval and lengthens the interval. Use ordinary due-time order for most queues and give weak concepts a bounded share of the session so a backlog does not displace new practice indefinitely.

Track last and next review, attempts, successes, errors, difficulty, and familiarity or mastery. Count seeing or favoriting as exposure. A prompted success can improve practice history and still be tracked separately from unaided retrieval.

| Evidence level | Proposed criteria |
| --- | --- |
| Seen | Encountered in a lesson, lookup, or flashcard. |
| Practicing | At least one retrieval attempt recorded. |
| Retained | At least three unaided Good or Easy retrievals on separate study dates since the last lapse, including one after a gap of at least seven days. |
| Transfer demonstrated | A separate communicative task uses the target successfully, with the checking method visible. |

These thresholds are proposed product rules. Calibrate them after observing the learner's workload and actual retention. Manually adjusted mastery remains visible as a manual adjustment. A lapse returns the item to review. Preserve past evidence so progress can show retention over time and the distinction between practice and mastery.

## Reading fluency

Start with signs, captions, and single-turn messages. Add dialogues, everyday messages, and longer connected passages as decoding becomes easier. Offer definitions and translation on demand. Record which words the learner actively requests help with. Hide those aids during an independent run unless the learner chooses to use them.

Time a deliberate reading attempt from opening the passage to the end of reading. Compute words per minute as word count divided by elapsed minutes and use a consistent Georgian token-counting policy across passages. Collect comprehension separately with questions grounded in what the learner read. Show speed, comprehension, and assistance together. Mark repeated, assisted, and first independent runs so changes in exposure and passage difficulty remain interpretable. For speed records, compare first independent attempts within comparable text bands. Start with a minimum of three comprehension items and 80% accuracy and show results from shorter or interrupted attempts as practice.

## Conversation and speaking

Conversation is an authored branching activity. The learner should encounter natural openings, meaning-bearing choices, and repairs such as clarifying a name or accepting a different time. The three modes change the amount of assistance and the unpredictability of the branch. Role reversal gives the learner practice with initiating an exchange and responding to it. Conclude with whether the goal was achieved, one phrase to reuse, and a practical point to retry.

Speaking follows a sequence of reference, response, optional local playback, and self-assessment. Include read-aloud, situational responses, and short free production. Ask how clearly the required information was communicated and whether the learner used the target expression. Reference audio and device speech can improve practice when available. Any automatic transcription is a comparison aid and has its own accuracy limitations. Preserve a practice path when the microphone, audio, or playback is unavailable.

## Personalized daily practice

Build a session from available due items, a weak concept, an unfinished or next lesson, and a contextual activity. Use the user's 10, 20, 30, 45, or 60 minute preference as a budget. A shorter session can offer a few due items and one focused communicative task. Longer sessions can include a passage, role-play, speaking or grammar practice, and a second retrieval block. Show the planned work and allow the learner to swap an activity or end early.

Select weak targets using repeated misses, help requests, and recent lapse history. Once a learner repeatedly succeeds, increase spacing and test the same pattern in a new setting. Use clearly labeled activity, completion, accuracy, consistency, retained vocabulary, qualified reading results, and self-assessed speaking measures to describe progress. Keep weekly and monthly activity summaries grounded in stored attempts.

## Assessment and calibration

- Define a short rubric before authoring each milestone. For open production, rate task completion, clarity of intended meaning, use of the target forms, and register as appropriate. Mark each criterion as demonstrated, partially demonstrated, or practice needed. Keep that evidence separate from automatic scoring.
- Use a starting milestone threshold of 80% first-attempt accuracy on automatically checked items, fulfillment of essential task criteria in self-assessment, and a second transfer prompt after at least one day. Show each part separately and avoid computing a single score for all language skills.
- Provide targeted suggestions after assessment. For example, a learner who ordered the right item but misunderstood `აქ` can review location words and repeat a different café branch.
- Pilot items for accidental clues, plausible alternative responses, useful error explanations, reading question validity, and support on touch and keyboard. Review prompts for realistic Georgian usage before publishing them.
- Use the Common European Framework of Reference to describe communicative goals and practice difficulty. Curriculum completion gives the learner an app-specific record of demonstrated outcomes. [Council of Europe CEFR](https://www.coe.int/en/web/common-european-framework-reference-languages)
