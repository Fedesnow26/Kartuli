import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  addStudyEvent, createProgressRepository, currentStreak, dueReviews, exportProgress, freshProgress, parseProgressBackup,
  queueReview, rateReview, resetReview, reviewKey, setReviewOverride, studyDate,
} from '../src/progress.ts';
import type { Rating, ProgressState, Assistance } from '../src/progress.ts';

const DAY = 86_400_000;
const start = new Date(2026, 8, 1, 12).getTime();
const direction = 'ka-en';
const targetId = 'cafe-coffee';
const key = reviewKey(targetId, direction);

function review(state: ProgressState, number: number, days: number, rating: Rating, assistance?: Assistance) {
  return rateReview(state, { eventId: 'rating-' + number, targetId, direction, rating, at: start + days * DAY, assistance });
}

function fakeStorage() {
  const values = new Map<string, string>();
  let failWrites = false;
  return {
    values,
    getItem: (key: string) => values.get(key) ?? null,
    setItem(key: string, value: string) {
      if (failWrites) throw new Error('test quota');
      values.set(key, value);
    },
    forbidWrites() { failWrites = true; },
  };
}

test('reviews are due on the boundary and directions are separate', () => {
  let state = queueReview(freshProgress(), targetId, 'en-ka', start);
  state = queueReview(state, targetId, direction, start);
  assert.deepEqual(dueReviews(state, start - 1), []);
  assert.equal(dueReviews(state, start).length, 2);
  state = review(state, 1, 0, 'again');
  assert.equal(state.reviews[key].errors, 1);
  assert.equal(state.reviews[key].intervalMs, 10 * 60 * 1000);
  assert.deepEqual(dueReviews(state, start).map(card => card.direction), ['en-ka']);
  assert.equal(dueReviews(state, start + 10 * 60 * 1000).length, 2);
  assert.equal(review(state, 1, 0, 'again'), state, 'a retried submission must be idempotent');
});

test('three unaided recalls and a real seven-day gap qualify a review target as retained', () => {
  let state = review(freshProgress(), 1, 0, 'easy');
  state = review(state, 2, 1, 'easy');
  state = review(state, 3, 2, 'good');
  assert.ok(state.reviews[key].intervalMs >= 7 * DAY);
  assert.equal(state.reviews[key].retained, false);
  state = review(state, 4, 9, 'good', 'hinted');
  assert.equal(state.reviews[key].retained, false);
  state = review(state, 5, 16, 'good');
  assert.equal(state.reviews[key].retained, true);
  assert.equal(state.events.at(-1)?.previousReviewAt, start + 9 * DAY);
  state = review(state, 6, 18, 'again');
  assert.equal(state.reviews[key].retained, false);
  assert.equal(state.reviews[key].hasDelayedRetrieval, false);
  assert.deepEqual(state.reviews[key].qualifyingDates, []);
  assert.equal(state.events.length, 6);
});

test('same-date repetitions, Hard, and an answer reveal cannot inflate mastery', () => {
  let state = review(freshProgress(), 1, 0, 'easy');
  state = rateReview(state, { eventId: 'same-day', targetId, direction, rating: 'good', at: start + 60000 });
  state = review(state, 3, 8, 'hard');
  state = review(state, 4, 16, 'easy', 'answer_revealed');
  assert.equal(state.reviews[key].qualifyingDates.length, 1);
  assert.equal(state.reviews[key].retained, false);
});

test('review revision rejects stale clicks and manual reset preserves history', () => {
  const state = review(freshProgress(), 1, 0, 'hard');
  const changed = setReviewOverride(state, targetId, direction, 'retained');
  assert.equal(changed.reviews[key].retained, false);
  assert.equal(changed.reviews[key].override, 'retained');
  assert.throws(() => rateReview(changed, { eventId: 'stale', targetId, direction, rating: 'good', at: start + 1, expectedRevision: state.reviews[key].revision }), /another session/);
  const reset = resetReview(changed, targetId, direction, start + DAY);
  assert.equal(reset.reviews[key].reviews, 0);
  assert.equal(reset.reviews[key].revision, changed.reviews[key].revision + 1);
  assert.equal(reset.events.length, 1);
});

test('study streak uses completed event dates and remains current on the following local day', () => {
  const second = new Date(2026, 8, 2, 23).getTime();
  const third = new Date(2026, 8, 3, 0).getTime();
  const fourth = new Date(2026, 8, 4, 0).getTime();
  let state = review(freshProgress(), 1, 0, 'good');
  state = addStudyEvent(state, { id: 'lesson-1', kind: 'lesson', targetId: 'station', at: second, date: studyDate(second) });
  assert.equal(currentStreak(state, second), 2);
  assert.equal(currentStreak(state, third), 2);
  assert.equal(currentStreak(state, fourth), 0);
});

test('progress backup round trips and rejects invalid, duplicate, or hostile data', () => {
  const state = review(freshProgress(), 1, 0, 'good');
  state.settings.name = 'ნინო';
  state.lessons.cafe = { stageIndex: 2, itemIndex: 1, complete: false, updatedAt: start };
  state.favorites.push(targetId);
  const json = exportProgress(state);
  assert.deepEqual(parseProgressBackup(json), JSON.parse(JSON.stringify(state)));
  const envelope = JSON.parse(json);
  assert.throws(() => parseProgressBackup('not-json'), /valid Kartuli JSON/);
  assert.throws(() => parseProgressBackup(JSON.stringify({ ...envelope, schemaVersion: 999 })), /not supported/);
  assert.throws(() => parseProgressBackup(JSON.stringify({ ...envelope, payload: { ...state, events: [...state.events, ...state.events] } })), /invalid progress/);
  assert.throws(() => parseProgressBackup(json.replace('"cafe": {', '"__proto__": {')), /invalid progress/);
  assert.throws(() => parseProgressBackup(json.replace('"stageIndex": 2', '"stageIndex": -1')), /invalid progress/);
  assert.throws(() => parseProgressBackup(json.replace('"retained": false', '"retained": true')), /invalid progress/);
});

test('memory fallback serializes overlapping updates and stays usable after an error', async () => {
  const repository = createProgressRepository({});
  assert.equal((await repository.load()).storage, 'memory');
  const updates = [30, 45, 60].map((goal, index) => repository.update(state => ({ ...state, settings: { ...state.settings, dailyGoal: goal as 30 | 45 | 60 }, favorites: [...state.favorites, 'word-' + index] })));
  await Promise.all(updates);
  const snapshot = await repository.load();
  assert.equal(snapshot.state.settings.dailyGoal, 60);
  assert.deepEqual(snapshot.state.favorites, ['word-0', 'word-1', 'word-2']);
  snapshot.state.favorites.length = 0;
  await assert.rejects(repository.update(state => ({ ...state, favorites: ['duplicate', 'duplicate'] })), /invalid data/);
  assert.equal((await repository.load()).state.favorites.length, 3);
});

test('local fallback reload and replacement preserve committed data on write failure', async () => {
  const storage = fakeStorage();
  const first = createProgressRepository({ localStorage: storage });
  await first.update(state => ({ ...state, favorites: [targetId] }));
  const second = createProgressRepository({ localStorage: storage });
  const previous = await second.load();
  assert.equal(previous.storage, 'localstorage');
  assert.deepEqual(previous.state.favorites, [targetId]);
  const imported = parseProgressBackup(exportProgress(freshProgress()));
  await second.replace(imported);
  await second.replace(imported);
  assert.deepEqual((await first.load()).state.favorites, []);
  storage.forbidWrites();
  await assert.rejects(second.replace(previous.state), /test quota/);
  assert.deepEqual((await second.load()).state.favorites, []);
});
