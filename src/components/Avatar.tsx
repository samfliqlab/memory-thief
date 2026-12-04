import { characters } from '../content';
import { avatarUrl } from './media';

export function Avatar({ who, size = '' }: { who: string; size?: '' | 'sm' | 'lg' }) {
  const c = characters[who];
  const src = avatarUrl(c?.avatar);
  if (src) return <img className={`avatar ${size}`} src={src} alt="" style={{ border: `1.5px solid ${c.accent}` }} />;
  return <div className={`avatar ${size}`} style={{ background: '#23222f', color: c?.accent }}>{(c?.short || '?').slice(0, 1)}</div>;
}
