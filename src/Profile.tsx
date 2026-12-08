import { useState, type FormEvent } from 'react';
import { ArrowDownToLine, ArrowRight, BookOpen, ChartNoAxesColumn, Clock3, RotateCcw, Shield, Upload } from 'lucide-react';
import { lessons, readingPassages } from './content/course';
import { currentStreak, dueReviews, exportProgress, parseProgressBackup, replaceProgress, studyDate, type ProgressSnapshot, type ProgressState, type Settings as Preferences, type StorageMode } from './progress';
import { formatDate, link, PageHeader, type Commit } from './shared';
import type { OfflineState } from './platform';

const offlineDescription: Record<OfflineState, string> = {
  loading: 'Preparing the app and core lessons for offline use.',
  ready: 'Offline ready. Lessons, vocabulary, and progress tools are available on this device.',
  unavailable: 'Offline caching is unavailable in this session. Use an installable production build in a supported browser.',
  failed: 'The offline download could not finish. Reload while connected and check again.',
};

const storageDescription: Record<StorageMode, string> = {
  indexeddb: 'Progress is stored in this browser.',
  localstorage: 'Progress is saved in browser storage using a compatibility mode.',
  memory: 'Persistent storage is unavailable. Progress lasts only in this tab. Export a backup before leaving.',
};

export function Settings({ progress, commit, offline, update, storage, onRestore }: {
  progress: ProgressState; commit: Commit; offline: OfflineState; update?: () => void; storage: StorageMode; onRestore: (snapshot: ProgressSnapshot) => void;
}) {
  const [values, setValues] = useState(progress.settings);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [backup, setBackup] = useState<{ fileName: string; state: ProgressState }>();
  const [busy, setBusy] = useState(false);
  const change = <K extends keyof Preferences>(key: K, value: Preferences[K]) => {
    setValues((old) => ({ ...old, [key]: value }));
    setNotice('');
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    const success = await commit((state) => ({ ...state, settings: { ...values, name: values.name.trim() } }));
    setBusy(false);
    if (success) setNotice('Settings saved.');
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([exportProgress(progress)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `kartuli-progress-${studyDate()}.json`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const inspectBackup = async (file?: File) => {
    setBackup(undefined);
    setError('');
    setNotice('');
    if (!file) return;
    if (file.size > 32 * 1024 * 1024) return setError('That backup is larger than 32 MB.');
    setBusy(true);
    try {
      setBackup({ fileName: file.name, state: parseProgressBackup(await file.text()) });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'That backup could not be opened.');
    } finally {
      setBusy(false);
    }
  };
  const restore = async () => {
    if (!backup) return;
    setBusy(true);
    setError('');
    try {
      const result = await replaceProgress(backup.state);
      onRestore(result);
      setValues(result.state.settings);
      setBackup(undefined);
      setNotice('Progress restored.');
    } catch {
      setError('The backup could not be restored. Your previous progress is available.');
    } finally {
      setBusy(false);
    }
  };
  return <>
    <PageHeader title="Settings" description="Adjust how you study and manage the progress kept on this device." />
    <div className="settings-layout">
      <form className="panel settings-panel" onSubmit={(event) => void submit(event)}>
        <h2 className="section-title">Learning preferences</h2>
        <div className="field-grid">
          <label className="field">Display name<input value={values.name} maxLength={60} placeholder="Optional" onChange={(event) => change('name', event.target.value)} /></label>
          <label className="field">Daily study goal<select value={values.dailyGoal} onChange={(event) => change('dailyGoal', Number(event.target.value) as Preferences['dailyGoal'])}>
            {[10, 20, 30, 45, 60].map((goal) => <option key={goal} value={goal}>{goal} minutes</option>)}</select></label>
          <label className="field">Theme<select value={values.theme} onChange={(event) => change('theme', event.target.value as Preferences['theme'])}>
            <option value="system">Match device</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
          <label className="field">Transliteration<select value={values.transliteration} onChange={(event) => change('transliteration', event.target.value as Preferences['transliteration'])}>
            <option value="on-demand">Show on demand</option><option value="always">Always show</option><option value="off">Hide</option><option value="adaptive">Fade with familiarity</option></select></label>
          <label className="field">Reading text size<select value={values.readingSize} onChange={(event) => change('readingSize', event.target.value as Preferences['readingSize'])}>
            <option value="standard">Standard</option><option value="large">Large</option><option value="extra-large">Extra large</option></select></label>
        </div>
        <label className="check-line"><input type="checkbox" checked={values.audioEnabled} onChange={(event) => change('audioEnabled', event.target.checked)} />Offer pronunciation when a local Georgian voice is available</label>
        <button className="button button-primary" type="submit" disabled={busy}>Save settings</button>
      </form>
      <section className="panel settings-panel">
        <h2 className="section-title">Offline access</h2>
        <p data-offline-state={offline}>{offlineDescription[offline]}</p>
        <p className="muted">Use your browser’s install or Add to Home Screen option when available.</p>
        {update && <button className="button button-secondary" type="button" disabled={busy} onClick={update}>Reload to apply update</button>}
      </section>
      <section className="panel settings-panel backup-panel">
        <h2 className="section-title"><Shield size={22} aria-hidden="true" /> Progress backup</h2>
        <p>{storageDescription[storage]} Export a copy before clearing website data or switching devices.</p>
        <div className="tool-row">
          <button type="button" className="button button-secondary" disabled={busy} onClick={download}><ArrowDownToLine size={17} aria-hidden="true" />Export progress</button>
          <label className="field file-field"><span><Upload size={15} aria-hidden="true" /> Choose a backup</span><input type="file" accept=".json,application/json" disabled={busy} onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            void inspectBackup(file);
          }} /></label>
        </div>
        {backup && <div className="feedback backup-review">
          <h3>Replace current progress?</h3>
          <p>{backup.fileName} has {backup.state.events.length} activity records and {Object.keys(backup.state.reviews).length} review cards. Restore replaces your current settings and progress. Export your current progress first if you want to keep a copy.</p>
          <div className="tool-row">
            <button type="button" className="button button-primary" disabled={busy} onClick={() => void restore()}>Restore progress</button>
            <button type="button" className="button button-secondary" disabled={busy} onClick={() => setBackup(undefined)}>Cancel restore</button>
          </div>
        </div>}
      </section>
    </div>
    {notice && <p className="status" role="status">{notice}</p>}
    {error && <p className="status error" role="alert">{error}</p>}
  </>;
}

export function Progress({ progress }: { progress: ProgressState }) {
  const [period, setPeriod] = useState<7 | 30>(7);
  const now = new Date();
  const dates = Array.from({ length: period }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - period + i + 1));
  const counts = new Map(dates.map((date) => [studyDate(date.getTime()), 0]));
  const relevant = progress.events.filter((event) => counts.has(event.date));
  for (const event of relevant) counts.set(event.date, (counts.get(event.date) ?? 0) + 1);
  const maximum = Math.max(1, ...counts.values());
  const reading = relevant.filter((event) => event.kind === 'reading');
  const autoScored = relevant.filter((event) => event.mode === 'auto' && event.score !== undefined);
  const accuracy = autoScored.length ? Math.round(autoScored.reduce((total, event) => total + (event.score ?? 0), 0) / autoScored.length * 100) : undefined;
  const retained = new Set(Object.values(progress.reviews)
    .filter((card) => card.override ? card.override === 'retained' : card.retained).map((card) => card.targetId));
  const readingRecords = (['phrases', 'short', 'connected'] as const).flatMap((band) => {
    const eligible = progress.events.flatMap((event) => {
      if (!event.readingRecordEligible || event.wpm === undefined) return [];
      const passage = readingPassages.find((item) => item.id === event.targetId && item.band === band);
      return passage ? [{ passage, speed: event.wpm, score: event.score ?? 0 }] : [];
    });
    return eligible.sort((left, right) => right.speed - left.speed).slice(0, 1);
  });
  const due = dueReviews(progress).length;
  const completed = lessons.filter((lesson) => progress.lessons[lesson.id]?.complete).length;
  return <>
    <PageHeader title="Progress" description="See what you’ve practised, what you’ve retained, and what to work on next." />
    <div className="stat-grid">
      {[
        { label: 'Lessons complete', value: `${completed} / ${lessons.length}`, icon: BookOpen },
        { label: 'Review items retained', value: retained.size, icon: RotateCcw },
        { label: 'Day streak', value: currentStreak(progress), icon: Clock3 },
      ].map(({ label, value, icon: Icon }) => <section key={label} className="panel metric-card">
        <span className="tile-icon"><Icon size={20} aria-hidden="true" /></span><strong>{value}</strong><h2>{label}</h2>
      </section>)}
    </div>
    <div className="progress-grid">
      <section className="panel settings-panel activity-panel">
        <div className="section-header"><div><h2 className="section-title">Study activity</h2><p className="muted">Recorded actions by day.</p></div>
          <div className="segmented" role="group" aria-label="Progress period">
            <button type="button" aria-pressed={period === 7} onClick={() => setPeriod(7)}>Week</button>
            <button type="button" aria-pressed={period === 30} onClick={() => setPeriod(30)}>Month</button>
          </div>
        </div>
        {relevant.length ? <div className="activity-chart" style={{ gridTemplateColumns: `repeat(${period}, minmax(0, 1fr))` }} role="img"
          aria-label={`Daily study activity over the past ${period} days. Exact values are in the table below.`}>{dates.map((date, index) => {
            const number = counts.get(studyDate(date.getTime())) ?? 0;
            return <div key={date.getTime()} className="activity-day" aria-hidden="true"><div className="activity-bar-wrap"><div className="activity-bar" style={{ height: `${number ? Math.max(7, number / maximum * 100) : 1}%` }} data-active={number > 0} title={`${formatDate(date.getTime())}: ${number}`} /></div>
              <small>{period === 7 || index % 7 === 0 ? date.getDate() : ' '}</small></div>;
          })}</div> : <p className="status">No activity recorded in this period yet.</p>}
        {relevant.length > 0 && <details className="result-details"><summary>Show activity by date</summary><table className="data-table">
          <thead><tr><th>Date</th><th>Actions recorded</th></tr></thead>
          <tbody>{dates.map((date) => <tr key={date.getTime()}><td>{formatDate(date.getTime())}</td><td>{counts.get(studyDate(date.getTime())) ?? 0}</td></tr>)}</tbody>
        </table></details>}
      </section>
      <section className="panel settings-panel">
        <h2 className="section-title">Skill evidence</h2>
        <dl className="metrics-list">
          <dt>Exercise accuracy</dt><dd>{accuracy === undefined ? 'No scored attempts' : `${accuracy}% automatically checked`}</dd>
          <dt>Reading sessions</dt><dd>{reading.length}</dd>
          <dt>Speaking sessions</dt><dd>{relevant.filter((event) => event.kind === 'speaking').length} self-assessed</dd>
          <dt>Conversation scenarios</dt><dd>{new Set(relevant.filter((event) => event.kind === 'conversation').map((event) => event.targetId)).size}</dd>
          <dt>Grammar practice</dt><dd>{relevant.filter((event) => event.kind === 'grammar').length} exercises</dd>
        </dl>
      </section>
      <section className="panel settings-panel">
        <h2 className="section-title">Reading record</h2>
        {readingRecords.length ? <ul className="reading-records">{readingRecords.map(({ passage, speed, score }) =>
          <li key={passage.id}><strong>{speed} words per minute</strong> with {Math.round(score * 100)}% comprehension on {passage.title} ({passage.band === 'phrases' ? 'phrases' : `${passage.band} text`}).</li>)}</ul> :
          <p className="muted">A first independent timed reading with at least 80% comprehension can qualify for a record.</p>}
        <a className="text-button" href={link('/reading')}>Visit Reading Lab</a>
      </section>
      <section className="panel settings-panel">
        <h2 className="section-title">Next steps</h2>
        <p>{due ? `${due} cards are due. Try recalling them before starting something new.` : 'Continue your lesson or try a conversation in a new setting.'}</p>
        <a className="button button-secondary" href={link(due ? '/review' : '/learn')}>{due ? 'Open review' : 'Go to Learn'} <ArrowRight size={17} aria-hidden="true" /></a>
      </section>
    </div>
    {!progress.events.length && <p className="progress-foot"><ChartNoAxesColumn size={18} aria-hidden="true" /> Progress here comes from your study activity on this device.</p>}
  </>;
}
