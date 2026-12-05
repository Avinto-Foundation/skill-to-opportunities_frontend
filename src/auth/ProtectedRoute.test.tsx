import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import type { User } from "../api/auth";
import ProtectedRoute from "./ProtectedRoute";

let state: { user: User | null; loading: boolean };
vi.mock("./AuthContext", () => ({ useAuth: () => state }));

const candidate: User = { id: 1, email: "c@example.com", full_name: "C", role: "candidate" };

function setup(roles?: ("candidate" | "employer" | "admin")[]) {
  render(
    <MemoryRouter initialEntries={["/secret"]}>
      <Routes>
        <Route path="/" element={<p>Home page</p>} />
        <Route path="/login" element={<p>Login page</p>} />
        <Route element={<ProtectedRoute roles={roles} />}>
          <Route path="/secret" element={<p>Secret page</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("ProtectedRoute", () => {
  it("shows a loading message while the login is checked", () => {
    state = { user: null, loading: true };
    setup();
    expect(screen.getByRole("status")).toHaveTextContent("Loading");
  });

  it("sends visitors to the login page", () => {
    state = { user: null, loading: false };
    setup();
    expect(screen.getByText("Login page")).toBeInTheDocument();
  });

  it("shows the page to a logged-in user", () => {
    state = { user: candidate, loading: false };
    setup();
    expect(screen.getByText("Secret page")).toBeInTheDocument();
  });

  it("sends users with the wrong role home", () => {
    state = { user: { ...candidate, role: "employer" }, loading: false };
    setup(["candidate"]);
    expect(screen.getByText("Home page")).toBeInTheDocument();
  });

  it("allows users with a matching role", () => {
    state = { user: candidate, loading: false };
    setup(["candidate"]);
    expect(screen.getByText("Secret page")).toBeInTheDocument();
  });
});
