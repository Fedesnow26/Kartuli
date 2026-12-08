export type Rating = 'again' | 'hard' | 'good' | 'easy';
export type ReviewDirection = 'ka-en' | 'en-ka' | 'context';
export type Assistance = 'unaided' | 'hinted' | 'answer_revealed';
export type StorageMode = 'indexeddb' | 'localstorage' | 'memory';

export interface Settings {
  name: string;
  dailyGoal: 10 | 20 | 30 | 45 | 60;
  theme: 'system' | 'light' | 'dark';
  transliteration: 'always' | 'on-demand' | 'off' | 'adaptive';
  readingSize: 'standard' | 'large' | 'extra-large';
  level: 'A1' | 'A2' | 'B1' | 'B2';
  audioEnabled: boolean;
}

export interface LessonProgress {
  stageIndex: number;
  itemIndex: number;
  complete: boolean;
  updatedAt: number;
  assessment?: number;
}

export interface StudyEvent {
  id: string;
  kind: 'lesson' | 'attempt' | 'review' | 'reading' | 'speaking' | 'conversation' | 'grammar' | 'placement' | 'study';
  targetId: string;
  at: number;
  date: string;
  score?: number;
  wpm?: number;
  mode?: 'auto' | 'self';
  assistance?: Assistance;
  durationSeconds?: number;
  questionCount?: number;
  readingRecordEligible?: boolean;
  rating?: Rating;
  direction?: ReviewDirection;
  previousReviewAt?: number;
  intervalMs?: number;
}

export interface ReviewCard {
  targetId: string;
  direction: ReviewDirection;
  dueAt: number;
  lastReviewAt?: number;
  intervalMs: number;
  reviews: number;
  successes: number;
  errors: number;
  difficulty: number;
  qualifyingDates: string[];
  hasDelayedRetrieval: boolean;
  revision: number;
  retained: boolean;
  override?: 'retained' | 'practicing';
}

export interface ProgressState {
  settings: Settings;
  lessons: Record<string, LessonProgress>;
  reviews: Record<string, ReviewCard>;
  events: StudyEvent[];
  favorites: string[];
}

export interface ProgressSnapshot {
  state: ProgressState;
  storage: StorageMode;
}

const DAY = 24 * 60 * 60 * 1000;
const MINUTE = 60 * 1000;
const MAX_INTERVAL = 180 * DAY;
const SCHEMA_VERSION = 1;
const BACKUP_FORMAT = 'kartuli-progress';
const MAX_BACKUP_BYTES = 32 * 1024 * 1024;
const MAX_ITEMS = 100_000;

export function freshProgress(): ProgressState {
  return {
    settings: { name: '', dailyGoal: 20, theme: 'system', transliteration: 'on-demand', readingSize: 'standard', level: 'A1', audioEnabled: true },
    lessons: {},
    reviews: {},
    events: [],
    favorites: [],
  };
}

export function studyDate(at = Date.now()): string {
  const date = new Date(at);
  return `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function currentStreak(state: ProgressState, now = Date.now()): number {
  const dates = new Set(state.events.map(event => event.date));
  const date = new Date(now);
  date.setHours(12, 0, 0, 0);
  if (!dates.has(studyDate(date.getTime()))) date.setDate(date.getDate() - 1);
  let streak = 0;
  while (dates.has(studyDate(date.getTime()))) {
    streak += 1;
    date.setDate(date.getDate() - 1);
  }
  return streak;
}

export function addStudyEvent(state: ProgressState, event: StudyEvent): ProgressState {
  if (state.events.some(previous => previous.id === event.id)) return state;
  return { ...state, events: [...state.events, event] };
}

export function reviewKey(targetId: string, direction: ReviewDirection): string {
  return direction + ':' + targetId;
}

function newCard(targetId: string, direction: ReviewDirection, dueAt: number): ReviewCard {
  return { targetId, direction, dueAt, intervalMs: 0, reviews: 0, successes: 0, errors: 0, difficulty: 3, qualifyingDates: [], hasDelayedRetrieval: false, revision: 0, retained: false };
}

export function queueReview(state: ProgressState, targetId: string, direction: ReviewDirection, at: number): ProgressState {
  const key = reviewKey(targetId, direction);
  const current = state.reviews[key];
  if (current && current.dueAt <= at) return state;
  const next = current ? { ...current, dueAt: at, revision: current.revision + 1 } : newCard(targetId, direction, at);
  return { ...state, reviews: { ...state.reviews, [key]: next } };
}

export function dueReviews(state: ProgressState, now = Date.now()): ReviewCard[] {
  return Object.values(state.reviews)
    .filter(card => card.dueAt <= now)
    .sort((left, right) => {
      if (left.dueAt !== right.dueAt) return left.dueAt - right.dueAt;
      const leftKey = reviewKey(left.targetId, left.direction);
      const rightKey = reviewKey(right.targetId, right.direction);
      return leftKey < rightKey ? -1 : Number(leftKey > rightKey);
    });
}

interface ReviewInput {
  eventId: string;
  targetId: string;
  direction: ReviewDirection;
  rating: Rating;
  at: number;
  assistance?: Assistance;
  expectedRevision?: number;
}

function intervalFor(rating: Rating, previous: number): number {
  if (rating === 'again') return 10 * MINUTE;
  const firstDays = { hard: 1, good: 2, easy: 4 };
  const factors = { hard: 1.2, good: 2, easy: 3 };
  if (previous < DAY) return firstDays[rating] * DAY;
  return Math.min(MAX_INTERVAL, Math.ceil(previous / DAY * factors[rating]) * DAY);
}

export function rateReview(state: ProgressState, input: ReviewInput): ProgressState {
  if (state.events.some(event => event.id === input.eventId)) return state;
  const key = reviewKey(input.targetId, input.direction);
  const current = state.reviews[key] ?? newCard(input.targetId, input.direction, input.at);
  if ((input.expectedRevision !== undefined && current.revision !== input.expectedRevision) || input.at < (current.lastReviewAt ?? 0)) {
    throw new Error('This review changed in another session. Refresh the card and try again.');
  }
  const date = studyDate(input.at);
  const assistance = input.assistance ?? 'unaided';
  const lapse = input.rating === 'again';
  const qualifies = (input.rating === 'good' || input.rating === 'easy') && assistance === 'unaided';
  // Three dates suffice for the threshold, and the separate flag keeps earlier seven-day evidence.
  const qualifyingDates = lapse ? [] : qualifies && !current.qualifyingDates.includes(date) ? [...current.qualifyingDates, date].slice(-3) : current.qualifyingDates;
  const elapsed = current.lastReviewAt === undefined ? 0 : input.at - current.lastReviewAt;
  const hasDelayedRetrieval = !lapse && (current.hasDelayedRetrieval || (qualifies && elapsed >= 7 * DAY));
  const intervalMs = intervalFor(input.rating, current.intervalMs);
  const difficultyDelta = input.rating === 'easy' ? -1 : input.rating === 'good' ? 0 : 1;
  const card: ReviewCard = {
    ...current,
    dueAt: input.at + intervalMs,
    lastReviewAt: input.at,
    intervalMs,
    reviews: current.reviews + 1,
    successes: current.successes + Number(!lapse),
    errors: current.errors + Number(lapse),
    difficulty: Math.max(1, Math.min(5, current.difficulty + difficultyDelta)),
    qualifyingDates,
    hasDelayedRetrieval,
    retained: qualifyingDates.length >= 3 && hasDelayedRetrieval,
    revision: current.revision + 1,
  };
  return addStudyEvent({ ...state, reviews: { ...state.reviews, [key]: card } }, {
    id: input.eventId, kind: 'review', targetId: input.targetId, at: input.at, date, mode: 'self',
    assistance, rating: input.rating, direction: input.direction, intervalMs, previousReviewAt: current.lastReviewAt,
  });
}

export function setReviewOverride(state: ProgressState, targetId: string, direction: ReviewDirection, override: ReviewCard['override']): ProgressState {
  const key = reviewKey(targetId, direction);
  const card = state.reviews[key];
  if (!card || card.override === override) return state;
  return { ...state, reviews: { ...state.reviews, [key]: { ...card, override, revision: card.revision + 1 } } };
}

export function resetReview(state: ProgressState, targetId: string, direction: ReviewDirection, at: number): ProgressState {
  const key = reviewKey(targetId, direction);
  const card = newCard(targetId, direction, at);
  card.revision = (state.reviews[key]?.revision ?? 0) + 1;
  return { ...state, reviews: { ...state.reviews, [key]: card } };
}

function record(value: unknown, keys?: readonly string[]): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false;
  const prototype = Object.getPrototypeOf(value);
  return (prototype === Object.prototype || prototype === null) && (!keys || Object.keys(value).every(key => keys.includes(key)));
}

function oneOf(value: unknown, options: readonly unknown[]): boolean {
  return options.includes(value);
}

function boundedNumber(value: unknown, max: number, min = 0): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function integer(value: unknown, max: number, min = 0): value is number {
  return boundedNumber(value, max, min) && Number.isInteger(value);
}

function timestamp(value: unknown): value is number {
  return integer(value, 253402300799999);
}

function validId(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 250 && value.trim().length > 0 && !/[\u0000-\u001f\u007f]/u.test(value) && !Object.hasOwn(Object.prototype, value) && value !== 'prototype';
}

function dateKey(value: unknown): boolean {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function optional(value: unknown, check: (value: unknown) => boolean): boolean {
  return value === undefined || check(value);
}

function validSettings(value: unknown): boolean {
  return record(value, ['name', 'dailyGoal', 'theme', 'transliteration', 'readingSize', 'level', 'audioEnabled']) &&
    typeof value.name === 'string' && value.name.length <= 120 &&
    oneOf(value.dailyGoal, [10, 20, 30, 45, 60]) && oneOf(value.theme, ['system', 'light', 'dark']) &&
    oneOf(value.transliteration, ['always', 'on-demand', 'off', 'adaptive']) && oneOf(value.readingSize, ['standard', 'large', 'extra-large']) &&
    oneOf(value.level, ['A1', 'A2', 'B1', 'B2']) && typeof value.audioEnabled === 'boolean';
}

function validLesson(value: unknown): boolean {
  return record(value, ['stageIndex', 'itemIndex', 'complete', 'updatedAt', 'assessment']) &&
    integer(value.stageIndex, 1000) && integer(value.itemIndex, 1000) && typeof value.complete === 'boolean' &&
    timestamp(value.updatedAt) && optional(value.assessment, score => boundedNumber(score, 1));
}

const DIRECTIONS = ['ka-en', 'en-ka', 'context'] as const;
const RATINGS = ['again', 'hard', 'good', 'easy'] as const;
const ASSISTANCE = ['unaided', 'hinted', 'answer_revealed'] as const;
const EVENT_KINDS = ['lesson', 'attempt', 'review', 'reading', 'speaking', 'conversation', 'grammar', 'placement', 'study'] as const;

function validCard(key: string, value: unknown): boolean {
  if (!record(value, ['targetId', 'direction', 'dueAt', 'lastReviewAt', 'intervalMs', 'reviews', 'successes', 'errors', 'difficulty', 'qualifyingDates', 'hasDelayedRetrieval', 'revision', 'retained', 'override'])) return false;
  if (!validId(value.targetId) || !oneOf(value.direction, DIRECTIONS) || key !== reviewKey(value.targetId, value.direction as ReviewDirection)) return false;
  if (!integer(value.reviews, MAX_ITEMS) || !integer(value.successes, value.reviews) || !integer(value.errors, value.reviews) || value.successes + value.errors !== value.reviews) return false;
  const dates = value.qualifyingDates;
  if (!Array.isArray(dates) || dates.length > 3 || !dates.every(dateKey) || new Set(dates).size !== dates.length) return false;
  if (!integer(value.intervalMs, MAX_INTERVAL) || !integer(value.difficulty, 5, 1) || !integer(value.revision, Number.MAX_SAFE_INTEGER, value.reviews)) return false;
  if (value.reviews ? !timestamp(value.lastReviewAt) : value.lastReviewAt !== undefined || dates.length > 0 || value.hasDelayedRetrieval) return false;
  return value.reviews >= dates.length && timestamp(value.dueAt) && typeof value.hasDelayedRetrieval === 'boolean' &&
    value.retained === (dates.length === 3 && value.hasDelayedRetrieval) && optional(value.override, status => oneOf(status, ['retained', 'practicing']));
}

function validEvent(value: unknown): boolean {
  if (!record(value, ['id', 'kind', 'targetId', 'at', 'date', 'score', 'wpm', 'mode', 'assistance', 'durationSeconds', 'questionCount', 'readingRecordEligible', 'rating', 'direction', 'previousReviewAt', 'intervalMs'])) return false;
  if (!validId(value.id) || !validId(value.targetId) || !timestamp(value.at) || !dateKey(value.date) || !oneOf(value.kind, EVENT_KINDS)) return false;
  if (value.kind === 'review' && (!oneOf(value.rating, RATINGS) || !oneOf(value.direction, DIRECTIONS) || !integer(value.intervalMs, MAX_INTERVAL, MINUTE))) return false;
  return optional(value.score, score => boundedNumber(score, 1)) && optional(value.wpm, wpm => boundedNumber(wpm, 1_000_000)) &&
    optional(value.durationSeconds, duration => boundedNumber(duration, 86_400_000)) && optional(value.questionCount, count => integer(count, 1000)) &&
    optional(value.mode, mode => oneOf(mode, ['auto', 'self'])) && optional(value.assistance, assistance => oneOf(assistance, ASSISTANCE)) &&
    optional(value.readingRecordEligible, eligible => typeof eligible === 'boolean') && optional(value.previousReviewAt, timestamp) &&
    optional(value.rating, rating => oneOf(rating, RATINGS)) && optional(value.direction, direction => oneOf(direction, DIRECTIONS)) &&
    optional(value.intervalMs, interval => integer(interval, MAX_INTERVAL));
}

function validProgress(value: unknown): value is ProgressState {
  if (!record(value, ['settings', 'lessons', 'reviews', 'events', 'favorites']) || !validSettings(value.settings) || !record(value.lessons) || !record(value.reviews)) return false;
  const lessons = Object.entries(value.lessons);
  const reviews = Object.entries(value.reviews);
  const events = value.events;
  const favorites = value.favorites;
  return lessons.length <= MAX_ITEMS && lessons.every(([id, lesson]) => validId(id) && validLesson(lesson)) &&
    reviews.length <= MAX_ITEMS && reviews.every(([id, card]) => validCard(id, card)) &&
    Array.isArray(events) && events.length <= MAX_ITEMS && events.every(validEvent) && new Set(events.map(event => event.id)).size === events.length &&
    Array.isArray(favorites) && favorites.length <= MAX_ITEMS && favorites.every(validId) && new Set(favorites).size === favorites.length;
}

export function exportProgress(state: ProgressState, contentVersion = 'kartuli-mvp-1'): string {
  return JSON.stringify({ format: BACKUP_FORMAT, schemaVersion: SCHEMA_VERSION, contentVersion, exportedAt: new Date().toISOString(), payload: state }, null, 2);
}

export function parseProgressBackup(json: string): ProgressState {
  if (json.length > MAX_BACKUP_BYTES || new Blob([json]).size > MAX_BACKUP_BYTES) throw new Error('This backup exceeds the 32 MB import limit.');
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    throw new Error('Choose a valid Kartuli JSON backup.');
  }
  if (!record(value, ['format', 'schemaVersion', 'contentVersion', 'exportedAt', 'payload']) || value.format !== BACKUP_FORMAT) throw new Error('This file is not a Kartuli progress backup.');
  if (value.schemaVersion !== SCHEMA_VERSION) throw new Error('This Kartuli backup version is not supported.');
  if (!validId(value.contentVersion) || typeof value.exportedAt !== 'string' || !timestamp(Date.parse(value.exportedAt)) || !validProgress(value.payload)) {
    throw new Error('This backup contains invalid progress data.');
  }
  return value.payload;
}

type ProgressUpdater = (state: ProgressState) => ProgressState;
type LocalStorage = Pick<Storage, 'getItem' | 'setItem'>;
interface RepositoryOptions {
  indexedDB?: IDBFactory;
  localStorage?: LocalStorage;
  locks?: LockManager;
  databaseName?: string;
}
interface Backend {
  run(updater?: ProgressUpdater): Promise<ProgressSnapshot>;
}

function checkedState(value: unknown): ProgressState {
  if (!validProgress(value)) throw new Error('Saved progress could not be read. The existing data is still in storage.');
  return value;
}

function checkedUpdate(update: ProgressUpdater, state: ProgressState): ProgressState {
  const next = update(state);
  if (!validProgress(next)) throw new Error('The progress change contains invalid data.');
  return next;
}

function openDatabase(factory: IDBFactory, name: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = factory.open(name, SCHEMA_VERSION);
    let rejected = false;
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains('progress')) request.result.createObjectStore('progress');
    };
    request.onblocked = () => {
      rejected = true;
      reject(new DOMException('Close other Kartuli tabs so progress storage can update.', 'VersionError'));
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      if (rejected) {
        request.result.close();
        return;
      }
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
  });
}

function indexedBackend(database: IDBDatabase, recoverFallback: () => ProgressState): Backend {
  return {
    run: updater => new Promise<ProgressSnapshot>((resolve, reject) => {
      const transaction = database.transaction('progress', updater ? 'readwrite' : 'readonly');
      const store = transaction.objectStore('progress');
      const request = store.get('state');
      let result: ProgressState;
      let failure: unknown;
      request.onsuccess = () => {
        try {
          const previous = request.result === undefined ? recoverFallback() : checkedState(request.result);
          result = updater ? checkedUpdate(updater, previous) : previous;
          if (updater) store.put(result, 'state');
        } catch (error) {
          failure = error;
          transaction.abort();
        }
      };
      transaction.oncomplete = () => resolve({ state: result, storage: 'indexeddb' });
      transaction.onabort = () => reject(failure ?? transaction.error ?? new Error('Progress storage did not complete the change.'));
    }),
  };
}

function browserOptions(): RepositoryOptions {
  const options: RepositoryOptions = {};
  try { options.indexedDB = globalThis.indexedDB; } catch { /* Storage access denied. */ }
  try { options.localStorage = globalThis.localStorage; } catch { /* Storage access denied. */ }
  try { options.locks = globalThis.navigator?.locks; } catch { /* Locks are optional. */ }
  return options;
}

export function createProgressRepository(options = browserOptions()) {
  const databaseName = options.databaseName ?? 'kartuli';
  const fallbackKey = databaseName + ':progress:v1';

  function readLocal(mode: 'recover' | 'fallback'): ProgressState {
    let raw: string | null | undefined;
    try { raw = options.localStorage?.getItem(fallbackKey); } catch (error) {
      if (mode === 'fallback') throw error;
    }
    if (raw == null) return freshProgress();
    try {
      return parseProgressBackup(raw);
    } catch (error) {
      throw new Error('Saved fallback progress could not be read. The existing data is still in storage.', { cause: error });
    }
  }

  async function selectBackend(): Promise<Backend> {
    if (options.indexedDB) {
      let database: IDBDatabase | undefined;
      try {
        database = await openDatabase(options.indexedDB, databaseName);
      } catch (error) {
        // A blocked upgrade or older client can regain the same database instead of starting another profile.
        if (error instanceof DOMException && error.name === 'VersionError') throw error;
      }
      if (database) return indexedBackend(database, () => readLocal('recover'));
    }
    const localStorage = options.localStorage;
    if (localStorage) {
      let available = false;
      try {
        localStorage.getItem(fallbackKey);
        available = true;
      } catch { /* Try the session-only fallback. */ }
      if (available) {
        return {
          async run(updater) {
            const operation = (): ProgressSnapshot => {
              const previous = readLocal('fallback');
              const state = updater ? checkedUpdate(updater, previous) : previous;
              if (updater) localStorage.setItem(fallbackKey, exportProgress(state));
              return { state, storage: 'localstorage' };
            };
            return options.locks ? options.locks.request(fallbackKey, operation) : operation();
          },
        };
      }
    }
    let memory = freshProgress();
    return {
      async run(updater) {
        if (updater) memory = structuredClone(checkedUpdate(updater, structuredClone(memory)));
        return { state: structuredClone(memory), storage: 'memory' };
      },
    };
  }

  let backend: Promise<Backend> | undefined;
  let pending = Promise.resolve();
  function run(updater?: ProgressUpdater): Promise<ProgressSnapshot> {
    const result = pending.then(async () => {
      backend ??= selectBackend().catch(error => {
        backend = undefined;
        throw error;
      });
      return (await backend).run(updater);
    });
    pending = result.then(() => undefined, () => undefined);
    return result;
  }

  return {
    load: () => run(),
    update: (updater: ProgressUpdater) => run(updater),
    async replace(state: ProgressState) {
      const imported = structuredClone(state);
      if (!validProgress(imported)) throw new Error('This backup contains invalid progress data.');
      return run(() => imported);
    },
  };
}

let repository: ReturnType<typeof createProgressRepository> | undefined;
function progressRepository() {
  repository ??= createProgressRepository();
  return repository;
}

export function loadProgress(): Promise<ProgressSnapshot> {
  return progressRepository().load();
}

export function updateProgress(updater: ProgressUpdater): Promise<ProgressSnapshot> {
  return progressRepository().update(updater);
}

export function replaceProgress(state: ProgressState): Promise<ProgressSnapshot> {
  return progressRepository().replace(state);
}
