import { useCallback, useEffect, useState } from "react";
import { getMyProfile, getPrivateFile, removeCV, uploadCV, type MyProfile } from "../api/profiles";
import { useAuth } from "../auth/AuthContext";

export default function CVPage() {
  const { accessToken } = useAuth();
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    if (!accessToken) return;
    try { setProfile(await getMyProfile(accessToken)); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not load your CV details."); }
  }, [accessToken]);
  useEffect(() => { void load(); }, [load]);

  async function upload(file?: File) {
    if (!accessToken || !file) return;
    if (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please choose a PDF file."); return;
    }
    if (file.size > 10 * 1024 * 1024) { setError("Your CV must be 10 MB or smaller."); return; }
    setBusy(true); setError(""); setMessage("");
    try { setProfile(await uploadCV(accessToken, file)); setMessage("Your CV has been uploaded."); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not upload your CV."); }
    finally { setBusy(false); }
  }

  async function remove() {
    if (!accessToken) return;
    setBusy(true); setError(""); setMessage("");
    try { await removeCV(accessToken); await load(); setMessage("Your CV has been removed."); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not remove your CV."); }
    finally { setBusy(false); }
  }

  async function preview() {
    if (!accessToken || !profile?.cv_url) return;
    setBusy(true);
    try {
      const blob = await getPrivateFile(profile.cv_url, accessToken);
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener,noreferrer");
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not open your CV."); }
    finally { setBusy(false); }
  }

  if (!profile) return <main className="wide"><p role="status">Loading your CV...</p>{error && <p role="alert">{error}</p>}</main>;
  return (
    <main className="wide cv-page">
      <header className="page-heading"><p className="eyebrow">Your professional document</p><h1>My CV / Resume</h1><p className="hint">Keep your CV up to date so verified employers can learn more about your experience and qualifications.</p></header>
      {error && <div className="alert" role="alert">{error}</div>}
      {message && <p className="success-message" role="status">{message}</p>}
      <section className="card cv-upload-card">
        <div className="cv-document-icon" aria-hidden="true">PDF</div>
        <div className="cv-copy"><h2>{profile.cv_url ? "Your CV is uploaded" : "Add your CV"}</h2><p className="hint">{profile.cv_url ? "Your current CV is available to every verified employer on Skill-to-Opportunities." : "Upload a PDF version of your resume. Only you and verified employers can access it."}</p>
          <div className="cv-actions">
            <label className="button upload-control">{busy ? "Please wait..." : profile.cv_url ? "Replace CV" : "Upload CV"}<input type="file" accept=".pdf,application/pdf" disabled={busy} onChange={(e) => { void upload(e.target.files?.[0]); e.currentTarget.value = ""; }} /></label>
            {profile.cv_url && <button type="button" className="button-outline" disabled={busy} onClick={() => void preview()}>Preview CV</button>}
            {profile.cv_url && <button type="button" className="button-quiet" disabled={busy} onClick={() => void remove()}>Remove CV</button>}
          </div>
          <p className="muted">PDF only · Maximum file size 10 MB</p>
        </div>
      </section>
      <section className="card privacy-note"><h3>Who can see your CV?</h3><p>Your CV is private. It can be accessed by you and every verified employer on the platform. Other candidates, unverified employers, and public visitors cannot view or download it.</p></section>
    </main>
  );
}
