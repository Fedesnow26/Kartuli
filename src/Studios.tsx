import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpenText, CircleHelp, Clock3, Mic, Square, Trash2 } from 'lucide-react';
import { grammarTopics, lessons, readingPassages, type GrammarTopic, type ReadingPassage } from './content/course';
import { GeorgianText, transliterateGeorgian } from './Conversation';
import { ExerciseCard } from './Learn';
import { addStudyEvent, queueReview, studyDate, type ProgressState } from './progress';
import { itemId, link, PageHeader, PlayPronunciation, Word, type Commit } from './shared';

type StudioProps = { progress: ProgressState; commit: Commit };
const bands = { phrases: 'Phrases', short: 'Short text', connected: 'Connected text' };
const wordPattern = /[ა-ჰ]+/g;

function ReadingPassageView({ passage, progress, commit }: StudioProps & { passage: ReadingPassage }) {
  const [phase, setPhase] = useState<'prepare' | 'reading' | 'questions' | 'result'>('prepare');
  const [started, setStarted] = useState<number>();
  const [seconds, setSeconds] = useState<number>();
  const [interrupted, setInterrupted] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [showTransliteration, setShowTransliteration] = useState(false);
  const [showGlossary, setShowGlossary] = useState(false);
  const [usedHelp, setUsedHelp] = useState(false);
  const [selectedWord, setSelectedWord] = useState<string>();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [savedRecordEligible, setSavedRecordEligible] = useState(false);
  const readingRef = useRef<HTMLDivElement>(null);
  const advanceRef = useRef<HTMLHeadingElement>(null);
  const previous = progress.events.some((event) => event.kind === 'reading' && event.targetId === passage.id);
  const previouslyTimedIndependent = progress.events.some((event) =>
    event.kind === 'reading' && event.targetId === passage.id && event.assistance === 'unaided' && event.wpm !== undefined
  );
  const transliterationMode = progress.settings.transliteration;
  const autoTransliteration = transliterationMode === 'always' || (transliterationMode === 'adaptive' && !previous);
  const words = passage.georgian.match(wordPattern)?.length ?? 0;
  const correct = passage.questions.filter((question) => answers[question.id] === question.answer).length;
  const comprehension = correct / passage.questions.length;
  const wpm = seconds && !interrupted && seconds >= 2 ? Math.round(words / seconds * 60) : undefined;
  const assistance = usedHelp ? 'hinted' : 'unaided';
  const recordEligible = wpm !== undefined && !previouslyTimedIndependent && !usedHelp && passage.questions.length >= 3 && comprehension >= 0.8;

  useEffect(() => {
    if (started === undefined || phase !== 'reading') return;
    const visibilityChanged = () => { if (document.hidden) setInterrupted(true); };
    document.addEventListener('visibilitychange', visibilityChanged);
    return () => document.removeEventListener('visibilitychange', visibilityChanged);
  }, [started, phase]);
  useEffect(() => {
    if (phase === 'reading') readingRef.current?.focus();
    if (phase === 'questions' || phase === 'result') advanceRef.current?.focus();
  }, [phase]);

  const begin = (timed: boolean) => {
    setStarted(timed ? performance.now() : undefined);
    setUsedHelp(autoTransliteration);
    setPhase('reading');
  };
  const finish = () => {
    if (started !== undefined) setSeconds((performance.now() - started) / 1000);
    setPhase('questions');
  };
  const save = async () => {
    setBusy(true);
    const at = Date.now();
    const id = itemId();
    const success = await commit((state) => addStudyEvent(state, {
      id, kind: 'reading', targetId: passage.id, at, date: studyDate(at), score: comprehension, mode: 'auto',
      wpm, durationSeconds: seconds === undefined ? undefined : Math.round(seconds),
      questionCount: passage.questions.length, readingRecordEligible: recordEligible, assistance,
    }));
    setBusy(false);
    if (success) {
      setSavedRecordEligible(recordEligible);
      setPhase('result');
    }
  };
  const repeat = () => {
    setPhase('prepare'); setStarted(undefined); setSeconds(undefined); setInterrupted(false);
    setShowTranslation(false); setShowTransliteration(false); setShowGlossary(false); setUsedHelp(false); setSelectedWord(undefined); setAnswers({});
  };
  return <>
    <PageHeader back={{ to: '/reading', text: 'All reading passages' }} label={bands[passage.band]} title={passage.title} />
    <div className="studio-column">
      {phase === 'prepare' && <section className="panel reading-panel">
        <h2 className="georgian" lang="ka">{passage.georgianTitle}</h2>
        <p>Read the passage, then answer {passage.questions.length} questions about what it says.</p>
        <p className="muted">{previouslyTimedIndependent ? 'A repeat reading is practice. Your first independent timed reading counts towards speed records.' : 'You can read with a timer or go at your own pace.'}</p>
        <div className="tool-row">
          <button type="button" className="button button-primary" onClick={() => begin(true)}><Clock3 size={18} aria-hidden="true" />Start timed reading</button>
          <button type="button" className="button button-secondary" onClick={() => begin(false)}>Continue without timer</button>
        </div>
      </section>}
      {phase === 'reading' && <section className="panel reading-panel" aria-label="Passage">
        <div className="section-header"><h2 className="section-title georgian" lang="ka">{passage.georgianTitle}</h2>
          {started !== undefined && <span className="tag"><Clock3 size={16} aria-hidden="true" />{interrupted ? 'Timer interrupted' : 'Timer running'}</span>}</div>
        <div className={`reading-text reading-${progress.settings.readingSize}`} tabIndex={-1} ref={readingRef} lang="ka">{passage.georgian}</div>
        {(autoTransliteration || showTransliteration) &&
          <p className="roman">{transliterateGeorgian(passage.georgian)}</p>}
        <div className="tool-row reader-aids">
          <button className="text-button" type="button" aria-expanded={showGlossary} onClick={() => { setShowGlossary(!showGlossary); if (!showGlossary) setUsedHelp(true); }}>Glossary</button>
          {!autoTransliteration && transliterationMode !== 'off' && <button className="text-button" type="button" aria-expanded={showTransliteration}
            onClick={() => { setShowTransliteration(!showTransliteration); if (!showTransliteration) setUsedHelp(true); }}>Transliteration</button>}
          <button className="text-button" type="button" aria-expanded={showTranslation} onClick={() => { setShowTranslation(!showTranslation); if (!showTranslation) setUsedHelp(true); }}>Translation</button>
        </div>
        {showGlossary && <div className="example-block">
          <ul className="glossary-list">{passage.glosses.map((entry) => <li key={entry.id}><button className="button button-secondary georgian" lang="ka" type="button" aria-pressed={selectedWord === entry.id} onClick={() => setSelectedWord(entry.id)}>{entry.georgian}</button></li>)}</ul>
          {selectedWord && <p role="status">{passage.glosses.find((entry) => entry.id === selectedWord)?.english}</p>}
        </div>}
        {showTranslation && <div className="example-block reading-translation">{passage.english}</div>}
        <button type="button" className="button button-primary" onClick={finish}>Finish reading <ArrowRight size={17} aria-hidden="true" /></button>
      </section>}
      {(phase === 'questions' || phase === 'result') && <section className="panel reading-panel">
        <h2 ref={advanceRef} tabIndex={-1}>{phase === 'questions' ? 'Comprehension check' : 'Reading results'}</h2>
        {phase === 'result' && <div role="status" className="feedback reading-result">
          <strong>{correct} of {passage.questions.length} correct</strong>
          <span>{wpm === undefined ? 'No reading speed recorded' : `${wpm} words per minute`}</span>
          <span>{savedRecordEligible ? 'Eligible for a personal reading record.' : 'Saved as reading practice.'}</span>
        </div>}
        {passage.questions.map((question) => <fieldset className="choice-group" key={question.id} disabled={phase === 'result'}>
          <legend>{question.prompt}</legend>
          {question.options.map((option) => <label key={option} className="choice-row">
            <input type="radio" name={question.id} value={option} checked={answers[question.id] === option}
              onChange={() => setAnswers({ ...answers, [question.id]: option })} />
            <span lang={/[ა-ჰ]/.test(option) ? 'ka' : undefined}>{option}</span>
          </label>)}
          {phase === 'result' && <div className="feedback">
            <strong>{answers[question.id] === question.answer ? 'Correct' : `Answer: ${question.answer}`}</strong><p>{question.feedback}</p>
          </div>}
        </fieldset>)}
        {phase === 'questions' ? <button className="button button-primary" type="button" disabled={busy || passage.questions.some((question) => !answers[question.id])} onClick={() => void save()}>Check comprehension</button> :
          <div className="tool-row"><button type="button" className="button button-primary" onClick={repeat}>Read again</button><a className="button button-secondary" href={link('/reading')}>Choose another passage</a></div>}
      </section>}
    </div>
  </>;
}

export function Reading({ route, progress, commit }: StudioProps & { route: string }) {
  const [band, setBand] = useState<ReadingPassage['band'] | 'all'>('all');
  const [, , id] = route.split('/');
  const passage = readingPassages.find((item) => item.id === id);
  if (passage) return <ReadingPassageView key={passage.id} passage={passage} progress={progress} commit={commit} />;
  return <>
    <PageHeader label="Practice" title="Reading Lab" description="Read Georgian at your own pace, then check what you understood." />
    {id && <p className="status" role="status">That passage is unavailable. Choose an available text below.</p>}
    <div className="segmented filter-buttons" role="group" aria-label="Passage length">
      <button type="button" aria-pressed={band === 'all'} onClick={() => setBand('all')}>All passages</button>
      {(Object.keys(bands) as Array<ReadingPassage['band']>).map((length) => <button key={length} type="button" aria-pressed={band === length} onClick={() => setBand(length)}>{bands[length]}</button>)}
    </div>
    <div className="practice-grid passage-grid">
      {readingPassages.filter((item) => band === 'all' || item.band === band).map((item) =>
        <a className="panel practice-card" href={link('/reading/' + item.id)} key={item.id}>
          <div className="section-header"><span className="tile-icon"><BookOpenText size={23} strokeWidth={1.7} aria-hidden="true" /></span><span className="tag">{bands[item.band]}</span></div>
          <h2>{item.title}</h2><p className="georgian" lang="ka">{item.georgianTitle}</p><ArrowRight size={18} aria-hidden="true" />
        </a>)}
    </div>
  </>;
}

type ActiveRecording = { recorder: MediaRecorder; stream: MediaStream; session: number };

function Recording() {
  const [state, setState] = useState<'idle' | 'requesting' | 'recording'>('idle');
  const [clip, setClip] = useState<string>();
  const [message, setMessage] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const active = useRef<ActiveRecording>(null);
  const url = useRef<string>(null);
  const generation = useRef(0);
  const supported = typeof MediaRecorder !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia);

  useEffect(() => () => {
    generation.current += 1;
    const recording = active.current;
    if (recording && recording.recorder.state !== 'inactive') recording.recorder.stop();
    recording?.stream.getTracks().forEach((track) => track.stop());
    if (url.current) URL.revokeObjectURL(url.current);
  }, []);
  useEffect(() => {
    if (state !== 'recording') return;
    const start = performance.now();
    const id = window.setInterval(() => {
      const current = Math.floor((performance.now() - start) / 1000);
      setElapsed(current);
      if (current >= 120 && active.current?.recorder.state === 'recording') active.current.recorder.stop();
    }, 250);
    return () => window.clearInterval(id);
  }, [state]);

  const deleteClip = () => {
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = null;
    setClip(undefined);
  };
  const start = async () => {
    setMessage('');
    setState('requesting');
    const session = ++generation.current;
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (generation.current !== session) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const media = stream;
      const recorder = new MediaRecorder(media);
      const chunks: Blob[] = [];
      let failed = false;
      recorder.addEventListener('dataavailable', (event) => {
        if (event.data.size) chunks.push(event.data);
      });
      recorder.addEventListener('stop', () => {
        media.getTracks().forEach((track) => track.stop());
        if (active.current?.session === session) active.current = null;
        if (generation.current !== session || failed) return;
        setState('idle');
        if (!chunks.length) return setMessage('No audio was captured. You can try again or practise without a microphone.');
        deleteClip();
        url.current = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType || chunks[0].type }));
        setClip(url.current);
      });
      recorder.addEventListener('error', () => {
        failed = true;
        media.getTracks().forEach((track) => track.stop());
        if (active.current?.session === session) active.current = null;
        if (generation.current === session) {
          setState('idle');
          setMessage('Recording stopped unexpectedly. You can try again or continue aloud without recording.');
        }
      });
      recorder.start();
      active.current = { recorder, stream: media, session };
      setElapsed(0);
      setState('recording');
    } catch (error) {
      stream?.getTracks().forEach((track) => track.stop());
      if (generation.current !== session) return;
      setMessage(error instanceof DOMException && error.name === 'NotAllowedError' ?
        'Microphone access was declined. You can continue aloud without recording.' :
        'A microphone could not be opened. You can continue aloud without recording.');
      setState('idle');
    }
  };

  return <section className="recording-block" aria-label="Optional recording">
    <h3>Listen back to your response</h3>
    <p className="muted">Recordings stay in this tab and disappear when you leave this exercise. They are never uploaded or included in a backup.</p>
    {!supported ? <p role="status">Recording is unavailable in this browser. Practise aloud and use the checklist below.</p> :
      <div className="tool-row">
        {state === 'recording' ? <button type="button" className="button button-secondary" onClick={() => {
          const recorder = active.current?.recorder;
          if (recorder?.state === 'recording') recorder.stop();
        }}><Square size={17} aria-hidden="true" />Stop recording <span aria-hidden="true">{elapsed}s</span></button> :
          <button type="button" className="button button-secondary" disabled={state === 'requesting'} onClick={() => void start()}>
            <Mic size={18} aria-hidden="true" />{state === 'requesting' ? 'Opening microphone…' : 'Start recording'}
          </button>}
      </div>}
    {message && <p className="status" role="status">{message}</p>}
    {clip && <div className="audio-playback"><audio aria-label="Your speaking recording" controls src={clip} /><button type="button" className="button button-secondary" onClick={deleteClip}><Trash2 size={17} aria-hidden="true" />Delete recording</button></div>}
  </section>;
}

export function Speaking({ route, progress, commit }: StudioProps & { route: string }) {
  const selected = route.split('/')[2];
  const selectedLesson = lessons.find((lesson) => lesson.id === selected) ?? lessons[0];
  return <><PageHeader label="Practice" title="Speaking Studio" description="Try a short spoken response, then compare it with a Georgian reference." />
    <div className="studio-column">
      <label className="field prompt-picker">Speaking challenge
        <select value={selectedLesson.id} onChange={(event) => { window.location.hash = link('/speaking/' + event.target.value); }}>{lessons.map((lesson) => <option key={lesson.id} value={lesson.id}>{lesson.title}</option>)}</select>
      </label>
      <SpeakingChallenge key={selectedLesson.id} lesson={selectedLesson} progress={progress} commit={commit} />
    </div></>;
}

function SpeakingChallenge({ lesson, progress, commit }: StudioProps & { lesson: typeof lessons[number] }) {
  const [show, setShow] = useState(false);
  const [recorded, setRecorded] = useState(false);
  const [items, setItems] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const prompt = lesson.speaking;
  const save = async () => {
    setBusy(true);
    const at = Date.now();
    const id = itemId();
    const success = await commit((state) => addStudyEvent(state, {
      id, kind: 'speaking', targetId: lesson.id, at, date: studyDate(at), mode: 'self', score: items.length / prompt.checklist.length,
    }));
    setBusy(false);
    setRecorded(success);
  };
  return <section className="panel reading-panel">
    <h2>{lesson.title}</h2><p className="studio-prompt">{prompt.prompt}</p>
    <Recording />
    <button className="text-button" aria-expanded={show} type="button" onClick={() => setShow(!show)}>{show ? 'Hide model response' : 'Show model response'}</button>
    {show && <div className="example-block"><Word georgian={prompt.reference} roman={transliterateGeorgian(prompt.reference)} mode={progress.settings.transliteration} />
      <PlayPronunciation text={prompt.reference} enabled={progress.settings.audioEnabled} /></div>}
    <fieldset className="choice-group" disabled={recorded || busy}><legend>Self-assessment</legend>
      <p className="muted">Check the parts you managed. You can save the attempt even if you are still practising.</p>
      {prompt.checklist.map((criterion) => <label className="check-line choice-row" key={criterion}>
        <input type="checkbox" checked={items.includes(criterion)} onChange={(event) => setItems(event.target.checked ? [...items, criterion] : items.filter((item) => item !== criterion))} />{criterion}
      </label>)}
    </fieldset>
    {recorded ? <p role="status" className="feedback">Speaking practice saved as self-assessed.</p> :
      <button className="button button-primary" type="button" disabled={busy} onClick={() => void save()}>Save speaking practice</button>}
  </section>;
}

export function Grammar({ route, progress, commit }: StudioProps & { route: string }) {
  const selected = route.split('/')[2];
  const topic = grammarTopics.find((item) => item.id === selected) ?? grammarTopics[0];
  return <>
    <PageHeader label="Practice" title="Grammar Lab" description="See how a Georgian expression works, then try the pattern yourself." />
    <div className="studio-column">
      <label className="field prompt-picker">Grammar topic
        <select value={topic.id} onChange={(event) => { window.location.hash = link('/grammar/' + event.target.value); }}>{grammarTopics.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select>
      </label>
      <GrammarPractice key={topic.id} topic={topic} progress={progress} commit={commit} />
    </div>
  </>;
}

function GrammarPractice({ topic, progress, commit }: StudioProps & { topic: GrammarTopic }) {
  const [index, setIndex] = useState(0);
  const active = topic.practice[index];
  return <>
    <section className="panel reading-panel">
      <h2>{topic.title}</h2><p className="studio-prompt">{topic.summary}</p>
      {topic.examples.map((example) => <div className="example-block" key={example.georgian}>
        <GeorgianText text={example.georgian} transliteration={progress.settings.transliteration} />
        <p>{example.english}</p><p className="muted">{example.note}</p>
      </div>)}
      <p className="status grammar-mistake"><CircleHelp size={20} aria-hidden="true" /><span><strong>Watch for this</strong><br />{topic.commonMistake}</span></p>
    </section>
    {active ? <ExerciseCard key={active.id} exercise={active} settings={progress.settings}
      continuation={index + 1 === topic.practice.length ? 'Finish practice' : 'Next exercise'}
      onContinue={async (outcome) => {
        const at = Date.now();
        const id = itemId();
        const saved = await commit((state) => {
          const result = addStudyEvent(state, { id, kind: 'grammar', targetId: active.id, at, date: studyDate(at), mode: outcome.mode, score: outcome.score, assistance: outcome.assistance });
          return outcome.score === 0 ? queueReview(result, active.id, 'context', at) : result;
        });
        if (saved) setIndex(index + 1);
        return saved;
      }} /> :
      <div className="panel empty-state"><h2>Practice complete</h2><p role="status">This grammar practice is saved.</p>
        <button className="button button-secondary" type="button" onClick={() => setIndex(0)}>Practise again</button></div>}
  </>;
}
