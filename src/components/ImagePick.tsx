import { Shot } from './Shot';

export function ImagePick({ prompt, options, onPick }: { prompt: string; options: { id: string; label: string; shot: string }[]; onPick: (id: string) => void }) {
  return (
    <div className="choices">
      <p className="choice-prompt">{prompt}</p>
      <div className="imagepick">
        {options.map((o) => (
          <button key={o.id} onClick={() => onPick(o.id)} aria-label={o.label}>
            <Shot code={o.shot} />
            <span>{o.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
