import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { getMatch, getOpening, type Match, type Opening } from "../api/openings";
import { useAuth } from "../auth/AuthContext";
import MatchPanel from "../components/MatchPanel";
import { describeDeadline } from "../lib/dates";

function SkillChips({ title, skills, className }: { title: string; skills: Opening["required_skills"]; className: string }) {
  if (skills.length === 0) return null;
  return (
    <div>
      <h2>{title}</h2>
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

/** One opening. Logged-in candidates also see their match score. */
export default function OpeningDetailPage() {
  const { id } = useParams();
  const { user, accessToken } = useAuth();
  const [opening, setOpening] = useState<Opening | null>(null);
  const [match, setMatch] = useState<Match | null>(null);
  const [error, setError] = useState("");
  const openingId = Number(id);

  useEffect(() => {
    getOpening(openingId)
      .then(setOpening)
      .catch(() => setError("This opening could not be found."));
  }, [openingId]);

  useEffect(() => {
    if (user?.role === "candidate" && accessToken) {
      getMatch(accessToken, openingId).then(setMatch).catch(() => setMatch(null));
    }
  }, [user, accessToken, openingId]);

  if (error) {
    return (
      <main>
        <p role="alert">{error}</p>
        <Link to="/openings">Back to openings</Link>
      </main>
    );
  }
  if (!opening) return <main><p role="status">Loading opening...</p></main>;

  return (
    <main className="wide">
      <Link to="/openings">Back to openings</Link>
      <h1>{opening.title}</h1>
      <p className="hint">
        {opening.company_name} | {opening.opening_type} | {describeDeadline(opening.deadline)}
      </p>
      {!opening.is_open && <p role="status" className="alert">This opening is closed.</p>}
      {opening.description && <p>{opening.description}</p>}
      <SkillChips title="Required skills" skills={opening.required_skills} className="chip-req" />
      <SkillChips title="Preferred skills" skills={opening.preferred_skills} className="chip-req" />
      {match && <MatchPanel match={match} />}
      {!user && (
        <p>
          <Link to="/login">Log in</Link> as a candidate to see how well you match.
        </p>
      )}
    </main>
  );
}
