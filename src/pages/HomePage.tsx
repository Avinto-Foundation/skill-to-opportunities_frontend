import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function HomePage() {
  const { user } = useAuth();

  return (
    <main className="home-page">
      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> A skills-first opportunity platform</span>
          <h1>Make your skills <span>count.</span></h1>
          <p className="hero-description">
            Your projects tell a story about what you can do. Bring your skills and work together, then discover opportunities where they matter.
          </p>
          <div className="hero-actions">
            <Link className="button" to="/openings">Explore opportunities <span aria-hidden="true">→</span></Link>
            {!user && <Link className="button button-outline" to="/register">Create a profile</Link>}
            {user?.role === "candidate" && <Link className="button button-outline" to="/profile">View my profile</Link>}
            {user?.role === "employer" && <Link className="button button-outline" to="/employer/openings">Manage openings</Link>}
          </div>
          <div className="hero-note"><span className="hero-note-icon">✓</span> Skills are supported by projects and practical evidence.</div>
        </div>

        <div className="journey-panel" aria-label="A route connecting skills, project evidence and opportunities">
          <div className="journey-panel-heading">
            <span>YOUR JOURNEY</span>
            <span className="journey-caption">From experience to opportunity</span>
          </div>
          <svg className="journey-road" viewBox="0 0 520 330" role="img" aria-labelledby="journey-title journey-desc">
            <title id="journey-title">A path from skills to opportunity</title>
            <desc id="journey-desc">A curved road connects three milestones: skills, project evidence and opportunity.</desc>
            <path className="journey-road-shadow" d="M68 275 C145 250 104 180 205 169 S310 205 342 126 S408 73 458 45" />
            <path className="journey-road-line" d="M68 275 C145 250 104 180 205 169 S310 205 342 126 S408 73 458 45" />
            <path className="journey-road-dash" d="M68 275 C145 250 104 180 205 169 S310 205 342 126 S408 73 458 45" />
            <circle className="journey-node node-one" cx="68" cy="275" r="13" />
            <circle className="journey-node node-two" cx="205" cy="169" r="13" />
            <circle className="journey-node node-three" cx="458" cy="45" r="13" />
          </svg>
          <div className="journey-label label-one"><span>01</span><strong>Your skills</strong><small>What you know</small></div>
          <div className="journey-label label-two"><span>02</span><strong>Your projects</strong><small>What you can show</small></div>
          <div className="journey-label label-three"><span>03</span><strong>Opportunities</strong><small>Where you can grow</small></div>
          <div className="journey-footnote"><span className="journey-footnote-dot" /> Evidence-led matching</div>
        </div>
      </section>

      <section className="intro-section">
        <div className="section-heading">
          <span className="eyebrow">A clearer way forward</span>
          <h2>Show what you can do.</h2>
          <p>Build a profile around demonstrated skills, not just a list of keywords.</p>
        </div>
        <div className="steps-grid">
          <article className="step-card"><span className="step-number">01</span><span className="step-icon">01</span><h3>Build your profile</h3><p>Add the skills you have developed and the projects that helped you develop them.</p></article>
          <article className="step-card"><span className="step-number">02</span><span className="step-icon">02</span><h3>Connect your evidence</h3><p>Link repositories, designs and live work to the skills they demonstrate.</p></article>
          <article className="step-card"><span className="step-number">03</span><span className="step-icon">03</span><h3>Explore relevant roles</h3><p>Compare your skills with opening requirements and apply with context.</p></article>
        </div>
      </section>

      <section className="closing-banner">
        <div><span className="eyebrow">Take the next step</span><h2>Let your work open the next door.</h2><p>Explore opportunities that connect with the skills you have demonstrated.</p></div>
        <Link className="button button-light" to="/openings">Browse openings <span aria-hidden="true">→</span></Link>
      </section>
    </main>
  );
}
