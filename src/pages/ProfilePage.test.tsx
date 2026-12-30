
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import * as profilesApi from "../api/profiles";
import ProfilePage from "./ProfilePage";

const logout = vi.fn();

vi.mock("../auth/AuthContext", () => ({
  useAuth: () => ({
    accessToken: "tok",
    logout,
    user: { full_name: "Neha Jha" },
  }),
}));

vi.mock("../api/skills", () => ({
  listSkills: vi.fn().mockResolvedValue([]),
}));

const profile: profilesApi.MyProfile = {
  id: 1,
  headline: "Dev",
  bio: "",
  is_public: false,
  current_qualification: "Bachelor's Degree",
  institution: "Example University",
  field_of_study: "Computer Science",
  graduation_year: 2026,
  profile_picture_url: null,
  cv_url: null,
  skills: [],
  projects: [
    {
      id: 7,
      title: "Library System",
      description: "CSV",
      link_type: "github",
      url: "https://github.com/neha/lib",
      skills: [{ id: 1, name: "Python" }],
    },
  ],
};

beforeEach(() => vi.restoreAllMocks());

describe("ProfilePage", () => {
  it("loads the profile and lists projects with their skills", async () => {
    vi.spyOn(profilesApi, "getMyProfile").mockResolvedValue(profile);

    render(<ProfilePage />);

    expect(
      await screen.findByRole("heading", { name: "Library System" }),
    ).toBeInTheDocument();

    expect(screen.getByText("Python")).toBeInTheDocument();
    expect(profilesApi.getMyProfile).toHaveBeenCalledWith("tok");
  });

  it("deletes a project and reloads", async () => {
    const get = vi
      .spyOn(profilesApi, "getMyProfile")
      .mockResolvedValueOnce(profile)
      .mockResolvedValueOnce({ ...profile, projects: [] });

    const del = vi
      .spyOn(profilesApi, "deleteProject")
      .mockResolvedValue(undefined);

    render(<ProfilePage />);

    await userEvent.click(
      await screen.findByRole("button", { name: "Delete project" }),
    );

    expect(del).toHaveBeenCalledWith("tok", 7);
    expect(await screen.findByText(/No projects yet/)).toBeInTheDocument();
    expect(get).toHaveBeenCalledTimes(2);
  });

  it("shows an error when the profile cannot be loaded", async () => {
    vi.spyOn(profilesApi, "getMyProfile").mockRejectedValue(new Error("x"));

    render(<ProfilePage />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not load your profile",
    );
  });
});
