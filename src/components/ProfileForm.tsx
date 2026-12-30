
import { type FormEvent, useState } from "react";

import type { MyProfile, ProfileInput } from "../api/profiles";
import FormField from "./FormField";
import SkillPicker from "./SkillPicker";

interface ProfileFormProps {
  profile: MyProfile;
  onSave: (input: ProfileInput) => Promise<void>;
}

export default function ProfileForm({ profile, onSave }: ProfileFormProps) {
  const [headline, setHeadline] = useState(profile.headline);
  const [bio, setBio] = useState(profile.bio);
  const [isPublic, setIsPublic] = useState(profile.is_public);
  const [skills, setSkills] = useState(profile.skills);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setStatus("");
    setSaving(true);

    try {
      await onSave({
        headline: headline.trim(),
        bio: bio.trim(),
        is_public: isPublic,
        current_qualification: profile.current_qualification,
        institution: profile.institution,
        field_of_study: profile.field_of_study,
        graduation_year: profile.graduation_year,
        skill_ids: skills.map((s) => s.id),
      });

      setStatus("Profile saved.");
    } catch {
      setError("Could not save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate aria-label="Profile">
      {error && (
        <div className="alert" role="alert">
          {error}
        </div>
      )}

      {status && <p role="status">{status}</p>}

      <FormField
        label="Headline"
        name="headline"
        maxLength={120}
        value={headline}
        onChange={(e) => setHeadline(e.target.value)}
      />

      <div className="field">
        <label htmlFor="bio">About me</label>
        <textarea
          id="bio"
          rows={4}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
        />
      </div>

      <SkillPicker label="Skills" selected={skills} onChange={setSkills} />

      <div className="field field-inline">
        <input
          id="is_public"
          type="checkbox"
          checked={isPublic}
          onChange={(e) => setIsPublic(e.target.checked)}
        />
        <label htmlFor="is_public">
          Make my profile public so employers can see it
        </label>
      </div>

      <button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Save profile"}
      </button>
    </form>
  );
}
