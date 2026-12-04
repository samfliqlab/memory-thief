import { characters } from '../content';
import { Avatar } from './Avatar';

export function Notification({ from, text, app = 'Messages', onClick }: { from: string; text: string; app?: string; onClick?: () => void }) {
  return (
    <div className="notif" onClick={onClick} role="alert">
      <Avatar who={from} />
      <div style={{ minWidth: 0 }}>
        <div className="app">{app} · now</div>
        <div className="who" style={{ color: characters[from]?.accent }}>{characters[from]?.short ?? from}</div>
        <div className="txt">{text}</div>
      </div>
    </div>
  );
}
