
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import type { User } from "../api/auth";
import * as applicationsApi from "../api/applications";
import * as openingsApi from "../api/openings";
import * as profilesApi from "../api/profiles";
import OpeningDetailPage from "./OpeningDetailPage";

let auth: { user: User | null; accessToken: string | null };

vi.mock("../auth/AuthContext", () => ({ useAuth: () => auth }));

const future = new Date(Date.now() + 3 * 24 * 3_600_000 + 3_600_000).toISOString();

const opening: openingsApi.Opening = {
  id: 7,
  company_name: "Sample Tech",
  title: "Junior React Developer",
  description: "Build user interfaces",
  opening_type: "internship",
  deadline: future,
  is_open: true,
  required_skills: [{ id: 1, name: "React" }],
  preferred_skills: [{ id: 4, name: "Testing" }],
};

const match: openingsApi.Match = {
  opening_id: 7,
  score: 70,
  label: "Strong match",
  required: [{ id: 1, name: "React", status: "proven", points: 1 }],
  preferred: [{ id: 4, name: "Testing", status: "missing", points: 0 }],
  proven: ["React"],
  listed_only: [],
  missing: ["Testing"],
  explanation: [],
};

const profile: profilesApi.MyProfile = {
  id: 1,
  headline: "Junior Developer",
  bio: "Learning web development",
  is_public: true,
  current_qualification: "Bachelor's Degree",
  institution: "Example University",
  field_of_study: "Computer Science",
  graduation_year: 2026,
  profile_picture_url: "https://example.com/profile.png",
  cv_url: "https://example.com/cv.pdf",
  skills: [],
  projects: [
    {
      id: 12,
      title: "Portfolio Website",
      description: "My portfolio",
      link_type: "github",
      url: "https://github.com/example/portfolio",
      skills: [],
    },
  ],
};

function setup() {
  render(
    <MemoryRouter initialEntries={["/openings/7"]}>
      <Routes>
        <Route path="/openings/:id" element={<OpeningDetailPage />} />
      </Routes>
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
    expect(screen.getByRole("link", { name: "Log in" })).toBeInTheDocument();
    expect(matchSpy).not.toHaveBeenCalled();
  });

  it("shows the match panel to a logged-in candidate", async () => {
    auth = { user: { id: 1, email: "c@example.com", full_name: "C", role: "candidate" }, accessToken: "tok" };
    vi.spyOn(openingsApi, "getOpening").mockResolvedValue(opening);
    vi.spyOn(profilesApi, "getMyProfile").mockResolvedValue(profile);
    const matchSpy = vi.spyOn(openingsApi, "getMatch").mockResolvedValue(match);

    setup();

    expect(await screen.findByRole("heading", { name: /Your match: 70%/ })).toBeInTheDocument();
    expect(matchSpy).toHaveBeenCalledWith("tok", 7);
    expect(await screen.findByLabelText("Portfolio Website")).toBeInTheDocument();
  });

  it("submits an application with the selected project", async () => {
    auth = { user: { id: 1, email: "c@example.com", full_name: "C", role: "candidate" }, accessToken: "tok" };
    vi.spyOn(openingsApi, "getOpening").mockResolvedValue(opening);
    vi.spyOn(openingsApi, "getMatch").mockResolvedValue(match);
    vi.spyOn(profilesApi, "getMyProfile").mockResolvedValue(profile);
    const applySpy = vi.spyOn(applicationsApi, "applyToOpening").mockResolvedValue({} as applicationsApi.ApplicationDetail);

    setup();

    const projectCheckbox = await screen.findByLabelText("Portfolio Website");
    fireEvent.click(projectCheckbox);
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    await waitFor(() => {
      expect(applySpy).toHaveBeenCalledWith("tok", {
        opening: 7,
        project_ids: [12],
      });
    });

    expect(await screen.findByText(/application was submitted successfully/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View my applications" })).toBeInTheDocument();
  });

  it("does not ask employers for a score or show the application form", async () => {
    auth = { user: { id: 2, email: "hr@example.com", full_name: "HR", role: "employer" }, accessToken: "tok" };
    vi.spyOn(openingsApi, "getOpening").mockResolvedValue(opening);
    const matchSpy = vi.spyOn(openingsApi, "getMatch");

    setup();

    await screen.findByRole("heading", { name: "Junior React Developer" });
    expect(matchSpy).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Apply" })).not.toBeInTheDocument();
  });

  it("tells the user when the opening is closed", async () => {
    auth = { user: null, accessToken: null };
    vi.spyOn(openingsApi, "getOpening").mockResolvedValue({
      ...opening,
      is_open: false,
      deadline: new Date(Date.now() - 3_600_000).toISOString(),
    });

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
