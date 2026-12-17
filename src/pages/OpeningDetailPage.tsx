
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { applyToOpening } from "../api/applications";
import { getMyProfile, type Project } from "../api/profiles";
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

export default function OpeningDetailPage() {
  const { id } = useParams();
  const { user, accessToken } = useAuth();

  const [opening, setOpening] = useState<Opening | null>(null);
  const [match, setMatch] = useState<Match | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjects, setSelectedProjects] = useState<number[]>([]);
  const [error, setError] = useState("");
  const [applicationError, setApplicationError] = useState("");
  const [success, setSuccess] = useState("");
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const openingId = Number(id);

  useEffect(() => {
    getOpening(openingId)
      .then(setOpening)
      .catch(() => setError("This opening could not be found."));
  }, [openingId]);

  useEffect(() => {
    if (user?.role === "candidate" && accessToken) {
      getMatch(accessToken, openingId).then(setMatch).catch(() => setMatch(null));

      setLoadingProjects(true);
      getMyProfile(accessToken)
        .then((profile) => setProjects(profile.projects))
        .catch(() => setApplicationError("Could not load your projects. Please try again."))
        .finally(() => setLoadingProjects(false));
    }
  }, [user, accessToken, openingId]);

  function toggleProject(projectId: number) {
    setSelectedProjects((current) =>
      current.includes(projectId)
        ? current.filter((id) => id !== projectId)
        : [...current, projectId],
    );
  }

  async function handleApply() {
    if (!accessToken) return;

    setSubmitting(true);
    setApplicationError("");
    setSuccess("");

    try {
      await applyToOpening(accessToken, {
        opening: openingId,
        project_ids: selectedProjects,
      });
      setSuccess("Your application was submitted successfully.");
    } catch (err) {
      setApplicationError(
        err instanceof Error ? err.message : "Could not submit your application.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (error) {
    return (
      <main>
        <p role="alert">{error}</p>
        <Link to="/openings">Back to openings</Link>
      </main>
    );
  }

  if (!opening) {
    return <main><p role="status">Loading opening...</p></main>;
  }

  return (
    <main className="wide">
      <Link to="/openings">Back to openings</Link>

      <h1>{opening.title}</h1>

      <p className="hint">
        {opening.company_name} | {opening.opening_type} | {describeDeadline(opening.deadline)}
      </p>

      {!opening.is_open && (
        <p role="status" className="alert">This opening is closed.</p>
      )}

      {opening.description && <p>{opening.description}</p>}

      <SkillChips title="Required skills" skills={opening.required_skills} className="chip-req" />
      <SkillChips title="Preferred skills" skills={opening.preferred_skills} className="chip-req" />

      {match && <MatchPanel match={match} />}

      {!user && (
        <p>
          <Link to="/login">Log in</Link> as a candidate to see how well you match and apply.
        </p>
      )}

      {user?.role === "candidate" && opening.is_open && (
        <section aria-labelledby="apply-heading">
          <h2 id="apply-heading">Apply for this opportunity</h2>

          <p>Select projects you want to include with your application. You can apply without selecting projects.</p>

          {loadingProjects && <p role="status">Loading your projects...</p>}

          {!loadingProjects && projects.length === 0 && (
            <p>You have no projects in your profile yet. You can still apply.</p>
          )}

          {!loadingProjects && projects.length > 0 && (
            <fieldset>
              <legend>Projects to include</legend>
              {projects.map((project) => (
                <label key={project.id} className="project-option">
                  <input
                    type="checkbox"
                    checked={selectedProjects.includes(project.id)}
                    onChange={() => toggleProject(project.id)}
                  />
                  <span>{project.title}</span>
                </label>
              ))}
            </fieldset>
          )}

          {applicationError && <p role="alert">{applicationError}</p>}
          {success && (
            <p role="status">
              {success} <Link to="/applications">View my applications</Link>
            </p>
          )}

          <button
            type="button"
            onClick={handleApply}
            disabled={submitting || loadingProjects || Boolean(success)}
          >
            {submitting ? "Submitting..." : "Apply"}
          </button>
        </section>
      )}
    </main>
  );
}
