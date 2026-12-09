/** «2026-12» for a date, in local time */
const monthOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

/**
 * Optional month of birth (month and year only). It lets the parents' report follow the child's real age as months
 * pass, instead of the age in years given when the profile was made.
 */
export function BirthMonth({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const now = new Date();
  const latest = monthOf(new Date(now.getFullYear() - 2, now.getMonth(), 1));
  const earliest = monthOf(new Date(now.getFullYear() - 18, now.getMonth(), 1));
  return (
    <label className="birth-month">Mois de naissance (facultatif)
      <input type="month" aria-label="Mois de naissance" min={earliest} max={latest} value={value} onChange={event => onChange(event.target.value)} />
      <small>Seuls le mois et l’année sont gardés, pour comparer avec ce qui est habituel pour son âge.</small>
    </label>
  );
}
