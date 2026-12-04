import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/app.css';
import { registerSW } from 'virtual:pwa-register';

// Offline cache: when a new deploy is found, swap to it and reload (the save survives reloads).
// Check on launch, whenever the app comes back to the foreground, and every 20 minutes.
registerSW({
  immediate: true,
  onRegisteredSW(_url, reg) {
    if (!reg) return;
    const check = () => { if (navigator.onLine) reg.update().catch(() => {}); };
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
    setInterval(check, 20 * 60_000);
  },
});

const root = createRoot(document.getElementById('root')!);

function Problem({ children }: { children: ReactNode }) {
  return <div style={{ padding: 24, fontFamily: 'ui-monospace, monospace', whiteSpace: 'pre-wrap', color: '#ffb4b4' }}>{children}</div>;
}

// Content is validated at load. If a writer's edit breaks a file, show which one instead of a blank screen.
import('./content').then(async ({ crossCheck }) => {
  const problems = crossCheck();
  if (problems.length && import.meta.env.DEV) console.warn('Content cross-check:\n' + problems.join('\n'));
  const { default: App } = await import('./App');
  root.render(<StrictMode><App /></StrictMode>);
}).catch((e: Error) => root.render(<Problem>{`Content error\n\n${e.message}`}</Problem>));
