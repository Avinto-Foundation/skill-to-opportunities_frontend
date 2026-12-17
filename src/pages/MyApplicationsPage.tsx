
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  getMyApplications,
  withdrawApplication,
  type Application,
} from "../api/applications";
import { useAuth } from "../auth/AuthContext";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString();
}

function formatStatus(status: Application["status"]) {
  const labels: Record<Application["status"], string> = {
    submitted: "Submitted",
    under_review: "Under Review",
    shortlisted: "Shortlisted",
    rejected: "Rejected",
    withdrawn: "Withdrawn",
  };

  return labels[status];
}

export default function MyApplicationsPage() {
  const { accessToken } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [withdrawingId, setWithdrawingId] = useState<number | null>(null);

  const loadApplications = useCallback(async () => {
    if (!accessToken) return;

    try {
      setError("");
      setApplications(await getMyApplications(accessToken));
    } catch {
      setError("Could not load your applications. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    void loadApplications();
  }, [loadApplications]);

  async function handleWithdraw(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to withdraw this application? This action cannot be undone.",
    );

    if (!confirmed || !accessToken) return;

    setWithdrawingId(id);
    setActionError("");

    try {
      await withdrawApplication(accessToken, id);
      await loadApplications();
    } catch {
      setActionError("Could not withdraw this application. Please try again.");
    } finally {
      setWithdrawingId(null);
    }
  }

  if (loading) {
    return <main><p role="status">Loading your applications...</p></main>;
  }

  return (
    <main className="wide">
      <h1>My applications</h1>
      <p>Track the opportunities you have applied for.</p>

      {error && <p role="alert">{error}</p>}
      {actionError && <p role="alert">{actionError}</p>}

      {!error && applications.length === 0 && (
        <section>
          <p>You haven't applied for any opportunities yet.</p>
          <Link to="/openings">Explore opportunities</Link>
        </section>
      )}

      <ul className="project-list">
        {applications.map((application) => (
          <li key={application.id} className="card">
            <h2>{application.opening_title}</h2>
            <p>{application.company_name}</p>

            <p>
              Status: <strong>{formatStatus(application.status)}</strong>
            </p>
            {application.status === "rejected" &&
                application.rejection_reason && (
                    <section aria-label="Rejection reason">
                        <strong>Employer's feedback:</strong>
                        <p>{application.rejection_reason}</p>
                    </section>
                )}
            <p>Match score: {application.score ?? "Not available"}</p>
            <p>Applied: {formatDate(application.submitted_at)}</p>

            <Link to={`/openings/${application.opening_id}`}>
              View opportunity
            </Link>

            {application.status !== "rejected" &&
              application.status !== "withdrawn" && (
                <div>
                  <button
                    type="button"
                    className="secondary"
                    disabled={withdrawingId === application.id}
                    onClick={() => handleWithdraw(application.id)}
                  >
                    {withdrawingId === application.id
                      ? "Withdrawing..."
                      : "Withdraw application"}
                  </button>
                </div>
              )}
          </li>
        ))}
      </ul>
    </main>
  );
}
