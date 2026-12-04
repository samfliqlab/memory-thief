export function Countdown({ value, chip = false }: { value: string; chip?: boolean }) {
  return (
    <div className={`countdown ${chip ? 'chip' : ''}`} aria-label={`${value} until the city forgets`}>
      <span className="digits">{value}</span>
      <span className="label">until the city forgets</span>
    </div>
  );
}
