import { useCallback, useEffect, useState } from "react";

import { createProject, deleteProject, getMyProfile, type MyProfile, type ProfileInput, type ProjectInput, updateMyProfile } from "../api/profiles";
import { useAuth } from "../auth/AuthContext";
import ProfileForm from "../components/ProfileForm";
import ProjectForm from "../components/ProjectForm";

/** The candidate's own page: edit the profile and manage projects. */
export default function ProfilePage() {
  const { accessToken, logout } = useAuth();
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!accessToken) return;
    try {
      setProfile(await getMyProfile(accessToken));
    } catch {
      setError("Could not load your profile. Please log in again.");
      logout();
    }
  }, [accessToken, logout]);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) return <main><p role="alert">{error}</p></main>;
  if (!profile || !accessToken) return <main><p role="status">Loading your profile...</p></main>;

  async function saveProfile(input: ProfileInput) {
    setProfile(await updateMyProfile(accessToken!, input));
  }

  async function addProject(input: ProjectInput) {
    await createProject(accessToken!, input);
    await load();
  }

  async function removeProject(id: number) {
    await deleteProject(accessToken!, id);
    await load();
  }

  return (
    <main className="wide">
      <h1>My profile</h1>
      <ProfileForm profile={profile} onSave={saveProfile} />
      <h2>My projects</h2>
      {profile.projects.length === 0 && <p>No projects yet. Add one below to back up your skills.</p>}
      <ul className="project-list">
        {profile.projects.map((project) => (
          <li key={project.id} className="card">
            <h3>{project.title}</h3>
            {project.description && <p>{project.description}</p>}
            <p>
              <a href={project.url} target="_blank" rel="noreferrer">
                {project.link_type}: {project.url}
              </a>
            </p>
            {project.skills.length > 0 && (
              <ul className="chips" aria-label={`Skills for ${project.title}`}>
                {project.skills.map((skill) => (
                  <li key={skill.id}>
                    <span className="chip chip-own">{skill.name}</span>
                  </li>
                ))}
              </ul>
            )}
            <button type="button" className="secondary" onClick={() => removeProject(project.id)} aria-label={`Delete ${project.title}`}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      <h2>Add a project</h2>
      <ProjectForm onSave={addProject} />
    </main>
  );
}
