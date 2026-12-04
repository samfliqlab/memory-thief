import { useEffect, useState } from 'react';
import { shotInfo } from '../content';
import { mediaUrl } from './media';

/** An image by shot code. Falls back to a labelled placeholder (shot code + description) until art lands. */
export function Shot({ code, className = '', push = false, alt = '' }: { code: string; className?: string; push?: boolean; alt?: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [code]);
  if (failed) {
    const info = shotInfo.get(code);
    return <div className={`shot-ph ${className}`}><b>{code}</b>{info?.description}</div>;
  }
  return <img className={`shot ${push ? 'push' : ''} ${className}`} src={mediaUrl(code)} alt={alt} onError={() => setFailed(true)} draggable={false} />;
}

/** Full-bleed background with a crossfade whenever the shot code changes. */
export function Backdrop({ code, push = true }: { code: string | null; push?: boolean }) {
  const [layers, setLayers] = useState<{ code: string; key: number }[]>(code ? [{ code, key: 0 }] : []);
  useEffect(() => {
    if (!code) return;
    setLayers((l) => (l[l.length - 1]?.code === code ? l : [...l.slice(-1), { code, key: Date.now() }]));
  }, [code]);
  useEffect(() => {
    if (layers.length < 2) return;
    const t = setTimeout(() => setLayers((l) => l.slice(-1)), 950);
    return () => clearTimeout(t);
  }, [layers]);
  return (
    <div className="shot-layer">
      {layers.map((l, i) => (
        <div key={l.key} style={{ position: 'absolute', inset: 0, animation: i > 0 ? 'fadeIn .9s ease both' : undefined }}>
          <Shot code={l.code} push={push} />
        </div>
      ))}
      <div className="vignette" />
    </div>
  );
}
