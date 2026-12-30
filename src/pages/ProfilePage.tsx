
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  createProject,
  deleteProject,
  getMyProfile,
  removeProfilePicture,
  type MyProfile,
  type ProfileInput,
  type ProjectInput,
  updateMyProfile,
  uploadProfilePicture,
} from "../api/profiles";
import { useAuth } from "../auth/AuthContext";
import ProjectForm from "../components/ProjectForm";
import SkillPicker from "../components/SkillPicker";
import PrivateAvatar from "../components/PrivateAvatar";

export default function ProfilePage() {
  const { accessToken, user } = useAuth();

  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [pictureBusy, setPictureBusy] = useState(false);

  const [selectedSkills, setSelectedSkills] = useState<MyProfile["skills"]>([]);

  const load = useCallback(async () => {
    if (!accessToken) return;

    try {
      const loadedProfile = await getMyProfile(accessToken);
      setProfile(loadedProfile);
      setSelectedSkills(loadedProfile.skills);
    } catch {
      setError("Could not load your profile. Please refresh or log in again.");
    }
  }, [accessToken]);

  useEffect(() => {
    void load();
  }, [load]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!accessToken || !profile) return;

    const form = new FormData(event.currentTarget);
    const yearText = String(form.get("graduation_year") || "").trim();

    const input: ProfileInput = {
      headline: String(form.get("headline") || "").trim(),
      bio: String(form.get("bio") || "").trim(),
      is_public: profile.is_public,
      current_qualification: String(
        form.get("current_qualification") || "",
      ).trim(),
      institution: String(form.get("institution") || "").trim(),
      field_of_study: String(form.get("field_of_study") || "").trim(),
      graduation_year: yearText ? Number(yearText) : null,
      skill_ids: selectedSkills.map((skill) => skill.id),
    };

    setSaving(true);
    setError("");
    setMessage("");

    try {
      setProfile(await updateMyProfile(accessToken, input));
      setMessage("Your profile has been saved.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save your profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handlePicture(file?: File) {
    if (!accessToken || !file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG or WEBP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("The image must be 5 MB or smaller.");
      return;
    }

    setPictureBusy(true);
    setError("");
    setMessage("");

    try {
      setProfile(await uploadProfilePicture(accessToken, file));
      setMessage("Profile picture updated.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not upload the picture.",
      );
    } finally {
      setPictureBusy(false);
    }
  }

  async function handleRemovePicture() {
    if (!accessToken) return;

    setPictureBusy(true);
    setError("");
    setMessage("");

    try {
      await removeProfilePicture(accessToken);
      await load();
      setMessage("Profile picture removed.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not remove the picture.",
      );
    } finally {
      setPictureBusy(false);
    }
  }

  async function addProject(input: ProjectInput) {
    if (!accessToken) return;

    await createProject(accessToken, input);
    await load();
  }

  async function removeProject(id: number) {
    if (!accessToken) return;

    await deleteProject(accessToken, id);
    await load();
  }

  if (!profile || !accessToken) {
    return (
      <main className="wide">
        <p role="status">Loading your profile...</p>
        {error && <p role="alert">{error}</p>}
      </main>
    );
  }

  return (
    <main className="wide candidate-profile-page">
      <header className="page-heading">
        <p className="eyebrow">Your professional presence</p>
        <h1>My profile</h1>
        <p className="hint">
          Build a profile that shows employers who you are, what you have
          learned, and what you can do.
        </p>
      </header>

      {error && <div className="alert" role="alert">{error}</div>}
      {message && <p className="success-message" role="status">{message}</p>}

      <section className="profile-hero card">
        <PrivateAvatar
          url={profile.profile_picture_url}
          token={accessToken}
          name={user?.full_name || "Candidate"}
        />

        <div className="profile-hero-copy">
          <p className="eyebrow">Candidate profile</p>
          <h2>{user?.full_name || "Your name"}</h2>
          <p>
            {profile.headline ||
              "Add a professional headline to introduce yourself."}
          </p>

          <label className="upload-control">
            {pictureBusy ? "Uploading..." : "Upload profile picture"}
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              disabled={pictureBusy}
              onChange={(e) => {
                void handlePicture(e.target.files?.[0]);
                e.currentTarget.value = "";
              }}
            />
          </label>

          {profile.profile_picture_url && (
            <button
              type="button"
              className="button-quiet"
              disabled={pictureBusy}
              onClick={() => void handleRemovePicture()}
            >
              Remove picture
            </button>
          )}

          <span className="muted">
            JPG, PNG or WEBP · Maximum 5 MB
          </span>
        </div>
      </section>

      <section className="card profile-edit-card">
        <div className="section-title">
          <div>
            <h2>About and education</h2>
            <p className="hint">
              These details appear on your employer-visible profile.
            </p>
          </div>
        </div>

        <form onSubmit={saveProfile}>
          <div className="field">
            <label htmlFor="headline">Professional headline</label>
            <input
              id="headline"
              name="headline"
              maxLength={120}
              defaultValue={profile.headline}
              placeholder="Example: Biology graduate exploring AI and machine learning"
            />
          </div>

          <div className="field">
            <label htmlFor="bio">About me</label>
            <textarea
              id="bio"
              name="bio"
              rows={5}
              defaultValue={profile.bio}
              placeholder="Introduce yourself, your interests, and the kind of work you want to do."
            />
          </div>

          <div className="profile-form-grid">
            <div className="field">
              <label htmlFor="current_qualification">
                Current / highest qualification{" "}
                <span className="required-mark" aria-label="required">*</span>
              </label>
              <input
                id="current_qualification"
                name="current_qualification"
                required
                defaultValue={profile.current_qualification}
                placeholder="Bachelor's degree"
              />
            </div>

            <div className="field">
              <label htmlFor="institution">
                College or university{" "}
                <span className="required-mark" aria-label="required">*</span>
              </label>
              <input
                id="institution"
                name="institution"
                required
                defaultValue={profile.institution}
                placeholder="Institution name"
              />
            </div>

            <div className="field">
              <label htmlFor="field_of_study">
                Field of study{" "}
                <span className="required-mark" aria-label="required">*</span>
              </label>
              <input
                id="field_of_study"
                name="field_of_study"
                required
                defaultValue={profile.field_of_study}
                placeholder="Computer Science, Biology..."
              />
            </div>

            <div className="field">
              <label htmlFor="graduation_year">Graduation year</label>
              <input
                id="graduation_year"
                name="graduation_year"
                type="number"
                min="1950"
                max="2100"
                defaultValue={profile.graduation_year ?? ""}
                placeholder="2026"
              />
            </div>
          </div>

          <SkillPicker
            label="Skills"
            selected={selectedSkills}
            onChange={setSelectedSkills}
          />

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save profile"}
          </button>
        </form>
      </section>

      <section className="card resume-summary">
        <div>
          <h2>My CV / Resume</h2>
          <p className="hint">
            Your CV is visible to all verified employers, even when you have
            not applied for their openings.
          </p>
        </div>

        <div className="resume-actions">
          <span
            className={`status-pill ${profile.cv_url ? "status-ready" : ""}`}
          >
            {profile.cv_url ? "CV uploaded" : "No CV uploaded"}
          </span>

          <a className="button button-outline button-small" href="/cv">
            Manage my CV
          </a>
        </div>
      </section>

      <section className="profile-projects-section">
        <div className="section-title">
          <div>
            <h2>Projects and evidence</h2>
            <p className="hint">
              Projects help demonstrate the skills listed above.
            </p>
          </div>
        </div>

        {profile.projects.length === 0 && (
          <p className="empty-state">
            No projects yet. Add a project to show evidence of your skills.
          </p>
        )}

        <ul className="project-list">
          {profile.projects.map((project) => (
            <li key={project.id} className="card">
              <h3>{project.title}</h3>
              <p>{project.description}</p>

              <p>
                <a href={project.url} target="_blank" rel="noreferrer">
                  {project.link_type}: {project.url}
                </a>
              </p>

              {!!project.skills.length && (
                <ul className="chips">
                  {project.skills.map((skill) => (
                    <li key={skill.id}>
                      <span className="chip chip-own">{skill.name}</span>
                    </li>
                  ))}
                </ul>
              )}

              <button
                type="button"
                className="button-quiet"
                onClick={() => void removeProject(project.id)}
              >
                Delete project
              </button>
            </li>
          ))}
        </ul>

        <div className="card">
          <h3>Add a project</h3>
          <ProjectForm onSave={addProject} />
        </div>
      </section>
    </main>
  );
}
