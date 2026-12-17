import type { Match, MatchSkill } from "../api/openings";

interface MatchPanelProps {
  match: Match;
}

function levelClass(label: string): string {
  if (label === "Strong match") return "level-strong";
  if (label === "Partial match") return "level-partial";
  return "level-low";
}

function SkillList({ title, skills, className }: { title: string; skills: MatchSkill[]; className: string }) {
  if (skills.length === 0) return null;
  return (
    <div>
      <h4>{title}</h4>
      <ul className="chips">
        {skills.map((skill) => (
          <li key={skill.id}>
            <span className={`chip ${className}`}>{skill.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Shows the match score with the reasons: which skills are proven, only listed, or missing. */
export default function MatchPanel({ match }: MatchPanelProps) {
  const all = [...match.required, ...match.preferred];
  if (match.score === null) {
    return (
      <section className="card" aria-label="Your match">
        <h3>Your match</h3>
        <p>This opening does not list any skills yet, so no score is available.</p>
      </section>
    );
  }
  return (
    <section className={`card match-panel ${levelClass(match.label)}`} aria-label="Your match">
      <h3>
        Your match: {match.score}% <span className="match-label">{match.label}</span>
      </h3>
      <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={match.score} aria-label={`Match score ${match.score} percent`}>
        <div className="bar-fill" style={{ width: `${match.score}%` }} />
      </div>
      <SkillList title="Proven by a project" skills={all.filter((s) => s.status === "proven")} className="chip-own" />
      <SkillList title="Listed on your profile, no project yet" skills={all.filter((s) => s.status === "listed")} className="chip-listed" />
      <SkillList title="Missing" skills={all.filter((s) => s.status === "missing")} className="chip-missing" />
      <p className="hint">This score is only a guide. Employers review every applicant.</p>
    </section>
  );
}
