import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronRight, MessageCircle, RotateCcw, UserRound } from 'lucide-react'
import { conversations, type Conversation as Scenario } from './content/course'
import { addStudyEvent, studyDate, type ProgressState } from './progress'
import { itemId, Word, type Commit } from './shared'
import './lesson.css'

export type CommitProgress = Commit
export type StudyRouteProps = { route: string; progress: ProgressState; commit: CommitProgress }
export type TransliterationSetting = ProgressState['settings']['transliteration']

const letters = 'აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ'
const transliterations = 'a b g d e v z t i kʼ l m n o pʼ zh r s tʼ u p k gh qʼ sh ch ts dz tsʼ chʼ kh j h'.split(' ')
const romanization = new Map(Array.from(letters, (letter, index) => [letter, transliterations[index]]))

export function transliterateGeorgian(text: string) {
  return Array.from(text.toLowerCase(), char => romanization.get(char) ?? char).join('')
}

export function GeorgianText({ text, transliteration, familiar = false, hideAid = false }: {
  text: string
  transliteration: TransliterationSetting
  familiar?: boolean
  hideAid?: boolean
}) {
  return (
    <div className="study-georgian">
      <Word georgian={text} roman={transliterateGeorgian(text)} mode={hideAid ? 'off' : transliteration} retained={familiar} />
    </div>
  )
}

export function normalizeAnswer(text: string) {
  return text.normalize('NFC').trim().replace(/\s+/gu, ' ').toLowerCase().replace(/[.?!…]+$/u, '').trimEnd()
}

const modes = [
  { id: 'guided', title: 'Guided', detail: 'Read translations and choose a possible reply.' },
  { id: 'independent', title: 'Independent', detail: 'Write your own reply and reveal help when you need it.' },
  { id: 'challenge', title: 'Challenge', detail: 'Write each reply before seeing translations or examples.' },
] as const

type Mode = (typeof modes)[number]['id']
type RunOptions = { mode: Mode; role: 0 | 1 }
type Path = Scenario['paths'][number]
type Node = Path['nodes'][number]
type Response = Node['responses'][number]
type Turn = { node: Node; response: Response; reply: string; selfAssessed: boolean }

const replyLabels = ['A', 'B', 'C', 'D']

function ScenarioTranscript({ turns, path, transliteration }: { turns: Turn[]; path: Path; transliteration: TransliterationSetting }) {
  if (!turns.length) return null
  return (
    <ol className="scenario-transcript" aria-label="Conversation so far">
      {turns.map(({ node, response, reply }, index) => (
        <li key={`${node.id}-${index}`} className="scenario-turn">
          <div className="scenario-message">
            <span className="study-field-caption">{path.partner}</span>
            <GeorgianText text={node.georgian} transliteration={transliteration} familiar />
            <span className="muted">{node.english}</span>
          </div>
          <div className="scenario-message scenario-message-you">
            <span className="study-field-caption">You · {path.role}</span>
            <span className="georgian-line" lang="ka">{reply}</span>
            {normalizeAnswer(reply) === normalizeAnswer(response.georgian) && <span className="muted">{response.english}</span>}
          </div>
        </li>
      ))}
    </ol>
  )
}

function ScenarioRound({ scenario, options, transliteration, commit, onRestart, onFinished }: {
  scenario: Scenario
  options: RunOptions
  transliteration: TransliterationSetting
  commit: CommitProgress
  onRestart: () => void
  onFinished?: () => void
}) {
  const path = scenario.paths[options.role]
  const [nodeId, setNodeId] = useState<string | null>(path.startId)
  const [turns, setTurns] = useState<Turn[]>([])
  const [input, setInput] = useState('')
  const [referenceIndex, setReferenceIndex] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<Turn | null>(null)
  const [assist, setAssist] = useState<'unaided' | 'hinted' | 'answer_revealed'>(options.mode === 'guided' ? 'hinted' : 'unaided')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const [runId] = useState(() => `conversation-${scenario.id}-${itemId()}`)
  const [startedAt] = useState(Date.now)
  const round = useRef<HTMLElement>(null)
  const guided = options.mode === 'guided'
  const showHelp = guided || options.mode === 'independent'
  const node = path.nodes.find(item => item.id === nodeId)
  useEffect(() => {
    const heading = round.current?.querySelector<HTMLElement>('[data-round-focus]')
    if (heading) {
      heading.tabIndex = -1
      heading.focus()
    }
  }, [nodeId, feedback])

  function accept(response: Response, reply: string, selfAssessed = false) {
    if (!node) return
    setFeedback({ node, response, reply, selfAssessed })
  }

  function matchReply() {
    if (!node || !input.trim()) return
    const normalized = normalizeAnswer(input)
    const response = node.responses.find(candidate => [candidate.georgian, ...(candidate.alternatives ?? [])].some(answer => normalizeAnswer(answer) === normalized))
    if (response) {
      accept(response, input.trim())
    } else {
      setReferenceIndex(0)
      setAssist('answer_revealed')
    }
  }

  async function advance() {
    if (!feedback || saving) return
    const nextTurns = [...turns, feedback]
    const nextId = feedback.response.nextId
    if (nextId === null) {
      setSaving(true)
      setSaveError(false)
      const at = Date.now()
      const hasSelfAssessment = nextTurns.some(turn => turn.selfAssessed)
      const saved = await commit(state => addStudyEvent(state, {
        id: runId,
        kind: 'conversation',
        targetId: scenario.id,
        at,
        date: studyDate(at),
        mode: hasSelfAssessment ? 'self' : 'auto',
        assistance: assist,
        durationSeconds: Math.max(0, Math.round((at - startedAt) / 1000)),
      }))
      setSaving(false)
      if (!saved) {
        setSaveError(true)
        return
      }
    }
    setTurns(nextTurns)
    setNodeId(nextId)
    setInput('')
    setFeedback(null)
    setReferenceIndex(null)
  }

  if (nodeId === null) {
    const achieved = turns.some(turn => turn.response.achieved && !turn.selfAssessed)
    const usedModel = turns.some(turn => turn.response.achieved && turn.selfAssessed)
    const uniquePhrases = [...new Set(turns.map(turn => turn.response.georgian))]
    return (
      <section className="study-card scenario-finish" ref={round} aria-labelledby="scenario-finish-title">
        <span className="study-symbol"><Check size={23} aria-hidden="true" /></span>
        <h2 id="scenario-finish-title" data-round-focus>Conversation complete</h2>
        <p>{achieved ? `Goal reached. ${scenario.objective}` : usedModel ? 'You practised the goal with a model reply.' : `You completed ${turns.length} ${turns.length === 1 ? 'turn' : 'turns'}. Try another route to practise the goal again.`}</p>
        <div className="scenario-phrase-review">
          <h3>Phrases to practise again</h3>
          <ul>{uniquePhrases.map(phrase => <li key={phrase} lang="ka">{phrase}</li>)}</ul>
        </div>
        <div className="study-actions">
          {onFinished ? <button className="button button-primary" onClick={onFinished}>Continue lesson <ArrowRight size={17} aria-hidden="true" /></button> : <a className="button button-primary" href="#/conversation">All conversations <ArrowRight size={17} aria-hidden="true" /></a>}
          <button className="button button-secondary" onClick={onRestart}><RotateCcw size={16} aria-hidden="true" /> Choose another mode or role</button>
          {!onFinished && <a className="button button-quiet" href={`#/learn/lessons/${scenario.lessonId}`}>Open the related lesson</a>}
        </div>
      </section>
    )
  }

  if (!node) return <div className="study-card"><p>This turn is unavailable. Restart this conversation to try another route.</p><button className="button button-secondary" onClick={onRestart}>Return to scenario setup</button></div>

  const reference = referenceIndex === null ? null : node.responses[referenceIndex]
  return (
    <section className="scenario-round" ref={round} aria-label="Conversation practice">
      <details className="scenario-context">
        <summary>{path.role} · {modes.find(mode => mode.id === options.mode)?.title} · Turn {turns.length + 1}</summary>
        <p>{scenario.scenario} {scenario.objective}</p>
        <button className="study-text-link" onClick={onRestart}>Return to scenario setup</button>
      </details>
      <ScenarioTranscript turns={turns} path={path} transliteration={transliteration} />
      <div className="scenario-message scenario-current" key={node.id}>
        <span className="study-field-caption"><MessageCircle size={15} aria-hidden="true" /> {path.partner}</span>
        <GeorgianText text={node.georgian} transliteration={transliteration} hideAid={!guided && !feedback} />
        {(guided || feedback) && <span className="muted">{node.english}</span>}
        {!guided && showHelp && !feedback && <details onToggle={event => {
          if (event.currentTarget.open) setAssist(current => current === 'unaided' ? 'hinted' : current)
        }}><summary className="study-text-link">Show translation</summary><p>{node.english}</p>{transliteration !== 'off' && <p className="muted" lang="ka-Latn">{transliterateGeorgian(node.georgian)}</p>}</details>}
      </div>
      {feedback ? (
        <div className="study-card scenario-reply">
          <div className="scenario-message scenario-message-you"><span className="study-field-caption">You · {path.role}</span><span className="georgian-line" lang="ka">{feedback.reply}</span></div>
          <div className="study-feedback" role="status">
            <h2 data-round-focus>{feedback.selfAssessed ? 'Reference and self-check' : 'Response feedback'}</h2>
            <p>{feedback.response.feedback}</p>
            <p><span lang="ka">{feedback.response.georgian}</span> <span className="muted">· {feedback.response.english}</span></p>
          </div>
          {saveError && <p className="study-error" role="alert">Progress could not be saved. Try continuing again.</p>}
          <button className="button button-primary" onClick={advance} disabled={saving}>{saving ? 'Saving…' : feedback.response.nextId ? 'Continue conversation' : 'Finish conversation'} <ArrowRight size={16} aria-hidden="true" /></button>
        </div>
      ) : guided ? (
        <div className="study-card scenario-reply">
          <h2 data-round-focus>Choose your reply</h2>
          <div className="study-options" role="group" aria-label="Possible replies">
            {node.responses.map((response, index) => <button key={response.georgian} className="study-option" onClick={() => accept(response, response.georgian)}><span className="study-option-letter" aria-hidden="true">{replyLabels[index] ?? index + 1}</span><span><span lang="ka">{response.georgian}</span><small>{response.english}</small></span><ChevronRight size={18} aria-hidden="true" /></button>)}
          </div>
        </div>
      ) : (
        <div className="study-card scenario-reply">
          <h2 data-round-focus>Write your reply</h2>
          <form onSubmit={event => { event.preventDefault(); matchReply() }} className="study-form">
            <label htmlFor="scenario-reply">Your response in Georgian</label>
            <textarea autoComplete="off" lang="ka" id="scenario-reply" value={input} onChange={event => { setInput(event.target.value); setReferenceIndex(null) }} rows={2} />
            <div className="study-actions">
              <button className="button button-primary" disabled={!input.trim()}>Check response <ArrowRight size={16} aria-hidden="true" /></button>
              {showHelp && referenceIndex === null && <button className="button button-quiet" type="button" onClick={() => { setReferenceIndex(0); setAssist('answer_revealed') }}>Show model replies</button>}
            </div>
          </form>
          {reference && (
            <div className="study-feedback">
              <div role="status"><strong>Compare with a model reply</strong><p>Check that your reply fits the situation and communicates the same intent. Choose a model to see how its conversation continues.</p></div>
              <div className="study-options">
                {node.responses.map((response, index) => <button key={response.georgian} type="button" className={`study-option${referenceIndex === index ? ' selected' : ''}`} aria-pressed={referenceIndex === index} onClick={() => setReferenceIndex(index)}><span className="study-option-letter" aria-hidden="true">{replyLabels[index] ?? index + 1}</span><span><span lang="ka">{response.georgian}</span><small>{response.english}</small></span></button>)}
              </div>
              <p>{reference.feedback}</p>
              <button className="button button-secondary" type="button" onClick={() => accept(reference, input.trim() || reference.georgian, true)}>Continue with this model <ArrowRight size={16} aria-hidden="true" /></button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export function ScenarioPractice({ scenario, progress, commit, onFinished }: {
  scenario: Scenario
  progress: ProgressState
  commit: CommitProgress
  onFinished?: () => void
}) {
  const [mode, setMode] = useState<Mode>('guided')
  const [role, setRole] = useState<0 | 1>(0)
  const [options, setOptions] = useState<RunOptions | null>(null)
  if (options) return <ScenarioRound scenario={scenario} options={options} transliteration={progress.settings.transliteration} commit={commit} onRestart={() => setOptions(null)} onFinished={onFinished} />

  return (
    <div className="study-card scenario-setup">
      <div>
        <h2>{onFinished ? scenario.title : 'Choose how to practise'}</h2>
        <p>{scenario.scenario}</p>
        <p className="scenario-objective"><strong>Goal</strong> {scenario.objective}</p>
      </div>
      <fieldset>
        <legend>Practice mode</legend>
        <div className="scenario-modes">
          {modes.map(option => <label className={`scenario-mode${mode === option.id ? ' selected' : ''}`} key={option.id}><input type="radio" name="scenario-mode" checked={mode === option.id} onChange={() => setMode(option.id)} /><span><strong>{option.title}</strong><small>{option.detail}</small></span></label>)}
        </div>
      </fieldset>
      <fieldset>
        <legend>Your role</legend>
        <div className="scenario-roles">
          {([0, 1] as const).map(index => <label key={index} className={`scenario-role${role === index ? ' selected' : ''}`}><input type="radio" name="scenario-role" checked={role === index} onChange={() => setRole(index)} /><UserRound size={16} aria-hidden="true" /> {scenario.roles[index]}</label>)}
        </div>
      </fieldset>
      <button className="button button-primary" onClick={() => setOptions({ mode, role })}>Start conversation <ArrowRight size={16} aria-hidden="true" /></button>
    </div>
  )
}

export function Conversation({ route, progress, commit }: StudyRouteProps) {
  const scenarioId = route.split('/')[2]
  const scenario = conversations.find(item => item.id === scenarioId)
  if (scenario) {
    return (
      <div className="study-page study-focus">
        <a className="study-back" href="#/conversation"><ArrowLeft size={17} aria-hidden="true" /> All conversations</a>
        <header className="study-page-intro"><span className="eyebrow">Conversation Studio</span><h1>{scenario.title}</h1><p className="georgian-line" lang="ka">{scenario.georgianTitle}</p></header>
        <ScenarioPractice key={scenario.id} scenario={scenario} progress={progress} commit={commit} />
      </div>
    )
  }
  return (
    <div className="study-page">
      <header className="study-page-intro"><span className="eyebrow">Practice · <span lang="ka">საუბარი</span></span><h1>Conversation Studio</h1><p>Rehearse everyday situations with branching dialogues. Choose your role and how much help you want.</p></header>
      {scenarioId && <p className="study-error" role="status">That scenario is unavailable. Choose a conversation below.</p>}
      <div className="scenario-catalog">
        {conversations.map(item => {
          const tried = progress.events.some(event => event.kind === 'conversation' && event.targetId === item.id)
          return <a className="scenario-catalog-item" key={item.id} href={`#/conversation/${item.id}`}><span className="study-symbol"><MessageCircle size={20} aria-hidden="true" /></span><span className="scenario-catalog-copy"><span className="study-field-caption">A1{tried && ' · Practised'}</span><strong>{item.title}</strong><span lang="ka">{item.georgianTitle}</span><span className="muted">{item.objective}</span></span><ChevronRight size={20} aria-hidden="true" /></a>
        })}
      </div>
    </div>
  )
}
