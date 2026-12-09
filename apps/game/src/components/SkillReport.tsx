import type { SkillReport as Report, SkillReportLine } from '../api';
import { fmtDay } from '../dates';
import './skill-report.css';

/**
 * Per-skill report for parents, the same for every player (admin parents' area and family «Progrès»).
 * It shows what the child does in each game and the evidence behind it. Wording follows the research notes
 * (Preschool progression and age norms §4.4): never an IQ, a total, a percentile or a sibling comparison.
 */

const STATUS: Record<SkillReportLine['status'], string> = {
  discovering: 'Découvre',
  progressing: 'En progrès',
  mastered: 'Maîtrisé',
};

/** «ce que Léo», «ce qu’Ana»: French drops the e before a vowel (an h is left alone: some are «aspiré») */
export const ceQue = (name: string) => /^[aeiouyàâäéèêëîïôöùûü]/i.test(name) ? `ce qu’${name}` : `ce que ${name}`;

const isFirstGame = (line: SkillReportLine) => line.skillId.startsWith('cognitive.preschool-');
const schoolYear = (grade: number) => grade === 0 ? 'préscolaire' : grade === 1 ? '1re année' : `${grade}e année`;

const SUBJECT_ORDER = ['cognitive', 'mathematics', 'french', 'english', 'social-studies'];

function ageWords(months: number) {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return rest ? `${years} ans et ${rest} mois` : `${years} ans`;
}

/** a local day «2026-12-02» read at noon, so the time zone never moves it to the day before */
const day = (d: string) => fmtDay(`${d}T12:00:00`);

function SkillCard({ line }: { line: SkillReportLine }) {
  const shown = [...line.levels].reverse();
  return (
    <article className="sr-card" data-testid="skill-report-line" data-skill={line.skillId} data-comparison={line.comparison}>
      <header>
        <h4>{line.title}</h4>
        <span className="sr-status" data-status={line.status}>{STATUS[line.status]}</span>
      </header>
      <p className="sr-compare" data-comparison={line.comparison}><strong>{line.label}</strong> · {line.reference}</p>
      {line.comparison === 'beyond' && isFirstGame(line) && (
        <p className="sr-aside">Les enfants avancent à des rythmes différents selon les domaines; cela ne dit rien d’un « QI ».</p>
      )}
      {line.comparison === 'not-yet' && isFirstGame(line) && (
        <p className="sr-aside">C’est fréquent à cet âge et cela peut dépendre de l’habitude de l’écran ou de la journée.</p>
      )}
      <ol className="sr-levels">
        {shown.map((level) => (
          <li key={level.level} data-current={level.level === line.current}>
            <span className="sr-level">Niveau {level.level}</span>
            <span className="sr-desc">{level.description}</span>
            <span className="sr-evidence">
              Réussi seul du premier coup {level.recentIndependent} fois sur {level.recentOf}
              {level.recentOf < level.rounds ? ' (dernières manches)' : ''}, sur {level.days} {level.days === 1 ? 'jour' : 'jours'}
              {level.helped ? ` · avec un coup de pouce : ${level.helped}` : ''}
              {level.masteredOn ? ` · maîtrisé le ${day(level.masteredOn)}` : ''}
            </span>
            {level.ageText && <span className="sr-age">{level.ageText}</span>}
          </li>
        ))}
      </ol>
    </article>
  );
}

export function SkillReportView({ report }: { report: Report }) {
  const lines = [...report.lines].sort((a, b) =>
    (SUBJECT_ORDER.indexOf(a.subject) + 1 || 99) - (SUBJECT_ORDER.indexOf(b.subject) + 1 || 99) || a.title.localeCompare(b.title, 'fr-CA'));
  return (
    <section className="sr" data-testid="skill-report">
      <p className="sr-intro">
        Ce tableau montre {ceQue(report.name)} réussit dans les jeux du jardin. Ce n’est pas un test de QI ni une évaluation
        du développement : un jeu ne peut pas mesurer l’intelligence d’un enfant, et même les tests faits par des
        psychologues changent beaucoup avant 6 ou 7 ans.
      </p>
      <p className="sr-basis">
        {lines.some(isFirstGame) && (report.ageMonths !== null
          ? `Âge utilisé pour les premiers jeux : ${ageWords(report.ageMonths)}${report.birth ? '' : ' (estimé : ajoutez le mois de naissance dans « Modifier » pour plus de précision)'}. `
          : 'Âge inconnu : les premiers jeux ne sont pas comparés. ')}
        {lines.some((line) => !isFirstGame(line)) && report.grade !== null && `Année scolaire utilisée pour les jeux de l’école : ${schoolYear(report.grade)}. `}
        Les réponses à l’écran et sur papier comptent. Un niveau est « maîtrisé » quand l’enfant le réussit seul, du premier coup, presque à chaque fois, sur au moins deux jours.
      </p>
      {lines.length ? <div className="sr-grid">{lines.map((line) => <SkillCard key={line.skillId} line={line} />)}</div>
        : <p className="sr-empty">Aucune réponse évaluée pour le moment.</p>}
      <p className="sr-footer">
        Si vous avez une inquiétude sur son développement, parlez-en à son médecin ou au CLSC. Le jeu ne remplace pas cet avis.
        Repères officiels : <a href="https://naitreetgrandir.com/" target="_blank" rel="noreferrer">Naître et grandir</a>.
      </p>
    </section>
  );
}
