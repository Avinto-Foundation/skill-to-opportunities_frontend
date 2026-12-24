
import { Link, Outlet, useNavigate } from "react-router-dom";

import { useAuth } from "../auth/AuthContext";

/** Page frame: skip link, navigation bar and the page content. */
export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <header className="navbar">
        <Link to="/" className="brand">
          Skill-to-Opportunities
        </Link>

        <nav aria-label="Main">
          <Link to="/openings">Openings</Link>

          {user ? (
            <>
              {user.role === "candidate" && (
                <>
                  <Link to="/profile">My profile</Link>
                  <Link to="/applications">My applications</Link>
                </>
              )}

              {user.role === "employer" && (
                <>
                  <Link to="/employer/openings">My openings</Link>
                  <Link to="/employer/applications">
                    Received applications
                  </Link>
                </>
              )}

              <span className="nav-user">
                {user.full_name || user.email}
              </span>

              <button
                type="button"
                className="link-button"
                onClick={handleLogout}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </header>

      <div id="main-content" tabIndex={-1}>
        <Outlet />
      </div>
    </>
  );
}
