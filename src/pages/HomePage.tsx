import { Link } from "react-router-dom";

import { useAuth } from "../auth/AuthContext";

/** Landing page. Public openings will be listed here in a later sprint. */
export default function HomePage() {
  const { user } = useAuth();
  return (
    <main>
      <h1>Skill-to-Opportunities</h1>
      <p>Turn your project work into a skills portfolio and find openings that fit.</p>
      <p>
        <Link to="/openings">Browse openings</Link>
      </p>
      {user ? (
        user.role === "candidate" && (
          <p>
            <Link to="/profile">Go to my profile</Link>
          </p>
        )
      ) : (
        <p>
          <Link to="/login">Log in</Link> or <Link to="/register">create an account</Link>.
        </p>
      )}
    </main>
  );
}
