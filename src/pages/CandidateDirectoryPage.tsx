import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCandidateDirectory, type CandidateProfile } from "../api/profiles";
import { listSkills, type Skill } from "../api/skills";
import { useAuth } from "../auth/AuthContext";
import PrivateAvatar from "../components/PrivateAvatar";

export default function CandidateDirectoryPage() {
  const { accessToken } = useAuth();
  const [candidates, setCandidates] = useState<CandidateProfile[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [search, setSearch] = useState("");
  const [skill, setSkill] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => { listSkills().then(setSkills).catch(() => setSkills([])); }, []);
  useEffect(() => {
    if (!accessToken) return;
    let active = true; setLoading(true); setError("");
    getCandidateDirectory(accessToken, search, skill).then((data) => { if (active) setCandidates(data); })
      .catch((err) => { if (active) setError(err instanceof Error ? err.message : "Could not load candidates."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [accessToken, search, skill]);
  return (
    <main className="wide candidate-directory-page">
      <header className="page-heading"><p className="eyebrow">Verified employer workspace</p><h1>Browse candidates</h1><p className="hint">Discover candidates across the platform, review their skills and project evidence, and view their CVs. You do not need to have an open application with them.</p></header>
      <section className="directory-filters card">
        <div className="field"><label htmlFor="candidate-search">Search candidates</label><input id="candidate-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, education, skill or project..." /></div>
        <div className="field"><label htmlFor="candidate-skill">Filter by skill</label><select id="candidate-skill" value={skill} onChange={(e) => setSkill(e.target.value)}><option value="">All skills</option>{skills.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
      </section>
      {error && <div className="alert" role="alert">{error}</div>}
      {loading ? <p role="status">Loading candidate profiles...</p> : candidates.length === 0 ? <div className="card empty-state"><h2>No candidates found</h2><p>Try a different search or skill filter.</p></div> : (
        <div className="candidate-directory-grid">
          {candidates.map((candidate) => <article className="card candidate-card" key={candidate.id}>
            <div className="candidate-card-head"><PrivateAvatar url={candidate.profile_picture_url} token={accessToken!} name={candidate.full_name} size="small" /><div><h2>{candidate.full_name}</h2><p>{candidate.headline || "Candidate"}</p></div></div>
            <p className="candidate-card-bio">{candidate.bio || "This candidate has not added an introduction yet."}</p>
            {(candidate.current_qualification || candidate.institution) && <p className="candidate-education"><strong>{candidate.current_qualification}</strong>{candidate.institution ? ` · ${candidate.institution}` : ""}</p>}
            <div className="candidate-card-skills">{candidate.skills.slice(0, 5).map((item) => <span className="chip chip-own" key={item.id}>{item.name}</span>)}{candidate.skills.length > 5 && <span className="muted">+{candidate.skills.length - 5} more</span>}</div>
            <div className="candidate-card-footer"><span className="muted">{candidate.projects.length} project{candidate.projects.length === 1 ? "" : "s"} · {candidate.cv_url ? "CV available" : "No CV"}</span><Link className="button button-small" to={`/employer/candidates/${candidate.id}`}>View profile</Link></div>
          </article>)}
        </div>
      )}
    </main>
  );
}
