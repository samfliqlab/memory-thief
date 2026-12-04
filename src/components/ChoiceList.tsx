import type { ChoiceOption } from '../content/schema';
import { audio } from '../audio/audio';

export function ChoiceList({ prompt, options, disabled = [], onPick, hint }: { prompt?: string; options: ChoiceOption[]; disabled?: string[]; onPick: (id: string) => void; hint?: string }) {
  return (
    <div className="choices" role="group" aria-label={prompt ?? 'Choose'}>
      {prompt && <p className="choice-prompt">{prompt}</p>}
      {options.map((o) => (
        <button key={o.id} className="choice" disabled={disabled.includes(o.id)} onClick={() => { audio.tap(); onPick(o.id); }}>
          {o.text}
          {hint && o === options[0] ? null : null}
        </button>
      ))}
    </div>
  );
}
