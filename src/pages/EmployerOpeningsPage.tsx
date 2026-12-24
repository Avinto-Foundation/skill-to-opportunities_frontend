
import { useEffect, useState } from "react";

import { useAuth } from "../auth/AuthContext";
import {
  createOpening,
  deleteOpening,
  getMyOpenings,
  updateOpening,
  type EmployerOpening,
  type OpeningInput,
  type OpeningType,
} from "../api/openings";
import { ApiError } from "../api/client";
import type { Skill } from "../api/skills";
import SkillPicker from "../components/SkillPicker";

interface OpeningForm {
  title: string;
  description: string;
  opening_type: OpeningType;
  deadline: string;
  required_skills: Skill[];
  preferred_skills: Skill[];
}

function emptyForm(): OpeningForm {
  return {
    title: "",
    description: "",
    opening_type: "internship",
    deadline: "",
    required_skills: [],
    preferred_skills: [],
  };
}

function toLocalDateTime(value: string): string {
  const date = new Date(value);
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000,
  );
  return localDate.toISOString().slice(0, 16);
}

function toOpeningInput(form: OpeningForm): OpeningInput {
  return {
    title: form.title.trim(),
    description: form.description.trim(),
    opening_type: form.opening_type,
    deadline: new Date(form.deadline).toISOString(),
    required_skill_ids: form.required_skills.map((skill) => skill.id),
    preferred_skill_ids: form.preferred_skills.map((skill) => skill.id),
  };
}

export default function EmployerOpeningsPage() {
  const { accessToken } = useAuth();

  const [openings, setOpenings] = useState<EmployerOpening[]>([]);
  const [form, setForm] = useState<OpeningForm>(emptyForm());
  const [editingId, setEditingId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadOpenings() {
    if (!accessToken) return;

    setLoading(true);
    setError("");

    try {
      const data = await getMyOpenings(accessToken);
      setOpenings(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load your openings.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadOpenings();
  }, [accessToken]);

  function updateForm<K extends keyof OpeningForm>(
    field: K,
    value: OpeningForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function resetForm() {
    setForm(emptyForm());
    setEditingId(null);
    setError("");
    setMessage("");
  }

  function startEditing(opening: EmployerOpening) {
    setEditingId(opening.id);
    setForm({
      title: opening.title,
      description: opening.description,
      opening_type: opening.opening_type,
      deadline: toLocalDateTime(opening.deadline),
      required_skills: opening.required_skills,
      preferred_skills: opening.preferred_skills,
    });
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!accessToken) {
      setError("Please log in again.");
      return;
    }

    if (new Date(form.deadline).getTime() <= Date.now()) {
      setError("Please choose a future deadline.");
      return;
    }

    if (form.required_skills.length === 0) {
      setError("Please select at least one required skill.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

        try {
      const input = toOpeningInput(form);
      let successMessage: string;

      if (editingId !== null) {
        await updateOpening(accessToken, editingId, input);
        successMessage = "Opening updated successfully.";
      } else {
        await createOpening(accessToken, input);
        successMessage = "Opening saved as a draft successfully.";
      }

      resetForm();
      setMessage(successMessage);
      await loadOpenings();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Could not save the opening.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handlePublish(opening: EmployerOpening) {
    if (!accessToken) return;

    setError("");
    setMessage("");

    try {
      await updateOpening(accessToken, opening.id, {
        is_published: !opening.is_published,
      });

      setMessage(
        opening.is_published
          ? "Opening unpublished successfully."
          : "Opening published successfully.",
      );

      await loadOpenings();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update publishing status.",
      );
    }
  }

  async function handleDelete(opening: EmployerOpening) {
    if (!accessToken) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${opening.title}"?`,
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await deleteOpening(accessToken, opening.id);
      setMessage("Opening deleted successfully.");

      if (editingId === opening.id) {
        resetForm();
      }

      await loadOpenings();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not delete this opening. It may have applications.",
      );
    }
  }

  return (
    <main className="wide">
      <header>
        <h1>My Openings</h1>
        <p className="hint">
          Create and manage your job and internship opportunities.
        </p>
      </header>

      {error && (
        <div className="alert" role="alert">
          {error}
        </div>
      )}

      {message && <p role="status">{message}</p>}

      <section className="card">
        <h2>{editingId === null ? "Create an opening" : "Edit opening"}</h2>

        <form onSubmit={(event) => void handleSubmit(event)}>
          <div className="field">
            <label htmlFor="opening-title">Opening title</label>
            <input
              id="opening-title"
              value={form.title}
              onChange={(event) =>
                updateForm("title", event.target.value)
              }
              placeholder="Example: Frontend Developer Intern"
              maxLength={150}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="opening-type">Opening type</label>
            <select
              id="opening-type"
              value={form.opening_type}
              onChange={(event) =>
                updateForm("opening_type", event.target.value as OpeningType)
              }
            >
              <option value="internship">Internship</option>
              <option value="job">Job</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="opening-description">Description</label>
            <textarea
              id="opening-description"
              rows={5}
              value={form.description}
              onChange={(event) =>
                updateForm("description", event.target.value)
              }
              placeholder="Describe the role, responsibilities and expectations..."
            />
          </div>

          <div className="field">
            <label htmlFor="opening-deadline">Application deadline</label>
            <input
              id="opening-deadline"
              type="datetime-local"
              value={form.deadline}
              min={toLocalDateTime(new Date().toISOString())}
              onChange={(event) =>
                updateForm("deadline", event.target.value)
              }
              required
            />
          </div>

          <SkillPicker
            label="Required skills"
            selected={form.required_skills}
            onChange={(skills) => {
              updateForm("required_skills", skills);
              setForm((current) => ({
                ...current,
                required_skills: skills,
                preferred_skills: current.preferred_skills.filter(
                  (preferred) =>
                    !skills.some((required) => required.id === preferred.id),
                ),
              }));
            }}
          />

          <SkillPicker
            label="Preferred skills"
            selected={form.preferred_skills}
            onChange={(skills) => {
              setForm((current) => ({
                ...current,
                preferred_skills: skills.filter(
                  (preferred) =>
                    !current.required_skills.some(
                      (required) => required.id === preferred.id,
                    ),
                ),
              }));
            }}
          />

          <p className="hint">
            A skill cannot be both required and preferred. Selecting it as
            required removes it from the preferred list.
          </p>

          <button type="submit" disabled={saving}>
            {saving
              ? "Saving..."
              : editingId === null
                ? "Save as draft"
                : "Save changes"}
          </button>

          {editingId !== null && (
            <button
              type="button"
              className="secondary"
              onClick={resetForm}
              disabled={saving}
            >
              Cancel editing
            </button>
          )}
        </form>
      </section>

      <section className="card">
        <h2>Your openings</h2>

        {loading ? (
          <p role="status">Loading your openings...</p>
        ) : openings.length === 0 ? (
          <p>You haven't created any openings yet.</p>
        ) : (
          <ul className="project-list">
            {openings.map((opening) => (
              <li className="card" key={opening.id}>
                <h3>{opening.title}</h3>

                <p>
                  <strong>Type:</strong> {opening.opening_type}
                </p>

                <p>
                  <strong>Deadline:</strong>{" "}
                  {new Date(opening.deadline).toLocaleString()}
                </p>

                <p>
                  <strong>Publication:</strong>{" "}
                  {opening.is_published ? "Published" : "Draft"}
                </p>

                <p>
                  <strong>Application status:</strong>{" "}
                  {opening.is_open ? "Open" : "Closed"}
                </p>

                <p>
                  <strong>Required skills:</strong>{" "}
                  {opening.required_skills.map((skill) => skill.name).join(", ") || "None"}
                </p>

                <p>
                  <strong>Preferred skills:</strong>{" "}
                  {opening.preferred_skills.map((skill) => skill.name).join(", ") || "None"}
                </p>

                <button
                  type="button"
                  onClick={() => startEditing(opening)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  className="secondary"
                  onClick={() => void handlePublish(opening)}
                >
                  {opening.is_published ? "Unpublish" : "Publish"}
                </button>

                <button
                  type="button"
                  className="secondary"
                  onClick={() => void handleDelete(opening)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          className="secondary"
          onClick={() => void loadOpenings()}
          disabled={loading}
        >
          Refresh openings
        </button>
      </section>
    </main>
  );
}
