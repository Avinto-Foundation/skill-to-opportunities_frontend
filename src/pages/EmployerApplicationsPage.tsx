
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import {
  getReceivedApplication,
  getReceivedApplications,
  updateReceivedApplication,
  type ApplicationStatus,
  type EmployerApplication,
  type EmployerApplicationDetail,
} from "../api/applications";
import { ApiError } from "../api/client";

const statusLabels: Record<ApplicationStatus, string> = {
  submitted: "Submitted",
  under_review: "Under review",
  shortlisted: "Shortlisted",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

export default function EmployerApplicationsPage() {
  const { accessToken } = useAuth();

  const [applications, setApplications] = useState<EmployerApplication[]>([]);
  const [selected, setSelected] =
    useState<EmployerApplicationDetail | null>(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [newStatus, setNewStatus] = useState<
    "under_review" | "shortlisted" | "rejected"
  >("under_review");

  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadApplications() {
    if (!accessToken) return;

    setLoading(true);
    setError("");

    try {
      const data = await getReceivedApplications(accessToken);
      setApplications(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load applications.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadApplications();
  }, [accessToken]);

  async function openApplication(id: number) {
    if (!accessToken) return;

    setDetailLoading(true);
    setError("");
    setMessage("");

    try {
      const detail = await getReceivedApplication(accessToken, id);
      setSelected(detail);
      setNewStatus(
        detail.status === "shortlisted" ||
          detail.status === "rejected" ||
          detail.status === "under_review"
          ? detail.status
          : "under_review",
      );
      setRejectionReason(detail.rejection_reason || "");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load application details.",
      );
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleUpdate() {
    if (!accessToken || !selected) return;

    if (newStatus === "rejected" && !rejectionReason.trim()) {
      setError("Please provide a reason for rejecting this application.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const updated = await updateReceivedApplication(
        accessToken,
        selected.id,
        {
          status: newStatus,
          ...(newStatus === "rejected"
            ? { rejection_reason: rejectionReason.trim() }
            : {}),
        },
      );

      setSelected(updated);
      setMessage("Application status updated successfully.");
      await loadApplications();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not update application status.",
      );
    } finally {
      setSaving(false);
    }
  }

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const matchesStatus =
        filter === "all" || application.status === filter;

      const query = search.trim().toLowerCase();
      const matchesSearch =
        !query ||
        application.candidate_name.toLowerCase().includes(query) ||
        application.opening_title.toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [applications, filter, search]);

  return (
    <main className="wide employer-applications">
      <header>
        <h1>Received Applications</h1>
        <p className="hint">
          Review candidates, explore their project evidence, and manage
          application status.
        </p>
      </header>

      {error && <div className="alert" role="alert">{error}</div>}
      {message && <p role="status">{message}</p>}

      <section className="card">
        <h2>Applications</h2>

        <div className="field">
          <label htmlFor="application-search">Search candidates or openings</label>
          <input
            id="application-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or opening..."
          />
        </div>

        <div className="field">
          <label htmlFor="application-filter">Filter by status</label>
          <select
            id="application-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">All applications</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <p role="status">Loading applications...</p>
        ) : filteredApplications.length === 0 ? (
          <p>No applications found.</p>
        ) : (
          <ul className="project-list">
            {filteredApplications.map((application) => (
              <li className="card" key={application.id}>
                <h3>{application.candidate_name}</h3>
                <p><strong>Opening:</strong> {application.opening_title}</p>
                <p>
                  <strong>Status:</strong>{" "}
                  {statusLabels[application.status]}
                </p>
                <p>
                  <strong>Match score:</strong>{" "}
                  {application.score === null
                    ? "Not available"
                    : `${application.score}%`}
                </p>
                <button
                  type="button"
                  onClick={() => void openApplication(application.id)}
                >
                  Review application
                </button>
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          className="chip-add"
          onClick={() => void loadApplications()}
          disabled={loading}
        >
          Refresh applications
        </button>
      </section>

      {detailLoading && <p role="status">Loading candidate details...</p>}

      {selected && (
        <section className="card">
          <h2>Candidate Details</h2>

          <h3>{selected.snapshot.profile.full_name}</h3>
          <p>{selected.snapshot.profile.email}</p>
          <p>{selected.snapshot.profile.headline}</p>
          <p>{selected.snapshot.profile.bio}</p>

          <h3>Skills</h3>
          {selected.snapshot.profile.skills.length ? (
            <ul className="chips">
              {selected.snapshot.profile.skills.map((skill) => (
                <li className="chip chip-own" key={skill}>{skill}</li>
              ))}
            </ul>
          ) : (
            <p>No skills recorded in the submitted snapshot.</p>
          )}

          <h3>Projects</h3>
          {selected.snapshot.projects.length ? (
            <ul className="project-list">
              {selected.snapshot.projects.map((project) => (
                <li className="card" key={project.id}>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <p>
                    <strong>Project type:</strong> {project.link_type}
                  </p>
                  {project.url && (
                    <p>
                      <a href={project.url} target="_blank" rel="noreferrer">
                        View project
                      </a>
                    </p>
                  )}
                  <p>
                    <strong>Skills:</strong> {project.skills.join(", ") || "None"}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p>No projects were submitted.</p>
          )}

          <h3>Match information</h3>
          <p>
            <strong>Score:</strong>{" "}
            {selected.snapshot.match.score === null
              ? "Not available"
              : `${selected.snapshot.match.score}%`}
          </p>
          <p>{selected.snapshot.match.label}</p>

          <h3>Manage application</h3>
          <p>
            Current status: <strong>{statusLabels[selected.status]}</strong>
          </p>

          {selected.status === "withdrawn" ? (
            <p>This application was withdrawn by the candidate and cannot be changed.</p>
          ) : (
            <>
              <div className="field">
                <label htmlFor="new-status">Update status</label>
                <select
                  id="new-status"
                  value={newStatus}
                  onChange={(event) =>
                    setNewStatus(
                      event.target.value as
                        | "under_review"
                        | "shortlisted"
                        | "rejected",
                    )
                  }
                >
                  <option value="under_review">Under review</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              {newStatus === "rejected" && (
                <div className="field">
                  <label htmlFor="rejection-reason">Reason for rejection</label>
                  <textarea
                    id="rejection-reason"
                    rows={4}
                    value={rejectionReason}
                    onChange={(event) =>
                      setRejectionReason(event.target.value)
                    }
                    placeholder="Provide constructive feedback..."
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => void handleUpdate()}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save status"}
              </button>
            </>
          )}

          <button
            type="button"
            className="secondary"
            onClick={() => {
              setSelected(null);
              setMessage("");
              setError("");
            }}
          >
            Close details
          </button>
        </section>
      )}
    </main>
  );
}
