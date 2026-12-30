import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getCandidateProfile, getPrivateFile, type CandidateProfile } from "../api/profiles";
import { useAuth } from "../auth/AuthContext";
import PrivateAvatar from "../components/PrivateAvatar";

export default function CandidateDetailPage() {
  const { id } = useParams();
  const { accessToken } = useAuth();
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [error, setError] = useState("");
  const [cvBusy, setCvBusy] = useState(false);
  useEffect(() => {
    if (!accessToken || !id) return;
    getCandidateProfile(accessToken, Number(id)).then(setProfile)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load this candidate profile."));
  }, [accessToken, id]);
  async function openCV() {
    if (!accessToken || !profile?.cv_url) return;
    setCvBusy(true);
    try {
      const blob = await getPrivateFile(profile.cv_url, accessToken);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url; link.download = `${profile.full_name.replace(/[^a-z0-9-_]/gi, "_")}-CV.pdf`;
      document.body.appendChild(link); link.click(); link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not download this CV."); }
    finally { setCvBusy(false); }
  }
  if (error) return <main className="wide"><div className="alert" role="alert">{error}</div><Link to="/employer/candidates">Back to candidates</Link></main>;
  if (!profile || !accessToken) return <main className="wide"><p role="status">Loading candidate profile...</p></main>;
  return (
    <main className="wide candidate-detail-page">
      <p><Link to="/employer/candidates">← Back to candidates</Link></p>
      <section className="candidate-detail-hero card">
        <PrivateAvatar url={profile.profile_picture_url} token={accessToken} name={profile.full_name} />
        <div><p className="eyebrow">Candidate profile</p><h1>{profile.full_name}</h1><p className="candidate-detail-headline">{profile.headline || "Professional profile"}</p>
          {(profile.current_qualification || profile.institution) && <p className="muted">{profile.current_qualification}{profile.field_of_study ? ` · ${profile.field_of_study}` : ""}{profile.institution ? ` · ${profile.institution}` : ""}{profile.graduation_year ? ` · ${profile.graduation_year}` : ""}</p>}
          {profile.cv_url ? <button type="button" onClick={() => void openCV()} disabled={cvBusy}>{cvBusy ? "Preparing CV..." : "Download CV"}</button> : <span className="muted">CV not uploaded</span>}
        </div>
      </section>
      <section className="card candidate-detail-section"><h2>About</h2><p>{profile.bio || "No introduction has been added yet."}</p></section>
      <section className="card candidate-detail-section"><h2>Education</h2><dl className="profile-facts">
        <div><dt>Qualification</dt><dd>{profile.current_qualification || "Not provided"}</dd></div>
        <div><dt>Institution</dt><dd>{profile.institution || "Not provided"}</dd></div>
        <div><dt>Field of study</dt><dd>{profile.field_of_study || "Not provided"}</dd></div>
        <div><dt>Graduation year</dt><dd>{profile.graduation_year || "Not provided"}</dd></div>
      </dl></section>
      <section className="card candidate-detail-section"><h2>Skills</h2>{profile.skills.length ? <div className="candidate-card-skills">{profile.skills.map((item) => <span className="chip chip-own" key={item.id}>{item.name}</span>)}</div> : <p>No skills listed.</p>}</section>
      <section className="candidate-detail-section"><h2>Projects and evidence</h2>{profile.projects.length ? <div className="candidate-project-grid">{profile.projects.map((project) => <article className="card" key={project.id}><h3>{project.title}</h3><p>{project.description}</p><a href={project.url} target="_blank" rel="noreferrer">View {project.link_type} project</a>{project.skills.length > 0 && <div className="candidate-card-skills">{project.skills.map((item) => <span className="chip chip-own" key={item.id}>{item.name}</span>)}</div>}</article>)}</div> : <p>No projects have been added yet.</p>}</section>
    </main>
  );
}
