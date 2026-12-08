import { useEffect, useRef, useState } from 'react';

export type OfflineState = 'loading' | 'ready' | 'unavailable' | 'failed';

export function useOfflineStatus() {
  const [status, setStatus] = useState<OfflineState>('loading');
  const [updateReady, setUpdateReady] = useState(false);
  const registration = useRef<ServiceWorkerRegistration>(null);
  const reloadAfterUpdate = useRef(false);

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) {
      setStatus('unavailable');
      return;
    }
    let mounted = true;
    let installing: ServiceWorker | null = null;
    const script = new URL(import.meta.env.BASE_URL + 'sw.js', document.baseURI);
    const inspect = () => {
      if (!mounted) return;
      const worker = registration.current;
      if (navigator.serviceWorker.controller || worker?.active?.state === 'activated') setStatus('ready');
      else if (installing?.state === 'redundant' && !worker?.active) setStatus('failed');
      setUpdateReady(Boolean(navigator.serviceWorker.controller && worker?.waiting));
    };
    const watchInstall = () => {
      installing?.removeEventListener('statechange', inspect);
      installing = registration.current?.installing ?? null;
      installing?.addEventListener('statechange', inspect);
      inspect();
    };
    const onController = () => {
      if (reloadAfterUpdate.current) window.location.reload();
      else inspect();
    };
    navigator.serviceWorker.addEventListener('controllerchange', onController);
    navigator.serviceWorker.register(script).then((value) => {
      if (!mounted) return;
      registration.current = value;
      value.addEventListener('updatefound', watchInstall);
      watchInstall();
    }).catch(() => mounted && setStatus('failed'));
    return () => {
      mounted = false;
      navigator.serviceWorker.removeEventListener('controllerchange', onController);
      registration.current?.removeEventListener('updatefound', watchInstall);
      installing?.removeEventListener('statechange', inspect);
    };
  }, []);

  const applyUpdate = () => {
    const waiting = registration.current?.waiting;
    if (!waiting) return;
    reloadAfterUpdate.current = true;
    waiting.postMessage('KARTULI_ACTIVATE');
  };
  return { status, updateReady, applyUpdate };
}
