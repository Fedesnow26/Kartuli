import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, CircleCheck, Clock3, GraduationCap, Languages, Lightbulb, RotateCcw, Target } from 'lucide-react'
import { conversations, lessons, type Exercise } from './content/course'
import { GeorgianText, normalizeAnswer, ScenarioPractice, transliterateGeorgian, type CommitProgress, type StudyRouteProps } from './Conversation'
import { addStudyEvent, queueReview, studyDate, type ProgressState } from './progress'
import { itemId } from './shared'
import './lesson.css'

const georgianCharacters = /[\u10d0-\u10ff]/u
const terminalStage = 9
const stages = ['Context', 'Vocabulary', 'Dialogue', 'Grammar discovery', 'Guided practice', 'Active production', 'Conversation', 'Speaking', 'Assessment', 'Review']
const letters = 'აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ'
const contrasts = [['თ', 'ტ'], ['ქ', 'კ'], ['ფ', 'პ'], ['ც', 'წ'], ['ჩ', 'ჭ']]
const upcomingLevels = [{ level: 'A2', title: 'Everyday conversations' }, { level: 'B1', title: 'Independent communication' }, { level: 'B2', title: 'More nuanced conversation' }]

type Lesson = (typeof lessons)[number]
type Settings = ProgressState['settings']
export type ExerciseOutcome = { score?: number; mode: 'auto' | 'self'; assistance: 'unaided' | 'hinted' | 'answer_revealed' }

function LanguageText({ text }: { text: string }) {
  return <span>{text.split(/([\u10d0-\u10ff]+(?:\s+[\u10d0-\u10ff]+)*)/u).map((part, index) => georgianCharacters.test(part) ? <span key={index} lang="ka">{part}</span> : part)}</span>
}

function Action({ children = 'Continue', onClick, disabled }: { children?: ReactNode; onClick: () => void; disabled?: boolean }) {
  return <button type="button" className="button button-primary" onClick={onClick} disabled={disabled}>{children} <ArrowRight size={17} aria-hidden="true" /></button>
}

export function ExerciseCard({ exercise, settings, onContinue, continuation = 'Continue' }: {
  exercise: Exercise
  settings: Settings
  onContinue: (outcome: ExerciseOutcome) => Promise<boolean> | boolean | void
  continuation?: string
}) {
  const [answer, setAnswer] = useState('')
  const [ordered, setOrdered] = useState<number[]>([])
  const [hint, setHint] = useState(false)
  const [assessment, setAssessment] = useState<ExerciseOutcome | null>(null)
  const [checks, setChecks] = useState<number[]>([])
  const [busy, setBusy] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const isOpen = exercise.kind === 'open'
  const selectedAnswer = exercise.kind === 'order' ? ordered.map(index => exercise.tokens[index]).join(' ') : answer
  const hasAnswer = exercise.kind === 'order' ? ordered.length > 0 : Boolean(answer.trim())
  const references = exercise.kind === 'choice' ? [exercise.answer] : exercise.kind === 'open' ? [exercise.reference] : exercise.answers

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!hasAnswer || assessment) return
    if (isOpen) {
      setAssessment({ mode: 'self', assistance: 'unaided' })
      return
    }
    const correct = exercise.kind === 'choice' ? answer === exercise.answer : references.some(reference => normalizeAnswer(reference) === normalizeAnswer(selectedAnswer))
    setAssessment({ score: Number(correct), mode: 'auto', assistance: hint ? 'hinted' : 'unaided' })
  }

  async function advance() {
    if (!assessment || busy) return
    const outcome = isOpen && exercise.checklist.length && hasAnswer ? { ...assessment, score: checks.length / exercise.checklist.length } : assessment
    setBusy(true)
    setSaveError(false)
    const saved = await onContinue(outcome)
    setBusy(false)
    if (saved === false) setSaveError(true)
  }

  return (
    <section className="study-card study-exercise">
      <h2><LanguageText text={exercise.prompt} /></h2>
      <form className="study-form" onSubmit={submit}>
        {exercise.kind === 'choice' ? (
          <fieldset>
            <legend className="study-field-caption">Choose one answer</legend>
            <div className="study-options">
              {exercise.options.map((option, index) => <label key={option} className={`study-option${answer === option ? ' selected' : ''}`}><input type="radio" name={exercise.id} value={option} checked={answer === option} onChange={() => setAnswer(option)} disabled={Boolean(assessment)} /><span className="study-option-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span><LanguageText text={option} /></label>)}
            </div>
          </fieldset>
        ) : exercise.kind === 'order' ? (
          <div className="study-order">
            <div className="study-order-answer" role="group" aria-label="Your sentence">
              {ordered.length ? ordered.map((token, position) => <button key={token} type="button" className="study-token" lang="ka" aria-label={`Remove ${exercise.tokens[token]}, position ${position + 1}`} onClick={() => setOrdered(ordered.filter((_, index) => index !== position))} disabled={Boolean(assessment)}>{exercise.tokens[token]}</button>) : <span className="muted">Choose words below to build a sentence.</span>}
            </div>
            <div className="study-order-bank" role="group" aria-label="Available words">
              {exercise.tokens.map((token, index) => <button type="button" className="study-token" lang="ka" key={index} onClick={() => setOrdered([...ordered, index])} disabled={ordered.includes(index) || Boolean(assessment)}>{token}</button>)}
            </div>
            {!assessment && ordered.length > 0 && <button className="study-text-link" type="button" onClick={() => setOrdered([])}>Start over</button>}
          </div>
        ) : (
          <>
            <label htmlFor={`answer-${exercise.id}`}>{isOpen ? 'Your response in Georgian' : 'Your answer'}</label>
            <textarea autoComplete="off" lang={references.some(reference => georgianCharacters.test(reference)) ? 'ka' : 'en'} id={`answer-${exercise.id}`} rows={isOpen ? 3 : 2} value={answer} onChange={event => setAnswer(event.target.value)} readOnly={Boolean(assessment)} />
          </>
        )}
        {!assessment && (
          <div className="study-actions">
            <button type="submit" className="button button-primary" disabled={!hasAnswer}>{isOpen ? 'Compare with example' : 'Check answer'} <ArrowRight size={16} aria-hidden="true" /></button>
            {exercise.kind === 'text' && exercise.hint && <button className="button button-quiet" type="button" aria-expanded={hint} onClick={() => setHint(true)}><Lightbulb size={17} aria-hidden="true" /> {hint ? 'Hint shown' : 'Show hint'}</button>}
            {isOpen && <button className="button button-quiet" type="button" onClick={() => setAssessment({ mode: 'self', assistance: 'answer_revealed' })}>See an example</button>}
          </div>
        )}
      </form>
      {hint && exercise.kind === 'text' && !assessment && <p className="study-hint" role="status">{exercise.hint}</p>}
      {assessment && (
        <div className={`study-feedback${assessment.score === 0 ? ' study-feedback-correction' : ''}`}>
          <div role="status">
            <strong>{isOpen ? 'Compare and self-check' : assessment.score === 1 ? 'Correct' : 'Review this answer'}</strong>
            <p>{exercise.feedback}</p>
            <ul className="study-reference">
              {references.map(reference => <li key={reference}>{georgianCharacters.test(reference) ? <GeorgianText text={reference} transliteration={settings.transliteration} /> : reference}</li>)}
            </ul>
          </div>
          {isOpen && exercise.checklist.length > 0 && (
            <fieldset>
              <legend>{hasAnswer ? 'Which goals did your response meet?' : 'What to include in a response'}</legend>
              {hasAnswer ? <div className="study-checks">{exercise.checklist.map((criterion, index) => <label key={criterion}><input type="checkbox" checked={checks.includes(index)} onChange={event => setChecks(event.target.checked ? [...checks, index] : checks.filter(check => check !== index))} /> {criterion}</label>)}</div> : <ul>{exercise.checklist.map(criterion => <li key={criterion}>{criterion}</li>)}</ul>}
            </fieldset>
          )}
          {saveError && <p className="study-error" role="alert">Progress could not be saved. Try continuing again.</p>}
          <Action disabled={busy} onClick={advance}>{busy ? 'Saving…' : continuation}</Action>
        </div>
      )}
    </section>
  )
}

function PhaseHeading({ title, children }: { title: string; children?: ReactNode }) {
  return <header className="phase-heading"><h2>{title}</h2>{children && <p>{children}</p>}</header>
}

function LessonVocabulary({ lesson, progress, commit }: { lesson: Lesson; progress: ProgressState; commit: CommitProgress }) {
  const [pending, setPending] = useState<string | null>(null)
  const [error, setError] = useState('')
  async function queue(id: string) {
    if (pending) return
    setPending(id)
    setError('')
    const at = Date.now()
    const saved = await commit(state => queueReview(state, id, 'en-ka', at))
    if (!saved) setError('The phrase could not be saved. Try adding it again.')
    setPending(null)
  }
  return (
    <div>
      <PhaseHeading title="Words and expressions">Read each phrase aloud and add any you want to recall later.</PhaseHeading>
      <div className="study-vocabulary">
        {lesson.vocabulary.map(phrase => {
          const card = progress.reviews[`en-ka:${phrase.id}`]
          const familiar = Boolean(card?.override ? card.override === 'retained' : card?.retained)
          return <div key={phrase.id} className="study-vocabulary-row"><div><GeorgianText text={phrase.georgian} transliteration={progress.settings.transliteration} familiar={familiar} /><p>{phrase.english}</p></div><button className="button button-secondary" onClick={() => queue(phrase.id)} disabled={Boolean(card) || pending !== null} aria-label={`${card ? 'Added to review' : 'Add to review'}: ${phrase.english}`}>{card ? <><Check size={16} aria-hidden="true" /> Added</> : pending === phrase.id ? 'Saving…' : 'Add to review'}</button></div>
        })}
      </div>
      {error && <p className="study-error" role="alert">{error}</p>}
    </div>
  )
}

function SpeakingStage({ lesson, settings, onContinue }: { lesson: Lesson; settings: Settings; onContinue: (outcome: ExerciseOutcome) => void }) {
  const [checks, setChecks] = useState<number[]>([])
  const [modelShown, setModelShown] = useState(false)
  const speaking = lesson.speaking
  return (
    <div className="study-card study-speaking">
      <PhaseHeading title="Say it aloud">{speaking.prompt}</PhaseHeading>
      <details className="study-disclosure" onToggle={event => { if (event.currentTarget.open) setModelShown(true) }}><summary>Show a model response</summary><GeorgianText text={speaking.reference} transliteration={settings.transliteration} /></details>
      <fieldset>
        <legend>Review your response</legend>
        <div className="study-checks">{speaking.checklist.map((criterion, index) => <label key={criterion}><input type="checkbox" checked={checks.includes(index)} onChange={event => setChecks(event.target.checked ? [...checks, index] : checks.filter(check => check !== index))} /> {criterion}</label>)}</div>
      </fieldset>
      <Action onClick={() => onContinue({ score: speaking.checklist.length ? checks.length / speaking.checklist.length : undefined, mode: 'self', assistance: modelShown ? 'answer_revealed' : 'unaided' })}>Save self-assessment</Action>
    </div>
  )
}

function LessonRunner({ lesson, progress, commit }: { lesson: Lesson; progress: ProgressState; commit: CommitProgress }) {
  const record = progress.lessons[lesson.id]
  const stage = Math.min(terminalStage, record?.stageIndex ?? 0)
  const step = record?.itemIndex ?? 0
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const scenario = conversations.find(item => item.id === lesson.conversationId)
  const nextLesson = lessons[lessons.findIndex(item => item.id === lesson.id) + 1]
  const [revisiting, setRevisiting] = useState(false)
  const page = useRef<HTMLDivElement>(null)
  const checkpoint = `${stage}:${step}:${Boolean(record?.complete)}`
  const previousCheckpoint = useRef(checkpoint)
  const answerItems = stage === 4 ? lesson.practice : stage === 5 ? [lesson.production] : stage === 8 ? lesson.assessment : null
  const exercise = answerItems?.[step]
  useEffect(() => {
    if (previousCheckpoint.current === checkpoint) return
    previousCheckpoint.current = checkpoint
    const heading = page.current?.querySelector<HTMLElement>('.lesson-stage h2, .lesson-complete h2')
    if (heading) {
      heading.tabIndex = -1
      heading.focus()
    }
  }, [checkpoint])

  async function save(nextStage: number, nextItem = 0, outcome?: ExerciseOutcome, completed = false) {
    if (saving) return false
    setSaving(true)
    setSaveError(false)
    const at = Date.now()
    const saved = await commit(state => {
      const current = state.lessons[lesson.id]
      if (current?.complete || (current?.stageIndex ?? 0) !== stage || (current?.itemIndex ?? 0) !== step) return state
      let nextState = state
      if (outcome) {
        const kind = exercise ? 'attempt' : 'speaking'
        const targetId = exercise?.id ?? `${lesson.id}-speaking`
        nextState = addStudyEvent(nextState, { ...outcome, id: `${lesson.id}-${stage}-${step}`, kind, targetId, at, date: studyDate(at) })
        if (exercise && outcome.mode === 'auto' && outcome.score === 0) nextState = queueReview(nextState, exercise.id, 'context', at)
      }
      let assessment = current?.assessment
      if (stage === 8 && nextStage === 9) {
        const results = nextState.events.filter(event => event.kind === 'attempt' && event.id.startsWith(`${lesson.id}-8-`) && event.mode === 'auto' && event.score !== undefined)
        if (results.length) assessment = results.reduce((sum, event) => sum + (event.score ?? 0), 0) / results.length
      }
      if (completed) {
        nextState = addStudyEvent(nextState, { id: `${lesson.id}-complete`, kind: 'lesson', targetId: lesson.id, at, date: studyDate(at), score: assessment, mode: 'auto' })
      }
      return { ...nextState, lessons: { ...nextState.lessons, [lesson.id]: { stageIndex: nextStage, itemIndex: nextItem, complete: completed, updatedAt: at, assessment } } }
    })
    setSaving(false)
    if (!saved) setSaveError(true)
    return saved
  }

  function advanceExercise(outcome: ExerciseOutcome) {
    return answerItems && step + 1 < answerItems.length ? save(stage, step + 1, outcome) : save(stage + 1, 0, outcome)
  }

  function advanceStage() {
    void save(stage + 1)
  }

  const reviewCount = Object.values(progress.reviews).filter(card => [...lesson.practice, ...lesson.assessment].some(item => item.id === card.targetId)).length
  const transliteration = progress.settings.transliteration
  const continueButton = <Action onClick={advanceStage} disabled={saving}>{saving ? 'Saving…' : 'Continue'}</Action>

  return (
    <div className="study-page study-focus lesson-runner" ref={page}>
      <a className="study-back" href="#/learn"><ArrowLeft size={17} aria-hidden="true" /> Course overview</a>
      <header className="study-page-intro lesson-header">
        <span className="eyebrow">A1 · <span lang="ka">{lesson.georgianTitle}</span></span>
        <h1>{lesson.title}</h1>
        <p>{lesson.objective}</p>
      </header>
      {record?.complete ? (
        <section className="study-card lesson-complete">
          <span className="study-symbol"><CircleCheck size={25} aria-hidden="true" /></span>
          <h2>Lesson complete</h2>
          <p>{lesson.objective}</p>
          {record.assessment !== undefined && <p className="lesson-score"><strong>{Math.round(record.assessment * 100)}%</strong> on the scored assessment</p>}
          <div className="study-actions">
            {nextLesson && <a className="button button-primary" href={`#/learn/lessons/${nextLesson.id}`}>Next lesson <ArrowRight size={16} aria-hidden="true" /></a>}
            <a className="button button-secondary" href="#/review">Review queue</a>
            <button className="button button-quiet" aria-expanded={revisiting} onClick={() => setRevisiting(!revisiting)}>{revisiting ? 'Hide lesson phrases' : 'Revisit lesson phrases'}</button>
          </div>
          {revisiting && <LessonVocabulary lesson={lesson} progress={progress} commit={commit} />}
        </section>
      ) : (
        <>
          <div className="lesson-progress">
            <div><strong>{stages[stage]}</strong><span>Stage {stage + 1} of {stages.length}</span></div>
            <progress max={stages.length} value={stage + 1} aria-label={`Lesson stage ${stage + 1} of ${stages.length}`} />
          </div>
          <div key={`${stage}-${step}`} className="lesson-stage">
            {stage === 0 && <section className="study-card lesson-context"><span className="study-symbol"><Target size={23} aria-hidden="true" /></span><PhaseHeading title="Set the scene">{lesson.summary}</PhaseHeading>{continueButton}</section>}
            {stage === 1 && <section className="study-card"><LessonVocabulary lesson={lesson} progress={progress} commit={commit} />{continueButton}</section>}
            {stage === 2 && <section className="study-card"><PhaseHeading title="Read the dialogue">Follow the exchange in Georgian. Check the translations when you need them.</PhaseHeading><ol className="lesson-dialogue">{lesson.dialogue.map((line, index) => <li className="scenario-message" key={index}><span className="study-field-caption">{line.speaker}</span><GeorgianText text={line.georgian} transliteration={transliteration} /><details><summary className="study-text-link">English translation</summary><p>{line.english}</p></details></li>)}</ol>{continueButton}</section>}
            {stage === 3 && <section className="study-card"><PhaseHeading title={lesson.grammar.title}>{lesson.grammar.summary}</PhaseHeading><ol className="lesson-grammar-list">{lesson.grammar.examples.map(example => <li key={example.georgian}><GeorgianText text={example.georgian} transliteration={transliteration} /><p>{example.english}</p><small>{example.note}</small></li>)}</ol><p className="study-hint"><strong>Common mistake</strong> {lesson.grammar.commonMistake}</p>{continueButton}</section>}
            {answerItems && (exercise ? <><p className="study-field-caption">Exercise {step + 1} of {answerItems.length}</p><ExerciseCard exercise={exercise} settings={progress.settings} onContinue={advanceExercise} /></> : <section className="study-card"><p>This exercise is unavailable. Continue to the next stage.</p>{continueButton}</section>)}
            {stage === 6 && (scenario ? <ScenarioPractice scenario={scenario} progress={progress} commit={commit} onFinished={advanceStage} /> : <section className="study-card"><p>This conversation is unavailable. Continue to speaking practice.</p>{continueButton}</section>)}
            {stage === 7 && <SpeakingStage lesson={lesson} settings={progress.settings} onContinue={outcome => { void save(8, 0, outcome) }} />}
            {stage === 9 && <section className="study-card lesson-complete"><span className="study-symbol"><CircleCheck size={23} aria-hidden="true" /></span><PhaseHeading title="Review what you learned">{lesson.objective}</PhaseHeading>{record?.assessment !== undefined && <p className="lesson-score"><strong>{Math.round(record.assessment * 100)}%</strong> on the scored assessment</p>}<p>{reviewCount ? `${reviewCount} ${reviewCount === 1 ? 'exercise has' : 'exercises have'} been added to your review queue.` : 'Your marked phrases are available in Review.'}</p><Action disabled={saving} onClick={() => { void save(terminalStage, 0, undefined, true) }}>{saving ? 'Saving…' : 'Complete lesson'}</Action></section>}
          </div>
          {saveError && !exercise && <p className="study-error" role="alert">Progress could not be saved. Try the action again.</p>}
        </>
      )}
    </div>
  )
}

function CourseOutline({ progress, unavailable }: { progress: ProgressState; unavailable?: boolean }) {
  const completed = lessons.filter(lesson => progress.lessons[lesson.id]?.complete).length
  const units = [
    { title: 'Start a conversation', start: 0, end: 3 },
    { title: 'Handle everyday situations', start: 3, end: 7 },
    { title: 'Keep in touch and make plans', start: 7, end: lessons.length },
  ]
  return (
    <div className="study-page learn-page">
      <header className="study-page-intro"><span className="eyebrow">Your course · <span lang="ka">სწავლა</span></span><h1>Learn Georgian</h1><p>Practise everyday situations one conversation at a time.</p></header>
      {unavailable && <p className="study-error" role="status">That lesson is unavailable. Choose a lesson below.</p>}
      <div className="learn-support">
        <a href="#/placement" className="learn-support-item"><span className="study-symbol"><Target size={20} aria-hidden="true" /></span><span><strong>Find your starting point</strong><small>Try the optional placement check</small></span><ChevronRight size={18} aria-hidden="true" /></a>
        <a href="#/learn/alphabet" className="learn-support-item"><span className="study-symbol"><Languages size={20} aria-hidden="true" /></span><span><strong>Alphabet and sounds</strong><small>Practise reading Georgian letters</small></span><ChevronRight size={18} aria-hidden="true" /></a>
      </div>
      <section className="learn-outline" aria-label="Available course lessons">
        <div className="learn-level"><span className="tag">A1</span><h2>Beginner</h2><span className="muted">{completed} of {lessons.length} lessons complete</span></div>
        {units.filter(unit => unit.start < unit.end).map((unit, index) => (
          <section className="learn-unit" key={unit.title} aria-label={unit.title}>
            <header><span className="study-field-caption">Unit {index + 1}</span><h3>{unit.title}</h3></header>
            <ol className="learn-lesson-list" start={unit.start + 1}>
              {lessons.slice(unit.start, unit.end).map((lesson, offset) => {
                const current = progress.lessons[lesson.id]
                const icon = current?.complete ? <Check size={19} aria-hidden="true" /> : <BookOpen size={19} aria-hidden="true" />
                return <li key={lesson.id}><a href={`#/learn/lessons/${lesson.id}`}><span className={`study-symbol${current?.complete ? ' study-symbol-complete' : ''}`}>{icon}</span><span className="learn-lesson-copy"><span className="study-field-caption">Lesson {unit.start + offset + 1} · {lesson.minutes} min{current?.complete ? ' · Complete' : current ? ' · In progress' : ''}</span><strong>{lesson.title}</strong><span className="muted">{lesson.objective}</span></span><ChevronRight size={19} aria-hidden="true" /></a></li>
              })}
            </ol>
          </section>
        ))}
      </section>
      <section className="learn-future" aria-labelledby="future-levels"><h2 id="future-levels">Upcoming course levels</h2><div className="learn-future-grid">{upcomingLevels.map(item => <article key={item.level}><Clock3 size={17} aria-hidden="true" /><div><strong>{item.level} · {item.title}</strong><small>Planned</small></div></article>)}</div></section>
    </div>
  )
}

function Placement({ progress, commit }: { progress: ProgressState; commit: CommitProgress }) {
  const placement = [0, 3, 5, 7, 9].flatMap(index => {
    const lesson = lessons[index]
    const item = lesson?.assessment.find(exercise => exercise.kind === 'text') ?? lesson?.assessment.find(exercise => exercise.kind !== 'open')
    return item ? [{ exercise: item, lesson }] : []
  })
  const [step, setStep] = useState(-1)
  const [scores, setScores] = useState<number[]>([])
  const [runId] = useState(() => `placement-${itemId()}`)
  const current = placement[step]
  const completed = step >= placement.length
  const recommended = scores.every(score => score === 1) ? placement.at(-1)?.lesson : placement[Math.max(0, scores.findIndex(score => score === 0))]?.lesson

  async function advance(outcome: ExerciseOutcome) {
    const nextScores = [...scores, outcome.score ?? 0]
    if (step === placement.length - 1) {
      const at = Date.now()
      const score = nextScores.reduce((sum, item) => sum + item, 0) / nextScores.length
      const saved = await commit(state => addStudyEvent(state, { id: runId, kind: 'placement', targetId: 'A1', at, date: studyDate(at), score, mode: 'auto' }))
      if (!saved) return false
    }
    setScores(nextScores)
    setStep(step + 1)
    return true
  }
  return (
    <div className="study-page study-focus"><a className="study-back" href="#/learn"><ArrowLeft size={17} aria-hidden="true" /> Course overview</a><header className="study-page-intro"><span className="eyebrow">Course support</span><h1>Placement check</h1><p>Try a short sample of the A1 course to get a suggested starting lesson.</p></header>
      {completed ? <section className="study-card lesson-complete"><span className="study-symbol"><GraduationCap size={23} aria-hidden="true" /></span><h2>{recommended ? `Try ${recommended.title}` : 'Explore the course'}</h2><p>{scores.reduce((sum, score) => sum + score, 0)} of {placement.length} correct. You can start at any available lesson.</p><div className="study-actions">{recommended && <a className="button button-primary" href={`#/learn/lessons/${recommended.id}`}>Open suggested lesson <ArrowRight size={17} aria-hidden="true" /></a>}<a className="button button-secondary" href="#/learn">Browse all lessons</a></div></section>
        : current ? <><p className="study-field-caption">Question {step + 1} of {placement.length}</p><ExerciseCard key={current.exercise.id} exercise={current.exercise} settings={progress.settings} onContinue={advance} continuation={step === placement.length - 1 ? 'See starting point' : 'Next question'} /></>
          : <section className="study-card"><h2>Find an A1 starting point</h2><p>{placement.length} questions sample familiar situations from the course. Choose any lesson after seeing your suggestion.</p><Action onClick={() => setStep(0)}>Start placement check</Action></section>}
    </div>
  )
}

function Alphabet() {
  const script = Array.from(letters)
  const drill = ['გ', 'ქ', 'კ', 'ც', 'წ', 'ხ', 'ყ', 'ჯ']
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const letter = drill[index]
  return (
    <div className="study-page study-focus"><a className="study-back" href="#/learn"><ArrowLeft size={17} aria-hidden="true" /> Course overview</a><header className="study-page-intro"><span className="eyebrow">Course support</span><h1>Alphabet and sound support</h1><p>Refresh Mkhedruli and practise telling similar letters apart.</p></header>
      <section className="study-card alphabet-drill"><span className="study-field-caption">Quick recall · {index + 1} of {drill.length}</span><h2>Recall the sound</h2><p className="alphabet-focus-letter" lang="ka">{letter}</p>{revealed && <p role="status">Transliteration <strong>{transliterateGeorgian(letter)}</strong></p>}<div className="study-actions">{revealed ? <button className="button button-primary" onClick={() => { setIndex((index + 1) % drill.length); setRevealed(false) }}>{index === drill.length - 1 ? 'Practise again' : 'Next letter'} {index === drill.length - 1 ? <RotateCcw size={17} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}</button> : <button className="button button-primary" onClick={() => setRevealed(true)}>Reveal transliteration <ArrowDown size={17} aria-hidden="true" /></button>}</div></section>
      <section className="study-card"><h2>Sound contrasts</h2><p>The marker <strong>ʼ</strong> identifies an ejective consonant in Kartuli's transliteration. Compare the letter forms and say each pair aloud.</p><ul className="alphabet-contrasts">{contrasts.map(pair => <li key={pair.join('')}>{pair.map(item => <span key={item}><span lang="ka">{item}</span> <small>{transliterateGeorgian(item)}</small></span>)}</li>)}</ul></section>
      <section className="study-card"><h2>Mkhedruli reference</h2><ul className="alphabet-grid">{script.map(item => <li key={item}><span lang="ka">{item}</span><small>{transliterateGeorgian(item)}</small></li>)}</ul></section>
    </div>
  )
}

export function Learn({ route, progress, commit }: StudyRouteProps) {
  if (route === '/placement' || route === '/learn/placement') return <Placement progress={progress} commit={commit} />
  if (route === '/learn/alphabet') return <Alphabet />
  const lessonId = route.split('/').filter(Boolean).at(-1)
  const lesson = lessons.find(item => item.id === lessonId)
  if (lesson) return <LessonRunner key={lesson.id} lesson={lesson} progress={progress} commit={commit} />
  return <CourseOutline progress={progress} unavailable={route !== '/learn' && route !== '/learn/'} />
}
