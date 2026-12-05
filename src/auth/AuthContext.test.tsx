import { act, render, screen, waitFor } from "@testing-library/react";

import * as authApi from "../api/auth";
import { AuthProvider, useAuth } from "./AuthContext";

const user: authApi.User = { id: 1, email: "neha@example.com", full_name: "Neha", role: "candidate" };

function Probe() {
  const { user, loading, login, logout } = useAuth();
  return (
    <div>
      <p>{loading ? "loading" : user ? `hello ${user.full_name}` : "logged out"}</p>
      <button onClick={() => login({ access: "a1", refresh: "r1" })}>do login</button>
      <button onClick={logout}>do logout</button>
    </div>
  );
}

beforeEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("AuthProvider", () => {
  it("starts logged out when nothing is saved", () => {
    render(<AuthProvider><Probe /></AuthProvider>);
    expect(screen.getByText("logged out")).toBeInTheDocument();
  });

  it("loads the user from a saved token", async () => {
    localStorage.setItem("access", "saved");
    const spy = vi.spyOn(authApi, "getCurrentUser").mockResolvedValue(user);
    render(<AuthProvider><Probe /></AuthProvider>);
    expect(await screen.findByText("hello Neha")).toBeInTheDocument();
    expect(spy).toHaveBeenCalledWith("saved");
  });

  it("logs out when the saved token is rejected", async () => {
    localStorage.setItem("access", "expired");
    vi.spyOn(authApi, "getCurrentUser").mockRejectedValue(new Error("401"));
    render(<AuthProvider><Probe /></AuthProvider>);
    expect(await screen.findByText("logged out")).toBeInTheDocument();
    expect(localStorage.getItem("access")).toBeNull();
  });

  it("login saves tokens and loads the user, logout clears them", async () => {
    vi.spyOn(authApi, "getCurrentUser").mockResolvedValue(user);
    render(<AuthProvider><Probe /></AuthProvider>);
    await act(async () => screen.getByText("do login").click());
    await waitFor(() => expect(screen.getByText("hello Neha")).toBeInTheDocument());
    expect(localStorage.getItem("access")).toBe("a1");
    await act(async () => screen.getByText("do logout").click());
    expect(screen.getByText("logged out")).toBeInTheDocument();
    expect(localStorage.getItem("access")).toBeNull();
  });
});
