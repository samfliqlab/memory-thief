import { useGame } from '../state/store';
export function Toasts() {
  const toasts = useGame((s) => s.toasts);
  return <div className="toasts" aria-live="polite">{toasts.map((t) => <div key={t.id} className="toast" style={{ color: t.accent }}>{t.text}</div>)}</div>;
}
