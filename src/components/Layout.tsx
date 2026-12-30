
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";

import { useAuth } from "../auth/AuthContext";
import { getMyProfile } from "../api/profiles";
import PrivateAvatar from "./PrivateAvatar";

type ThemePreference = "light" | "dark" | "system";

function applyTheme(theme: ThemePreference) {
  const prefersDark =
    window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;

  document.documentElement.dataset.theme =
    theme === "system" ? (prefersDark ? "dark" : "light") : theme;
}

export default function Layout() {
  const { user, accessToken, logout } = useAuth();
  const navigate = useNavigate();

  const [theme, setTheme] = useState<ThemePreference>(() => {
    const saved = localStorage.getItem("sto-theme");

    return saved === "light" || saved === "dark" || saved === "system"
      ? saved
      : "system";
  });

  const [menuOpen, setMenuOpen] = useState(false);
  const [profilePictureUrl, setProfilePictureUrl] = useState<string | null>(
    null,
  );

  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem("sto-theme", theme);

    if (theme !== "system") return;

    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!media) return;

    const update = () => applyTheme("system");

    media.addEventListener?.("change", update);

    return () => media.removeEventListener?.("change", update);
  }, [theme]);

  useEffect(() => {
    let active = true;

    async function loadProfilePicture() {
      if (!accessToken || user?.role !== "candidate") {
        setProfilePictureUrl(null);
        return;
      }

      try {
        const profile = await getMyProfile(accessToken);

        if (active) {
          setProfilePictureUrl(profile.profile_picture_url);
        }
      } catch {
        if (active) {
          setProfilePictureUrl(null);
        }
      }
    }

    void loadProfilePicture();

    return () => {
      active = false;
    };
  }, [accessToken, user?.role]);

  function handleLogout() {
    logout();
    navigate("/");
    setMenuOpen(false);
  }

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link${isActive ? " active" : ""}`;

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <header className="site-header">
        <div className="navbar">
          <Link
            to="/"
            className="brand"
            aria-label="Skill-to-Opportunities home"
          >
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 42 42" role="presentation">
                <path
                  className="road-edge"
                  d="M6 36 C14 30 10 22 17 17 C23 12 29 15 36 5"
                />
                <path
                  className="road-centre"
                  d="M6 36 C14 30 10 22 17 17 C23 12 29 15 36 5"
                />
                <circle
                  cx="7"
                  cy="35"
                  r="3.5"
                  className="road-stop road-stop-start"
                />
                <circle
                  cx="18"
                  cy="17"
                  r="3.5"
                  className="road-stop road-stop-middle"
                />
                <circle
                  cx="35"
                  cy="6"
                  r="3.5"
                  className="road-stop road-stop-end"
                />
              </svg>
            </span>

            <span className="brand-copy">
              <strong>Skill-to-Opportunities</strong>
              <small>Where Skills Become Opportunities</small>
            </span>
          </Link>

          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
            <span className="sr-only">
              {menuOpen ? "Close menu" : "Open menu"}
            </span>
          </button>

          <div
            className={`nav-content${menuOpen ? " is-open" : ""}`}
            id="primary-navigation"
          >
            <nav aria-label="Main navigation" className="primary-nav">
              <NavLink
                to="/openings"
                className={navClass}
                onClick={() => setMenuOpen(false)}
              >
                Explore openings
              </NavLink>

              {user?.role === "candidate" && (
                <>
                  <NavLink
                    to="/applications"
                    className={navClass}
                    onClick={() => setMenuOpen(false)}
                  >
                    My applications
                  </NavLink>

                  <NavLink
                    to="/cv"
                    className={navClass}
                    onClick={() => setMenuOpen(false)}
                  >
                    My CV
                  </NavLink>
                </>
              )}

              {user?.role === "employer" && (
                <>
                  <NavLink
                    to="/employer/openings"
                    className={navClass}
                    onClick={() => setMenuOpen(false)}
                  >
                    My openings
                  </NavLink>

                  <NavLink
                    to="/employer/applications"
                    className={navClass}
                    onClick={() => setMenuOpen(false)}
                  >
                    Received applications
                  </NavLink>

                  <NavLink
                    to="/employer/candidates"
                    className={navClass}
                    onClick={() => setMenuOpen(false)}
                  >
                    Browse candidates
                  </NavLink>
                </>
              )}
            </nav>

            <div className="header-actions">
              <label className="theme-control">
                <span className="theme-icon" aria-hidden="true">
                  {theme === "dark" ? "☾" : theme === "light" ? "☀" : "◐"}
                </span>

                <span className="sr-only">Color theme</span>

                <select
                  aria-label="Color theme"
                  value={theme}
                  onChange={(event) =>
                    setTheme(event.target.value as ThemePreference)
                  }
                >
                  <option value="system">System</option>
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </label>

              {user ? (
                <>
                  <NavLink
                    to={
                      user.role === "candidate"
                        ? "/profile"
                        : user.role === "employer"
                          ? "/employer/profile"
                          : "/"
                    }
                    className={({ isActive }) =>
                      `profile-nav-link${isActive ? " active" : ""}`
                    }
                    onClick={() => setMenuOpen(false)}
                    title="Open my profile"
                  >
                    <span className="profile-nav-avatar">
                      {user.role === "candidate" && accessToken ? (
                        <PrivateAvatar
                          url={profilePictureUrl}
                          token={accessToken}
                          name={user.full_name || "Candidate"}
                        />
                      ) : (
                        <span className="profile-initial" aria-hidden="true">
                          {(user.full_name || user.email)
                            .charAt(0)
                            .toUpperCase()}
                        </span>
                      )}
                    </span>

                    <span className="profile-nav-copy">
                      <strong>My Profile</strong>
                      <small>{user.full_name || user.email}</small>
                    </span>
                  </NavLink>

                  <button
                    type="button"
                    className="button button-quiet logout-button"
                    onClick={handleLogout}
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <NavLink
                    to="/login"
                    className="nav-link login-link"
                    onClick={() => setMenuOpen(false)}
                  >
                    Log in
                  </NavLink>

                  <Link
                    to="/register"
                    className="button button-small"
                    onClick={() => setMenuOpen(false)}
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <div id="main-content" tabIndex={-1}>
        <Outlet />
      </div>

      <footer className="site-footer">
        <div className="footer-inner">
          <span className="footer-brand">Skill-to-Opportunities</span>
          <span>
            Build your skills. Show your work. Find your next opportunity.
          </span>
        </div>
      </footer>
    </>
  );
}
