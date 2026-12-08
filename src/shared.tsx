import { useState, type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { ProgressState } from './progress';

export type Commit = (change: (state: ProgressState) => ProgressState) => Promise<boolean>;
export const asset = (path: string) => import.meta.env.BASE_URL + path;
export const link = (path: string) => '#' + path;

export function PageHeader({ label, title, description, back }: {
  label?: string; title: string; description?: string; back?: { to: string; text: string };
}) {
  return <header className="page-header">
    {back && <a className="back-link" href={link(back.to)}><ArrowLeft size={16} aria-hidden="true" />{back.text}</a>}
    {label && <p className="eyebrow">{label}</p>}
    <h1 className="page-title" tabIndex={-1}>{title}</h1>
    {description && <p className="page-summary">{description}</p>}
  </header>;
}

export function Word({ georgian, roman, mode = 'on-demand', retained = false, children }: {
  georgian: string; roman?: string; mode?: ProgressState['settings']['transliteration']; retained?: boolean; children?: ReactNode;
}) {
  const [shown, setShown] = useState(false);
  const automatic = mode === 'always' || (mode === 'adaptive' && !retained);
  return <>
    <span className="georgian" lang="ka">{georgian}</span>
    {roman && mode !== 'off' && (automatic
      ? <small className="roman">{roman}</small>
      : <><button type="button" className="text-button roman-toggle" aria-expanded={shown} onClick={() => setShown(!shown)}>
        {shown ? 'Hide transliteration' : 'Show transliteration'}
      </button>{shown && <small className="roman">{roman}</small>}</>)}
    {children}
  </>;
}

export function formatDate(at: number) {
  return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' }).format(at);
}

export function itemId() {
  const bytes = crypto.getRandomValues(new Uint32Array(2));
  return `${Date.now().toString(36)}-${bytes[0].toString(36)}${bytes[1].toString(36)}`;
}

export function PlayPronunciation({ text, enabled }: { text: string; enabled: boolean }) {
  const [status, setStatus] = useState('');
  if (!enabled) return null;
  const speak = () => {
    const voice = window.speechSynthesis?.getVoices().find((item) => item.localService && /^ka(?:[-_]|$)/i.test(item.lang));
    if (!voice) return setStatus('This device has no local Georgian voice available.');
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voice.lang;
    utterance.voice = voice;
    utterance.onerror = (error) => {
      if (error.error !== 'interrupted' && error.error !== 'canceled') setStatus('The local voice could not play this phrase.');
    };
    setStatus('');
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };
  return <div><button className="button button-secondary" type="button" onClick={speak}>Play pronunciation</button>{status && <p role="status">{status}</p>}</div>;
}
