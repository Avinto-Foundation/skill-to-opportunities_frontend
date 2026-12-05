import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { getCurrentUser, type Tokens, type User } from "../api/auth";

interface AuthState {
  /** The logged-in user, or null when logged out. */
  user: User | null;
  /** Access token to send with API calls. */
  accessToken: string | null;
  /** True while the saved login is being checked on page load. */
  loading: boolean;
  /** Saves the tokens and loads the user. */
  login: (tokens: Tokens) => Promise<void>;
  /** Forgets the tokens and the user. */
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

/** Keeps the logged-in user for the whole app. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(() => localStorage.getItem("access"));
  const [loading, setLoading] = useState<boolean>(() => localStorage.getItem("access") !== null);

  const logout = useCallback(() => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    setAccessToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("access");
    if (!saved) return;
    getCurrentUser(saved)
      .then(setUser)
      .catch(logout)
      .finally(() => setLoading(false));
  }, [logout]);

  const login = useCallback(async (tokens: Tokens) => {
    localStorage.setItem("access", tokens.access);
    localStorage.setItem("refresh", tokens.refresh);
    setAccessToken(tokens.access);
    setUser(await getCurrentUser(tokens.access));
  }, []);

  const value = useMemo(() => ({ user, accessToken, loading, login, logout }), [user, accessToken, loading, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Reads the auth state. Must be used inside AuthProvider. */
export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
