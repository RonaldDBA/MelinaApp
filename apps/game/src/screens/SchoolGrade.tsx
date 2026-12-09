export function schoolGradeLabel(grade: number) {
  return grade === 0 ? 'Préscolaire' : grade === 1 ? '1re année' : `${grade}e année`;
}

export function SchoolGradeSelect({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label>Année scolaire
      <select aria-label="Année scolaire" required value={value} onChange={event => onChange(event.target.value)}>
        <option value="">Choisir</option>
        {Array.from({ length: 7 }, (_, grade) => <option key={grade} value={grade}>{schoolGradeLabel(grade)}</option>)}
        <option value="unspecified">À préciser</option>
      </select>
    </label>
  );
}

export const selectedSchoolGrade = (value: string) => value === 'unspecified' ? null : Number(value);
