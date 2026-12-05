import { useEffect, useState } from "react";

import { listSkills, type Skill } from "../api/skills";

interface SkillPickerProps {
  /** Visible label for the search box. */
  label: string;
  /** Skills chosen so far. */
  selected: Skill[];
  /** Called with the new list whenever a skill is added or removed. */
  onChange: (skills: Skill[]) => void;
}

/** Search the shared skill list and choose skills. "ReactJS" finds "React" through aliases. */
export default function SkillPicker({ label, selected, onChange }: SkillPickerProps) {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<Skill[]>([]);
  const [failed, setFailed] = useState(false);
  const inputId = `skill-search-${label.replace(/\s+/g, "-").toLowerCase()}`;

  useEffect(() => {
    if (!search.trim()) {
      setResults([]);
      return;
    }
    let cancelled = false;
    listSkills(search)
      .then((skills) => {
        if (!cancelled) {
          setResults(skills);
          setFailed(false);
        }
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [search]);

  const available = results.filter((skill) => !selected.some((s) => s.id === skill.id));

  return (
    <div className="field">
      <label htmlFor={inputId}>{label}</label>
      <input id={inputId} type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Type a skill, for example React" autoComplete="off" />
      {failed && (
        <span className="error" role="alert">
          Could not load skills. Please try again.
        </span>
      )}
      {search.trim() && !failed && available.length === 0 && <span className="hint">No skills found.</span>}
      {available.length > 0 && (
        <ul className="chips" aria-label="Search results">
          {available.map((skill) => (
            <li key={skill.id}>
              <button type="button" className="chip chip-add" onClick={() => onChange([...selected, skill])}>
                Add {skill.name}
              </button>
            </li>
          ))}
        </ul>
      )}
      {selected.length > 0 && (
        <ul className="chips" aria-label="Selected skills">
          {selected.map((skill) => (
            <li key={skill.id}>
              <span className="chip chip-own">
                {skill.name}
                <button type="button" aria-label={`Remove ${skill.name}`} onClick={() => onChange(selected.filter((s) => s.id !== skill.id))}>
                  x
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
