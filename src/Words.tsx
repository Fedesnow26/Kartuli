import { useState } from 'react';
import { ArrowRight, Book, ChevronDown, ChevronUp, Heart, RotateCcw, Search } from 'lucide-react';
import rawVocabulary from './content/vocabulary.json';
import { lessons, type Exercise } from './content/course';
import { transliterateGeorgian } from './Conversation';
import { dueReviews, queueReview, rateReview, resetReview, reviewKey, setReviewOverride, type ProgressState, type Rating, type ReviewCard, type ReviewDirection } from './progress';
import { formatDate, itemId, link, PageHeader, PlayPronunciation, Word, type Commit } from './shared';

const vocabulary = rawVocabulary;
const parts = ['All words', 'Nouns', 'Verbs', 'Adjectives', 'Expressions'] as const;
const partKey = { 'All words': '', Nouns: 'noun', Verbs: 'verb', Adjectives: 'adjective', Expressions: 'expression' } as const;
const forms = { 'ka-en': 'Georgian to English', 'en-ka': 'English to Georgian', context: 'In context' };
const phrases = lessons.flatMap((lesson) => lesson.vocabulary.map((phrase) => ({
  ...phrase, pos: 'expression', transliteration: transliterateGeorgian(phrase.georgian), topic: lesson.id,
})));
type Entry = (typeof vocabulary)[number] | (typeof phrases)[number];
const entries: Entry[] = [...vocabulary, ...phrases];
const entryIndex = new Map(entries.map((entry) => [entry.id, entry]));
const exerciseIndex = new Map<string, Exercise>(lessons.flatMap((lesson) =>
  [...lesson.practice, ...lesson.assessment, ...lesson.grammar.practice].map((exercise) => [exercise.id, exercise] as const)
));
const displayPos: Record<string, string> = { noun: 'Noun', verb: 'Verb', adjective: 'Adjective', expression: 'Expression' };
const retained = (card?: ReviewCard) => Boolean(card && (card.override ? card.override === 'retained' : card.retained));
const normalize = (value: string) => value.normalize('NFC').toLocaleLowerCase().replace(/[ʼ’‘]/g, "'").trim();

function EntryDetail({ entry, progress, commit }: { entry: Entry; progress: ProgressState; commit: Commit }) {
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [direction, setDirection] = useState<ReviewDirection>('en-ka');
  const [confirmReset, setConfirmReset] = useState(false);
  const card = progress.reviews[reviewKey(entry.id, direction)];
  const change = async (action: Parameters<Commit>[0], message: string, start = false) => {
    setBusy(true);
    const success = await commit(action);
    setBusy(false);
    if (!success) return;
    if (start) window.location.hash = link('/review/' + direction + '/' + entry.id);
    else setNotice(message);
  };
  return <div className="entry-details">
    {'exampleGeorgian' in entry && <div className="example-block">
      <span className="eyebrow">In context</span>
      <p className="georgian" lang="ka">{entry.exampleGeorgian}</p><p>{entry.exampleEnglish}</p>
    </div>}
    {'notes' in entry && entry.notes && <p className="status">{entry.notes}</p>}
    {'verificationStatus' in entry && <p className="muted entry-source">Supplied vocabulary · {entry.verificationStatus === 'needs_review' ? 'Form or example flagged for review' : 'Native-speaker review pending'}</p>}
    <PlayPronunciation text={entry.georgian} enabled={progress.settings.audioEnabled} />
    <div className="tool-row">
      <label className="field">Flashcard direction
        <select value={direction} onChange={(event) => {
          setDirection(event.target.value as ReviewDirection);
          setConfirmReset(false);
          setNotice('');
        }}><option value="en-ka">English to Georgian</option><option value="ka-en">Georgian to English</option></select>
      </label>
      <button className="button button-primary" type="button" disabled={busy} onClick={() =>
        void change((state) => queueReview(state, entry.id, direction, Date.now()), '', true)}>
        Practise flashcard <ArrowRight size={17} aria-hidden="true" />
      </button>
    </div>
    {card && <details className="result-details"><summary>Review history and settings</summary>
      <p>{card.reviews} recalls · {card.errors} missed · {retained(card) ? 'Retained' : 'Practising'}{card.override ? ' (manual)' : ''} · Due {formatDate(card.dueAt)}</p>
      <label className="field">Mastery
        <select value={card.override ?? 'automatic'} disabled={busy} onChange={(event) => {
          const value = event.target.value as 'automatic' | 'retained' | 'practicing';
          void change((state) => setReviewOverride(state, entry.id, direction, value === 'automatic' ? undefined : value), 'Mastery setting saved.');
        }}><option value="automatic">Use review history</option><option value="retained">Mark retained</option><option value="practicing">Mark practising</option></select>
      </label>
      {confirmReset ? <div className="tool-row"><p>Reset the schedule for this direction? Your activity history stays available.</p>
        <button type="button" className="button button-secondary" disabled={busy} onClick={() => {
          setConfirmReset(false);
          void change((state) => resetReview(state, entry.id, direction, Date.now()), 'Review schedule reset.');
        }}>Confirm reset</button><button type="button" className="text-button" onClick={() => setConfirmReset(false)}>Cancel</button></div> :
        <button type="button" className="text-button" onClick={() => setConfirmReset(true)}>Reset schedule</button>}
    </details>}
    {notice && <p role="status">{notice}</p>}
  </div>;
}

export function Vocabulary({ progress, commit }: { progress: ProgressState; commit: Commit }) {
  const [query, setQuery] = useState('');
  const [part, setPart] = useState<(typeof parts)[number]>('All words');
  const [kind, setKind] = useState('all');
  const [topic, setTopic] = useState('');
  const [open, setOpen] = useState<string>();
  const [amount, setAmount] = useState(24);
  const [favoriteBusy, setFavoriteBusy] = useState<string>();
  const favorites = new Set(progress.favorites);
  const dueIds = new Set(dueReviews(progress).map((card) => card.targetId));
  const reviewedIds = new Set(Object.values(progress.reviews).filter((card) => card.reviews > 0).map((card) => card.targetId));
  const difficultIds = new Set(Object.values(progress.reviews).filter((card) => card.errors > 0 && !retained(card)).map((card) => card.targetId));
  const masteredIds = new Set(Object.values(progress.reviews).filter(retained).map((card) => card.targetId));
  const needle = normalize(query);
  const results = entries.filter((entry) => (!partKey[part] || entry.pos === partKey[part]) &&
    (!topic || ('topic' in entry && (topic === 'A1' || entry.topic === topic))) &&
    (!needle || [entry.georgian, entry.english, entry.transliteration].some((value) => normalize(value).includes(needle))) &&
    (kind === 'all' || (kind === 'favorites' && favorites.has(entry.id)) ||
      (kind === 'due' && dueIds.has(entry.id)) || (kind === 'new' && !reviewedIds.has(entry.id)) ||
      (kind === 'difficult' && difficultIds.has(entry.id)) || (kind === 'retained' && masteredIds.has(entry.id))));

  const favorite = async (id: string) => {
    setFavoriteBusy(id);
    await commit((state) => ({ ...state, favorites: state.favorites.includes(id) ? state.favorites.filter((item) => item !== id) : [...state.favorites, id] }));
    setFavoriteBusy(undefined);
  };
  return <>
    <PageHeader label="Practice" title="Vocabulary" description="Look up Georgian words and expressions, read them in context, and practise recalling them." />
    <section className="panel word-browser" aria-label="Vocabulary filters">
      <div className="toolbar vocabulary-toolbar">
        <label className="field search-field">Search vocabulary<span className="search-input"><Search size={18} aria-hidden="true" />
          <input type="search" value={query} placeholder="Georgian, English, or transliteration" onChange={(event) => { setQuery(event.target.value); setAmount(24); }} /></span></label>
        <label className="field">Review status
          <select value={kind} onChange={(event) => { setKind(event.target.value); setAmount(24); }}>
            <option value="all">Any status</option><option value="favorites">Favorites</option><option value="due">Due for review</option>
            <option value="new">New</option><option value="difficult">Difficult</option><option value="retained">Retained</option>
          </select>
        </label>
        <label className="field">Level or lesson topic
          <select value={topic} onChange={(event) => { setTopic(event.target.value); setAmount(24); }}>
            <option value="">All entries</option><option value="A1">A1 course expressions</option>{lessons.map((lesson) => <option key={lesson.id} value={lesson.id}>{lesson.title}</option>)}
          </select>
        </label>
      </div>
      <div className="segmented filter-buttons" role="group" aria-label="Part of speech">
        {parts.map((item) => <button key={item} type="button" aria-pressed={part === item} onClick={() => { setPart(item); setAmount(24); }}>{item}</button>)}
      </div>
    </section>
    <p className="muted result-count" role="status">{results.length} {results.length === 1 ? 'entry' : 'entries'}</p>
    {!results.length && <div className="panel empty-state"><Book size={23} aria-hidden="true" /><h2>No matching words</h2><p>Change your search or filters to see more entries.</p>
      <button className="button button-secondary" type="button" onClick={() => { setQuery(''); setPart('All words'); setKind('all'); setTopic(''); }}>Clear filters</button></div>}
    <ul className="list-stack vocabulary-list">
      {results.slice(0, amount).map((entry) => <li className="panel vocabulary-entry" key={entry.id}>
        <div className="vocabulary-row">
          <div className="word-title">
            <Word key={entry.id} georgian={entry.georgian} roman={entry.transliteration} mode={progress.settings.transliteration} retained={masteredIds.has(entry.id)} />
            <strong>{entry.english}</strong>
          </div>
          <div className="word-actions">
            <span className="tag">{displayPos[entry.pos]}</span>
            <button type="button" className="icon-button" disabled={favoriteBusy === entry.id} aria-pressed={favorites.has(entry.id)}
              aria-label={`Favorite ${entry.georgian}`} onClick={() => void favorite(entry.id)}>
              <Heart size={20} fill={favorites.has(entry.id) ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
            <button type="button" className="icon-button" aria-expanded={open === entry.id} aria-controls={`entry-${entry.id}`}
              aria-label={`Details for ${entry.georgian}`} onClick={() => setOpen(open === entry.id ? undefined : entry.id)}>
              {open === entry.id ? <ChevronUp size={20} aria-hidden="true" /> : <ChevronDown size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
        <div id={`entry-${entry.id}`} hidden={open !== entry.id}>
          {open === entry.id && <EntryDetail entry={entry} progress={progress} commit={commit} />}
        </div>
      </li>)}
    </ul>
    {amount < results.length && <button className="button button-secondary more-results" type="button" onClick={() => setAmount(amount + 24)}>Show more words</button>}
  </>;
}

function resolveCard(card: ReviewCard) {
  const entry = entryIndex.get(card.targetId);
  if (entry) return card.direction === 'ka-en' ?
    { prompt: entry.georgian, promptKa: true, reference: entry.english, referenceKa: false } :
    { prompt: entry.english, promptKa: false, reference: entry.georgian, referenceKa: true };
  const exercise = exerciseIndex.get(card.targetId);
  if (!exercise) return null;
  const reference = exercise.kind === 'choice' ? exercise.answer : exercise.kind === 'open' ? exercise.reference : exercise.answers[0];
  return { prompt: exercise.prompt, promptKa: false, reference, referenceKa: /[ა-ჰ]/.test(reference), note: exercise.feedback };
}

function Flashcard({ card, progress, commit, next }: {
  card: ReviewCard; progress: ProgressState; commit: Commit; next: () => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [hint, setHint] = useState(false);
  const [busy, setBusy] = useState(false);
  const content = resolveCard(card);
  if (!content) return null;
  const roman = content.promptKa ? transliterateGeorgian(content.prompt) : '';
  const shownBySetting = progress.settings.transliteration === 'always' ||
    (progress.settings.transliteration === 'adaptive' && !retained(card));
  const submit = async (rating: Rating) => {
    setBusy(true);
    const success = await commit((state) => rateReview(state, {
      eventId: itemId(), at: Date.now(), rating, targetId: card.targetId, direction: card.direction, expectedRevision: card.revision,
      assistance: !attempted ? 'answer_revealed' : hint || (roman && shownBySetting) ? 'hinted' : 'unaided',
    }));
    setBusy(false);
    if (success) next();
  };
  return <div className="panel exercise-card flashcard">
    <p className="eyebrow">{forms[card.direction]}</p>
    <p className={content.promptKa ? 'flash-prompt georgian' : 'flash-prompt'} lang={content.promptKa ? 'ka' : undefined}>{content.prompt}</p>
    {roman && shownBySetting && <p className="roman">{roman}</p>}
    {roman && !shownBySetting && progress.settings.transliteration !== 'off' && !revealed && <button type="button" className="text-button" onClick={() => setHint(true)} disabled={hint}>Show transliteration</button>}
    {hint && <p className="roman">{roman}</p>}
    {!revealed ? <div className="stack-sm">
      <p className="muted">Try to recall the answer before turning the card.</p>
      <label className="check-line"><input type="checkbox" checked={attempted} onChange={(event) => setAttempted(event.target.checked)} />I tried to recall it</label>
      <button type="button" className="button button-primary" onClick={() => setRevealed(true)}>Show answer</button>
    </div> : <div className="stack-sm">
      <div className="feedback"><p className="eyebrow">Reference answer</p><p className={content.referenceKa ? 'georgian' : ''} lang={content.referenceKa ? 'ka' : undefined}>{content.reference}</p>
        {'note' in content && <p>{content.note}</p>}</div>
      <p className="muted">How well did you remember it?</p>
      <div className="review-ratings" role="group" aria-label="Recall rating">
        {(['again', 'hard', 'good', 'easy'] as const).map((rating) => <button className={`button ${rating === 'good' ? 'button-primary' : 'button-secondary'}`}
          disabled={busy} key={rating} type="button" onClick={() => void submit(rating)}>{rating[0].toUpperCase() + rating.slice(1)}</button>)}
      </div>
    </div>}
  </div>;
}

export function Review({ route, progress, commit }: { route: string; progress: ProgressState; commit: Commit }) {
  const [direction, setDirection] = useState<'all' | ReviewDirection>('all');
  const [, refresh] = useState(0);
  const allDue = dueReviews(progress).filter(resolveCard);
  const [, , requestedDirection, requestedTarget] = route.split('/');
  const requested = allDue.find((card) => card.direction === requestedDirection && card.targetId === requestedTarget);
  const filtered = allDue.filter((item) => direction === 'all' || item.direction === direction);
  const card = requested ?? filtered[0];
  const nextScheduled = Object.values(progress.reviews).filter((item) => resolveCard(item) && item.dueAt > Date.now()).sort((left, right) => left.dueAt - right.dueAt)[0];
  return <>
    <PageHeader title="Review" description="Bring words, expressions, and tricky lesson patterns back to mind." />
    <div className="review-layout">
      <section>
        <div className="tool-row review-toolbar"><h2 className="section-title">{allDue.length} {allDue.length === 1 ? 'card' : 'cards'} due</h2>
          {allDue.length > 0 && !requested && <label className="field compact-field">Review direction
            <select value={direction} onChange={(event) => setDirection(event.target.value as typeof direction)}>
              <option value="all">All directions</option>{Object.entries(forms).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
            </select></label>}
        </div>
        {card ? <Flashcard key={reviewKey(card.targetId, card.direction) + ':' + card.revision} card={card} progress={progress} commit={commit}
          next={() => { if (requested) window.location.hash = link('/review'); }} /> :
          <div className="panel empty-state"><RotateCcw size={30} aria-hidden="true" />
            <h2>{allDue.length ? 'No cards due in this direction' : 'You’re caught up'}</h2>
            <p>{nextScheduled ? `Your next card is due on ${formatDate(nextScheduled.dueAt)}.` : 'Add a flashcard from Vocabulary or practise a lesson to start your queue.'}</p>
            <div className="tool-row">{allDue.length ? <button className="button button-secondary" type="button" onClick={() => setDirection('all')}>Show all directions</button> :
              <a className="button button-primary" href={link('/vocabulary')}>Browse vocabulary <ArrowRight size={17} aria-hidden="true" /></a>}
              <button className="text-button" type="button" onClick={() => refresh((value) => value + 1)}>Check again</button></div>
          </div>}
      </section>
      <aside className="panel review-guide"><h2>Rate your recall</h2><dl>
        <dt>Again</dt><dd>I couldn’t remember it.</dd><dt>Hard</dt><dd>I got it with effort.</dd>
        <dt>Good</dt><dd>I remembered it after thinking.</dd><dt>Easy</dt><dd>It came to me straight away.</dd>
      </dl></aside>
    </div>
  </>;
}
