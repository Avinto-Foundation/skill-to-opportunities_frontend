import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import type { User } from "../api/auth";
import * as openingsApi from "../api/openings";
import OpeningDetailPage from "./OpeningDetailPage";

let auth: { user: User | null; accessToken: string | null };
vi.mock("../auth/AuthContext", () => ({ useAuth: () => auth }));

const future = new Date(Date.now() + 3 * 24 * 3_600_000 + 3_600_000).toISOString();
const opening: openingsApi.Opening = {
  id: 7, company_name: "Sample Tech", title: "Junior React Developer", description: "Build user interfaces", opening_type: "internship",
  deadline: future, is_open: true, required_skills: [{ id: 1, name: "React" }], preferred_skills: [{ id: 4, name: "Testing" }],
};
const match: openingsApi.Match = {
  opening_id: 7, score: 70, label: "Strong match", required: [{ id: 1, name: "React", status: "proven", points: 1 }],
  preferred: [{ id: 4, name: "Testing", status: "missing", points: 0 }], proven: ["React"], listed_only: [], missing: ["Testing"], explanation: [],
};

function setup() {
  render(
    <MemoryRouter initialEntries={["/openings/7"]}>
      <Routes><Route path="/openings/:id" element={<OpeningDetailPage />} /></Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => vi.restoreAllMocks());

describe("OpeningDetailPage", () => {
  it("shows the opening and invites visitors to log in, without asking for a score", async () => {
    auth = { user: null, accessToken: null };
    vi.spyOn(openingsApi, "getOpening").mockResolvedValue(opening);
    const matchSpy = vi.spyOn(openingsApi, "getMatch");
    setup();
    expect(await screen.findByRole("heading", { name: "Junior React Developer" })).toBeInTheDocument();
    expect(screen.getByText("Build user interfaces")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Log in" })).toBeInTheDocument();
    expect(matchSpy).not.toHaveBeenCalled();
  });

  it("shows the match panel to a logged-in candidate", async () => {
    auth = { user: { id: 1, email: "c@example.com", full_name: "C", role: "candidate" }, accessToken: "tok" };
    vi.spyOn(openingsApi, "getOpening").mockResolvedValue(opening);
    const matchSpy = vi.spyOn(openingsApi, "getMatch").mockResolvedValue(match);
    setup();
    expect(await screen.findByRole("heading", { name: /Your match: 70%/ })).toBeInTheDocument();
    expect(matchSpy).toHaveBeenCalledWith("tok", 7);
  });

  it("does not ask employers for a score", async () => {
    auth = { user: { id: 2, email: "hr@example.com", full_name: "HR", role: "employer" }, accessToken: "tok" };
    vi.spyOn(openingsApi, "getOpening").mockResolvedValue(opening);
    const matchSpy = vi.spyOn(openingsApi, "getMatch");
    setup();
    await screen.findByRole("heading", { name: "Junior React Developer" });
    expect(matchSpy).not.toHaveBeenCalled();
  });

  it("tells the user when the opening is closed", async () => {
    auth = { user: null, accessToken: null };
    vi.spyOn(openingsApi, "getOpening").mockResolvedValue({ ...opening, is_open: false, deadline: new Date(Date.now() - 3_600_000).toISOString() });
    setup();
    expect(await screen.findByText("This opening is closed.")).toBeInTheDocument();
  });

  it("shows a message when the opening does not exist", async () => {
    auth = { user: null, accessToken: null };
    vi.spyOn(openingsApi, "getOpening").mockRejectedValue(new Error("404"));
    setup();
    expect(await screen.findByRole("alert")).toHaveTextContent("could not be found");
  });
});
