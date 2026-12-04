import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/app.css';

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
