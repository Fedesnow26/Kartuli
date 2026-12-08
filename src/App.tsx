import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { ArrowDownToLine, ArrowRight, BookOpen, BookOpenText, ChartNoAxesColumn, ChevronRight, Clock3, Coffee, Flame, House, Languages, Layers, LibraryBig, MessageCircle, Mic, RotateCcw, Settings as SettingsIcon, WifiOff } from 'lucide-react';
import { Learn } from './Learn';
import { Conversation } from './Conversation';
import { Reading, Speaking, Grammar } from './Studios';
import { Settings, Progress } from './Profile';
import { currentStreak, dueReviews, loadProgress, studyDate, updateProgress, type ProgressState } from './progress';
import { lessons, readingPassages } from './content/course';
import { asset, link, PageHeader, type Commit } from './shared';
import { useOfflineStatus } from './platform';

const Vocabulary = lazy(() => import('./Words').then((module) => ({ default: module.Vocabulary })));
const Review = lazy(() => import('./Words').then((module) => ({ default: module.Review })));

const practice = [
  { to: '/vocabulary', title: 'Vocabulary', description: 'Find a word, see it in context, and practise recalling it.', icon: Languages, color: 'wine' },
  { to: '/conversation', title: 'Conversation Studio', description: 'Rehearse a real exchange and try a different reply.', icon: MessageCircle, color: 'olive' },
  { to: '/reading', title: 'Reading Lab', description: 'Build fluency and check what you understood.', icon: BookOpenText, color: 'olive' },
  { to: '/grammar', title: 'Grammar Lab', description: 'Notice a useful pattern, then try it in a sentence.', icon: LibraryBig, color: 'wine' },
  { to: '/speaking', title: 'Speaking Studio', description: 'Say it out loud and compare with a model response.', icon: Mic, color: 'wine' },
] as const;

const mobileItems = [
  { to: '/', title: 'Home', icon: House },
  { to: '/learn', title: 'Learn', icon: BookOpen },
  { to: '/practice', title: 'Practice', icon: Layers },
  { to: '/review', title: 'Review', icon: RotateCcw },
  { to: '/progress', title: 'Progress', icon: ChartNoAxesColumn },
];
const routeOf = () => (window.location.hash.slice(1).split('?')[0] || '/').replace(/\/$/, '') || '/';

function itemActive(route: string, to: string) {
  return route === to || (to !== '/' && route.startsWith(to + '/')) ||
    (to === '/practice' && practice.some((item) => route === item.to || route.startsWith(item.to + '/'))) ||
    (to === '/learn' && route === '/placement');
}

function NavLink({ item, route }: { item: { to: string; title: string; icon: typeof House }; route: string }) {
  const Icon = item.icon;
  return <a href={link(item.to)} aria-current={itemActive(route, item.to) ? 'page' : undefined}>
    <Icon size={20} strokeWidth={1.75} aria-hidden="true" /><span>{item.title}</span>
  </a>;
}

function Home({ progress }: { progress: ProgressState }) {
  const next = lessons.find((lesson) => !progress.lessons[lesson.id]?.complete) ?? lessons[0];
  const lessonPath = '/learn/lessons/' + next.id;
  const completed = lessons.filter((lesson) => progress.lessons[lesson.id]?.complete).length;
  const due = dueReviews(progress).length;
  const streak = currentStreak(progress);
  const completedToday = progress.events.filter((event) => event.date === studyDate(Date.now()));
  const now = new Date();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index);
    const date = studyDate(day.getTime());
    return { day, date, active: progress.events.some((event) => event.date === date) };
  });
  const readIds = new Set(progress.events.filter((event) => event.kind === 'reading').map((event) => event.targetId));
  const suggestedRead = readingPassages.find((passage) => passage.lessonId === next.id && !readIds.has(passage.id)) ??
    readingPassages.find((passage) => !readIds.has(passage.id));
  const practiceItems = [
    { title: 'Vocabulary review', detail: due ? `${due} ${due === 1 ? 'card' : 'cards'} ready to recall` : 'Practise or find a new word', to: due ? '/review' : '/vocabulary', icon: RotateCcw },
    { title: 'Reading practice', detail: suggestedRead?.title ?? 'Reread a Georgian text', to: suggestedRead ? '/reading/' + suggestedRead.id : '/reading', icon: BookOpenText },
    { title: 'Speaking challenge', detail: next.title, to: '/speaking/' + next.id, icon: Mic },
  ];
  if (progress.settings.dailyGoal >= 30) {
    practiceItems.push({ title: 'Conversation practice', detail: next.title, to: '/conversation/' + next.conversationId, icon: MessageCircle });
  }
  if (progress.settings.dailyGoal >= 45) {
    practiceItems.push({ title: 'Grammar practice', detail: next.grammar.title, to: '/grammar/' + next.grammar.id, icon: LibraryBig });
  }
  if (completedToday.some((event) => event.kind === 'review') && !due) practiceItems.push(practiceItems.shift()!);

  return <div className="home-page">
    <header className="page-header home-heading">
      <div>
        <p className="eyebrow home-course"><span /> Your Georgian course</p>
        <h1 className="page-title greeting" tabIndex={-1}><span lang="ka">გამარჯობა{progress.settings.name ? ',' : '!'}</span>{progress.settings.name && <> {progress.settings.name}!</>}</h1>
        <p className="page-summary">What will you say in Georgian today?</p>
      </div>
      <span className="tag level-tag"><span>{progress.settings.level}</span> Course level</span>
    </header>
    <section className="feature-hero" aria-labelledby="featured-title">
      <div className="hero-copy">
        <p className="eyebrow feature-kicker">{completed === lessons.length ? 'Keep practising' : 'Next lesson'}</p>
        <h2 id="featured-title">{next.title}</h2>
        <p>{next.objective}</p>
        <div className="hero-actions"><a className="button button-primary" href={link(lessonPath)}>Continue learning <ArrowRight size={17} aria-hidden="true" /></a></div>
        <div className="hero-note"><BookOpen size={15} aria-hidden="true" /> {completed} of {lessons.length} lessons complete</div>
      </div>
      <div className="hero-image"><img src={asset('art/tbilisi-cafe.webp')} srcSet={`${asset('art/tbilisi-cafe-small.webp')} 720w, ${asset('art/tbilisi-cafe.webp')} 1200w`} sizes="(max-width: 639px) 100vw, 55vw" alt="A coffee on a terrace overlooking the carved balconies of Tbilisi" width="1200" height="675" fetchPriority="high" /></div>
    </section>
    <div className="home-grid">
      <section className="panel today-panel" aria-labelledby="today-title">
        <div className="section-header"><div><h2 className="section-title" id="today-title">Today’s practice</h2><p className="muted">Pick an activity to go with your lesson.</p></div><a href={link('/settings')} className="tag daily-tag"><Clock3 size={15} aria-hidden="true" />{progress.settings.dailyGoal} min goal</a></div>
        <div className="list-stack">{practiceItems.map(({ title, detail, to, icon: Icon }) => <a key={title} className="list-row home-practice-row" href={link(to)}>
          <span className="tile-icon"><Icon size={20} strokeWidth={1.7} aria-hidden="true" /></span><span><strong>{title}</strong><small>{detail}</small></span><ChevronRight size={17} aria-hidden="true" />
        </a>)}</div>
      </section>
      <section className="panel week-panel" aria-labelledby="week-title">
        <div className="section-header"><h2 className="section-title" id="week-title">This week</h2><a className="text-button" href={link('/progress')}>View progress</a></div>
        <div className="week-days">{week.map(({ day, date, active }) => <div key={date} className="week-day" data-active={active} aria-label={`${day.toLocaleDateString(undefined, { weekday: 'long' })}: ${active ? 'practised' : 'no practice recorded'}`}>
          <small>{day.toLocaleDateString('en', { weekday: 'narrow' })}</small><strong>{day.getDate()}</strong>
        </div>)}</div>
        <div className="streak-summary"><span className="tile-icon"><Flame size={21} aria-hidden="true" /></span><span><strong>{streak ? `${streak}-day streak` : 'Start a streak'}</strong><small>{completedToday.length ? 'You practised today.' : 'Complete an activity to mark today.'}</small></span></div>
      </section>
    </div>
  </div>;
}

function Practice() {
  return <><PageHeader title="Practice" description="Choose a skill to work on." /><div className="practice-grid">{practice.map(({ to, title, description, icon: Icon, color }) =>
    <a key={to} className="panel practice-card" href={link(to)}>
      <span className="tile-icon" data-color={color}><Icon size={24} aria-hidden="true" /></span>
      <h2>{title}</h2><p>{description}</p><ArrowRight size={20} aria-hidden="true" />
    </a>)}</div></>;
}

function RouteContent({ route, displayedRoute, children }: {
  route: string; displayedRoute: RefObject<string>; children: ReactNode;
}) {
  const view = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (displayedRoute.current === route) return;
    displayedRoute.current = route;
    window.scrollTo(0, 0);
    const heading = view.current?.querySelector<HTMLElement>('h1') ?? document.getElementById('main-content');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }, [displayedRoute, route]);
  return <div ref={view}>{children}</div>;
}

export function App() {
  const [route, setRoute] = useState(routeOf);
  const [snapshot, setSnapshot] = useState<Awaited<ReturnType<typeof loadProgress>>>();
  const [loadError, setLoadError] = useState('');
  const [writeError, setWriteError] = useState('');
  const [online, setOnline] = useState(navigator.onLine);
  const { status: offline, updateReady, applyUpdate } = useOfflineStatus();

  const reload = useCallback(async () => {
    try {
      setSnapshot(await loadProgress());
      setLoadError('');
    } catch {
      setLoadError('Kartuli could not load your progress. Try again.');
    }
  }, []);
  useEffect(() => { void reload(); }, [reload]);
  useEffect(() => {
    const onHash = () => setRoute(routeOf());
    const connectivity = () => setOnline(navigator.onLine);
    const onFocus = () => void reload();
    window.addEventListener('hashchange', onHash);
    window.addEventListener('online', connectivity);
    window.addEventListener('offline', connectivity);
    window.addEventListener('focus', onFocus);
    window.addEventListener('storage', onFocus);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('online', connectivity);
      window.removeEventListener('offline', connectivity);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('storage', onFocus);
    };
  }, [reload]);
  useEffect(() => {
    if (!snapshot) return;
    document.documentElement.dataset.theme = snapshot.state.settings.theme;
  }, [snapshot]);
  const displayedRoute = useRef(route);
  const commit: Commit = useCallback(async (change) => {
    try {
      setSnapshot(await updateProgress(change));
      setWriteError('');
      return true;
    } catch {
      void reload();
      setWriteError('This change could not be saved. Your previous progress is available. You can try the action again.');
      return false;
    }
  }, [reload]);
  const progress = snapshot?.state;
  const sectionName = route === '/' ? 'Home' : route === '/settings' ? 'Settings' :
    [...mobileItems.slice(1), ...practice].find((item) => item.to !== '/practice' && itemActive(route, item.to))?.title ?? 'Practice';

  function screen(state: ProgressState) {
    if (route === '/') return <Home progress={state} />;
    if (itemActive(route, '/learn')) return <Learn route={route} progress={state} commit={commit} />;
    if (route === '/practice') return <Practice />;
    if (itemActive(route, '/conversation')) return <Conversation route={route} progress={state} commit={commit} />;
    if (itemActive(route, '/reading')) return <Reading route={route} progress={state} commit={commit} />;
    if (itemActive(route, '/speaking')) return <Speaking route={route} progress={state} commit={commit} />;
    if (itemActive(route, '/grammar')) return <Grammar route={route} progress={state} commit={commit} />;
    if (route === '/vocabulary') return <Vocabulary progress={state} commit={commit} />;
    if (itemActive(route, '/review')) return <Review route={route} progress={state} commit={commit} />;
    if (route === '/progress') return <Progress progress={state} />;
    if (route === '/settings') return <Settings progress={state} commit={commit} offline={offline} update={updateReady ? applyUpdate : undefined} onRestore={setSnapshot} storage={snapshot!.storage} />;
    return <><PageHeader title="Page unavailable" /><a className="button button-primary" href={link('/')}>Return to Home</a></>;
  }
  return <div className="app-shell">
    <a className="skip-link" href="#main-content" onClick={(event) => {
      event.preventDefault();
      document.getElementById('main-content')?.focus();
    }}>Skip to content</a>
    <aside className="sidebar">
      <a className="brand" href={link('/')} aria-label="Kartuli home"><span className="brand-mark" lang="ka">ქ</span><span className="brand-name">Kartuli<small lang="ka">ქართული</small></span></a>
      <nav className="side-nav" aria-label="Primary">
        <p className="nav-label">Study</p>
        {mobileItems.slice(0, 2).map((item) => <NavLink key={item.to} item={item} route={route} />)}
        {mobileItems.slice(3).map((item) => <NavLink key={item.to} item={item} route={route} />)}
        <p className="nav-label">Practice</p>
        {practice.map((item) => <NavLink key={item.to} item={item} route={route} />)}
      </nav>
      <nav className="side-nav sidebar-settings" aria-label="Preferences"><NavLink item={{ to: '/settings', title: 'Settings', icon: SettingsIcon }} route={route} /></nav>
    </aside>
    <div className="workspace">
      <header className="topbar"><div className="topbar-inner">
        <span className="section-crumb"><Coffee size={18} aria-hidden="true" />{sectionName}</span>
        <a className="brand compact-brand" href={link('/')} aria-label="Kartuli home"><span className="brand-mark" lang="ka">ქ</span><span className="brand-name">Kartuli</span></a>
        <div className="topbar-actions">
          {!online && <span className="offline-indicator"><WifiOff size={16} aria-hidden="true" /> Offline</span>}
          {offline === 'ready' && online && <a className="topbar-offline" href={link('/settings')}><ArrowDownToLine size={15} aria-hidden="true" /> Offline ready</a>}
          <a className="topbar-settings" href={link('/settings')} aria-label="Settings"><SettingsIcon size={19} aria-hidden="true" /></a>
        </div>
      </div></header>
      <main id="main-content" className="main-content" tabIndex={-1}>
        {writeError && <p className="status error" role="alert">{writeError} <button type="button" className="text-button" onClick={() => setWriteError('')}>Dismiss</button></p>}
        {loadError ? <><PageHeader title="Progress unavailable" description={loadError} /><button className="button button-primary" type="button" onClick={() => void reload()}>Retry</button></> :
          progress ? <Suspense fallback={<p role="status">Loading practice…</p>}><RouteContent key={route} route={route} displayedRoute={displayedRoute}>{screen(progress)}</RouteContent></Suspense> : <p role="status">Loading your learning space…</p>}
      </main>
    </div>
    <nav className="mobile-nav" aria-label="Mobile primary">{mobileItems.map((item) => <NavLink key={item.to} item={item} route={route} />)}</nav>
  </div>;
}
