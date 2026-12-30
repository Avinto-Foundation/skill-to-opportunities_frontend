
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import type { User } from "../api/auth";
import Layout from "./Layout";

let user: User | null = null;
const logout = vi.fn();

vi.mock("../auth/AuthContext", () => ({
  useAuth: () => ({ user, logout }),
}));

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

beforeEach(() => {
  logout.mockClear();
});

describe("Layout", () => {
  it("offers log in and register to visitors, plus a skip link", () => {
    user = null;
    setup();

    expect(screen.getByRole("link", { name: "Skip to main content" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Log in" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Register" })).toBeInTheDocument();
    expect(screen.getByText("Page content")).toBeInTheDocument();
  });

  it("shows profile and applications links to candidates", async () => {
    user = {
      id: 1,
      email: "candidate@example.com",
      full_name: "Candidate",
      role: "candidate",
    };

    setup();

    expect(
      screen.getByRole("link", { name: /My Profile Candidate/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "My applications" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Received applications" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Log out" }));
    expect(logout).toHaveBeenCalled();
  });

  it("shows received applications link to employers", () => {
    user = {
      id: 2,
      email: "employer@example.com",
      full_name: "Employer",
      role: "employer",
    };

    setup();

    expect(
      screen.getByRole("link", { name: "Received applications" }),
    ).toHaveAttribute("href", "/employer/applications");

    expect(screen.queryByRole("link", { name: "My profile" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "My applications" })).not.toBeInTheDocument();
  });
});
