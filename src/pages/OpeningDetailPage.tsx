
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { applyToOpening } from "../api/applications";
import {
  getMyProfile,
  type MyProfile,
  type Project,
} from "../api/profiles";
import { getMatch, getOpening, type Match, type Opening } from "../api/openings";
import { useAuth } from "../auth/AuthContext";
import MatchPanel from "../components/MatchPanel";
import { describeDeadline } from "../lib/dates";

function SkillChips({
  title,
  skills,
  className,
}: {
  title: string;
  skills: Opening["required_skills"];
  className: string;
}) {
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

function getMissingRequirements(profile: MyProfile): string[] {
  const missing: string[] = [];

  if (!profile.profile_picture_url) {
    missing.push("Profile picture");
  }

  if (!profile.cv_url) {
    missing.push("CV / Resume");
  }

  if (!profile.current_qualification.trim()) {
    missing.push("Educational qualification");
  }

  if (!profile.institution.trim()) {
    missing.push("College or university");
  }

  if (!profile.field_of_study.trim()) {
    missing.push("Field of study");
  }

  const hasValidProject = profile.projects.some((project) => {
    try {
      const url = new URL(project.url);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  });

  if (!hasValidProject) {
    missing.push("At least one project with a valid link");
  }

  return missing;
}

export default function OpeningDetailPage() {
  const { id } = useParams();
  const { user, accessToken } = useAuth();

  const [opening, setOpening] = useState<Opening | null>(null);
  const [match, setMatch] = useState<Match | null>(null);
  const [profile, setProfile] = useState<MyProfile | null>(null);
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
      getMatch(accessToken, openingId)
        .then(setMatch)
        .catch(() => setMatch(null));

      setLoadingProjects(true);
      setApplicationError("");

      getMyProfile(accessToken)
        .then((loadedProfile) => {
          setProfile(loadedProfile);
          setProjects(loadedProfile.projects);
        })
        .catch(() => {
          setApplicationError(
            "Could not load your profile. Please refresh or try again.",
          );
        })
        .finally(() => setLoadingProjects(false));
    }
  }, [user, accessToken, openingId]);

  const missingRequirements = profile
    ? getMissingRequirements(profile)
    : [];

  const profileComplete =
    profile !== null && missingRequirements.length === 0;

  function toggleProject(projectId: number) {
    setSelectedProjects((current) =>
      current.includes(projectId)
        ? current.filter((id) => id !== projectId)
        : [...current, projectId],
    );
  }

  async function handleApply() {
    if (!accessToken || !profileComplete || submitting) return;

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
        err instanceof Error
          ? err.message
          : "Could not submit your application.",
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
    return (
      <main>
        <p role="status">Loading opening...</p>
      </main>
    );
  }

  return (
    <main className="wide">
      <Link to="/openings">Back to openings</Link>

      <h1>{opening.title}</h1>

      <p className="hint">
        {opening.company_name} | {opening.opening_type} |{" "}
        {describeDeadline(opening.deadline)}
      </p>

      {!opening.is_open && (
        <p role="status" className="alert">
          This opening is closed.
        </p>
      )}

      {opening.description && <p>{opening.description}</p>}

      <SkillChips
        title="Required skills"
        skills={opening.required_skills}
        className="chip-req"
      />

      <SkillChips
        title="Preferred skills"
        skills={opening.preferred_skills}
        className="chip-req"
      />

      {match && <MatchPanel match={match} />}

      {!user && (
        <p>
          <Link to="/login">Log in</Link> as a candidate to see how well you
          match and apply.
        </p>
      )}

      {user?.role === "candidate" && opening.is_open && (
        <section aria-labelledby="apply-heading">
          <h2 id="apply-heading">Apply for this opportunity</h2>

          <p>
            Before applying, make sure your candidate profile contains all
            required information.
          </p>

          {loadingProjects && (
            <p role="status">Checking your profile...</p>
          )}

          {!loadingProjects && profile && (
            <>
              <div className="card">
                <h3>Profile completion requirements</h3>

                {profileComplete ? (
                  <p className="success-message" role="status">
                    Your profile is complete. You can apply for this
                    opportunity.
                  </p>
                ) : (
                  <>
                    <p className="hint">
                      Complete the following items before submitting your
                      application:
                    </p>

                    <ul className="profile-requirements-list">
                      {missingRequirements.map((requirement) => (
                        <li key={requirement}>
                          <span aria-hidden="true">○</span> {requirement}
                        </li>
                      ))}
                    </ul>

                    <Link to="/profile" className="button button-outline">
                      Complete my profile
                    </Link>
                  </>
                )}
              </div>

              <p>
                Select the projects you want to include with your
                application. Selecting projects is optional, but having at
                least one project in your profile is compulsory.
              </p>

              {projects.length > 0 && (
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

              {applicationError && (
                <p role="alert">{applicationError}</p>
              )}

              {success && (
                <p role="status">
                  {success}{" "}
                  <Link to="/applications">View my applications</Link>
                </p>
              )}

              <button
                type="button"
                onClick={handleApply}
                disabled={
                  submitting ||
                  loadingProjects ||
                  !profileComplete ||
                  Boolean(success)
                }
              >
                {submitting ? "Submitting..." : "Apply"}
              </button>
            </>
          )}

          {!loadingProjects && !profile && (
            <p role="alert">
              Your profile could not be checked. Please refresh the page
              before applying.
            </p>
          )}
        </section>
      )}
    </main>
  );
}
