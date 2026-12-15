import { type FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { listOpenings, type Opening } from "../api/openings";
import { describeDeadline } from "../lib/dates";

/** Public page: browse and search published openings. */
export default function OpeningsPage() {
  const [search, setSearch] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [openOnly, setOpenOnly] = useState(false);
  const [openings, setOpenings] = useState<Opening[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setOpenings(null);
    listOpenings({ search: submitted, openOnly })
      .then((data) => {
        if (!cancelled) {
          setOpenings(data);
          setError("");
        }
      })
      .catch(() => !cancelled && setError("Could not load openings. Please try again."));
    return () => {
      cancelled = true;
    };
  }, [submitted, openOnly]);

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    setSubmitted(search);
  }

  return (
    <main className="wide">
      <h1>Openings</h1>
      <form className="search-form" onSubmit={handleSearch} role="search" aria-label="Search openings">
        <div className="field">
          <label htmlFor="opening-search">Search by title, company or description</label>
          <input id="opening-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="field field-inline">
          <input id="open-only" type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} />
          <label htmlFor="open-only">Show only openings that are still open</label>
        </div>
        <button type="submit">Search</button>
      </form>

      {error && (
        <div className="alert" role="alert">
          {error}
        </div>
      )}
      {!error && openings === null && <p role="status">Loading openings...</p>}
      {openings !== null && openings.length === 0 && <p>No openings found.</p>}
      <ul className="project-list">
        {openings?.map((opening) => (
          <li key={opening.id} className="card">
            <h2 className="card-title">
              <Link to={`/openings/${opening.id}`}>{opening.title}</Link>
            </h2>
            <p className="hint">
              {opening.company_name} | {opening.opening_type} | {describeDeadline(opening.deadline)}
            </p>
            {opening.required_skills.length > 0 && (
              <ul className="chips" aria-label={`Required skills for ${opening.title}`}>
                {opening.required_skills.map((skill) => (
                  <li key={skill.id}>
                    <span className="chip chip-req">{skill.name}</span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
