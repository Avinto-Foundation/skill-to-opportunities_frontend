import { Navigate, Outlet } from "react-router-dom";

import type { Role } from "../api/auth";
import { useAuth } from "./AuthContext";

interface ProtectedRouteProps {
  /** Roles allowed to see the page. Leave empty to allow any logged-in user. */
  roles?: Role[];
}

/** Shows the child routes only to logged-in users with an allowed role. */
export default function ProtectedRoute({ roles }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  if (loading) return <p role="status">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}
