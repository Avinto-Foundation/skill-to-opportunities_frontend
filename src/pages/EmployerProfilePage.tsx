import { useCallback, useEffect, useState, type FormEvent } from "react";
import { getMyEmployerProfile, updateMyEmployerProfile, type EmployerProfile, type EmployerProfileInput } from "../api/employers";
import { useAuth } from "../auth/AuthContext";

export default function EmployerProfilePage() {
  const { accessToken } = useAuth();
  const [profile, setProfile] = useState<EmployerProfile | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const load = useCallback(async () => {
    if (!accessToken) return;
    try { setProfile(await getMyEmployerProfile(accessToken)); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not load your company profile."); }
  }, [accessToken]);
  useEffect(() => { void load(); }, [load]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!accessToken) return;
    const data = new FormData(event.currentTarget);
    const input: EmployerProfileInput = {
      company_name: String(data.get("company_name") || "").trim(),
      website: String(data.get("website") || "").trim(),
      description: String(data.get("description") || "").trim(),
      contact_phone: String(data.get("contact_phone") || "").trim(),
      hiring_contact_name: String(data.get("hiring_contact_name") || "").trim(),
      hiring_contact_title: String(data.get("hiring_contact_title") || "").trim(),
      hiring_contact_description: String(data.get("hiring_contact_description") || "").trim(),
      hiring_contact_email: String(data.get("hiring_contact_email") || "").trim(),
    };
    setSaving(true); setError(""); setMessage("");
    try { setProfile(await updateMyEmployerProfile(accessToken, input)); setMessage("Company profile saved."); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not save your company profile."); }
    finally { setSaving(false); }
  }

  if (!profile) return <main className="wide"><p role="status">Loading company profile...</p>{error && <p role="alert">{error}</p>}</main>;
  return (
    <main className="wide employer-profile-page">
      <header className="page-heading"><p className="eyebrow">Your organization</p><h1>Employer profile</h1><p className="hint">Introduce your company and the person responsible for hiring.</p></header>
      <div className={`verification-banner ${profile.is_verified ? "is-verified" : "is-pending"}`}>
        <strong>{profile.is_verified ? "Employer verified" : profile.status === "rejected" ? "Verification needs attention" : "Verification pending"}</strong>
        <span>{profile.is_verified ? "Verified employers can browse candidate profiles and CVs." : profile.status === "rejected" ? profile.rejection_reason || "Please review your company details." : "An administrator must verify your employer account before you can browse candidate profiles or publish openings."}</span>
      </div>
      {error && <div className="alert" role="alert">{error}</div>}
      {message && <p className="success-message" role="status">{message}</p>}
      <form className="card employer-profile-form" onSubmit={save}>
        <h2>Company information</h2>
        <div className="field"><label htmlFor="company_name">Company name</label><input id="company_name" name="company_name" required maxLength={150} defaultValue={profile.company_name} /></div>
        <div className="profile-form-grid">
          <div className="field"><label htmlFor="website">Company website</label><input id="website" name="website" type="url" placeholder="https://example.com" defaultValue={profile.website} /></div>
          <div className="field"><label htmlFor="contact_phone">Company contact number</label><input id="contact_phone" name="contact_phone" type="tel" defaultValue={profile.contact_phone} /></div>
        </div>
        <div className="field"><label htmlFor="description">About the company</label><textarea id="description" name="description" rows={4} defaultValue={profile.description} placeholder="What does your organization do?" /></div>
        <hr />
        <h2>Hiring contact</h2>
        <p className="hint">Add the HR manager, hiring manager, or another person candidates can identify as the hiring contact.</p>
        <div className="profile-form-grid">
          <div className="field"><label htmlFor="hiring_contact_name">Contact person's name</label><input id="hiring_contact_name" name="hiring_contact_name" defaultValue={profile.hiring_contact_name} /></div>
          <div className="field"><label htmlFor="hiring_contact_title">Job title / position</label><input id="hiring_contact_title" name="hiring_contact_title" placeholder="HR Manager" defaultValue={profile.hiring_contact_title} /></div>
          <div className="field"><label htmlFor="hiring_contact_email">Work email</label><input id="hiring_contact_email" name="hiring_contact_email" type="email" defaultValue={profile.hiring_contact_email} /></div>
        </div>
        <div className="field"><label htmlFor="hiring_contact_description">What they do in the organization</label><textarea id="hiring_contact_description" name="hiring_contact_description" rows={3} defaultValue={profile.hiring_contact_description} placeholder="Briefly describe their responsibilities in the hiring process." /></div>
        <button type="submit" disabled={saving}>{saving ? "Saving..." : "Save employer profile"}</button>
      </form>
    </main>
  );
}
