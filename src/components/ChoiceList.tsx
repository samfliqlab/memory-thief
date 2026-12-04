import type { ChoiceOption } from '../content/schema';
import { audio } from '../audio/audio';

/** `used` marks options already played (evidence shown): greyed with a tick, not struck through like a wrong guess. */
export function ChoiceList({ prompt, options, disabled = [], onPick, used = false }: { prompt?: string; options: ChoiceOption[]; disabled?: string[]; onPick: (id: string) => void; used?: boolean }) {
  return (
    <div className="choices" role="group" aria-label={prompt ?? 'Choose'}>
      {prompt && <p className="choice-prompt">{prompt}</p>}
      {options.map((o) => (
        <button key={o.id} className={`choice ${used ? 'used' : ''}`} disabled={disabled.includes(o.id)} onClick={() => { audio.tap(); onPick(o.id); }}>
          {used && disabled.includes(o.id) && <span className="choice-tick">✓ </span>}{o.text}
        </button>
      ))}
    </div>
  );
}
