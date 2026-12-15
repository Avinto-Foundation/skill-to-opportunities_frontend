import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import type { User } from "../api/auth";
import Layout from "./Layout";

let user: User | null;
const logout = vi.fn();
vi.mock("../auth/AuthContext", () => ({ useAuth: () => ({ user, logout }) }));

function setup() {
  render(
    <MemoryRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<p>Page content</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => logout.mockClear());

describe("Layout", () => {
  it("offers log in and register to visitors, plus a skip link", () => {
    user = null;
    setup();
    expect(screen.getByRole("link", { name: "Skip to main content" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Log in" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Register" })).toBeInTheDocument();
    expect(screen.getByText("Page content")).toBeInTheDocument();
  });

  it("shows the profile link and log out for a candidate", async () => {
    user = { id: 1, email: "c@example.com", full_name: "Neha", role: "candidate" };
    setup();
    expect(screen.queryByRole("link", { name: "My profile" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "My applications" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Log out" }));
    expect(logout).toHaveBeenCalled();
  });

  it("hides the profile link from employers", () => {
    user = { id: 2, email: "hr@example.com", full_name: "HR", role: "employer" };
    setup();
    expect(screen.queryByRole("link", { name: "My profile" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "My applications" })).not.toBeInTheDocument();
  });
});
