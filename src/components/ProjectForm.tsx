import { type FormEvent, useState } from "react";

import type { LinkType, ProjectInput } from "../api/profiles";
import type { Skill } from "../api/skills";
import FormField from "./FormField";
import SkillPicker from "./SkillPicker";

interface ProjectFormProps {
  /** Saves the project. Throw to show an error message. */
  onSave: (input: ProjectInput) => Promise<void>;
}

type Errors = Partial<Record<"title" | "url", string>>;

/** Add a project and link the skills it proves. */
export default function ProjectForm({ onSave }: ProjectFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [linkType, setLinkType] = useState<LinkType>("github");
  const [url, setUrl] = useState("");
  const [skills, setSkills] = useState<Skill[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {};
    if (!title.trim()) next.title = "Enter a project title.";
    if (!/^https?:\/\/\S+$/i.test(url.trim())) next.url = "Enter a web link that starts with http:// or https://";
    setErrors(next);
    setFormError("");
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      await onSave({ title: title.trim(), description: description.trim(), link_type: linkType, url: url.trim(), skill_ids: skills.map((s) => s.id) });
      setTitle("");
      setDescription("");
      setUrl("");
      setSkills([]);
    } catch {
      setFormError("Could not save the project. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate aria-label="Add project">
      {formError && (
        <div className="alert" role="alert">
          {formError}
        </div>
      )}
      <FormField label="Project title" name="project_title" value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} />
      <div className="field">
        <label htmlFor="project_description">What did you build?</label>
        <textarea id="project_description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="link_type">Link type</label>
        <select id="link_type" value={linkType} onChange={(e) => setLinkType(e.target.value as LinkType)}>
          <option value="github">GitHub repository</option>
          <option value="demo">Live demo</option>
          <option value="figma">Figma file</option>
          <option value="other">Other</option>
        </select>
      </div>
      <FormField label="Project link" name="project_url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} error={errors.url} />
      <SkillPicker label="Skills this project proves" selected={skills} onChange={setSkills} />
      <button type="submit" disabled={saving}>
        {saving ? "Adding..." : "Add project"}
      </button>
    </form>
  );
}
