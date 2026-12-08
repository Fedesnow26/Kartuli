---
name: spaced-repetition-engine
description: Change local review timing, recall evidence, or its persistence.
---
# Spaced repetition engine

## Inputs

Target kind, retrieval direction, review rule, event history and compatibility requirements.

## Workflow

Implement pure scheduling changes before storage integration. Record rating, evidence, timestamp and revision. Migrate legacy states consistently.

## Output

Return a deterministic implementation with date-boundary, stale-write and backup tests.

## Validation

Use actual elapsed time for retention. Avoid counting repeated same-day attempts, mere exposure, or answer reveals as unaided success.
