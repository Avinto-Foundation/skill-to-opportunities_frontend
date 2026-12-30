
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import type { MyProfile } from "../api/profiles";
import ProfileForm from "./ProfileForm";

vi.mock("../api/skills", () => ({
  listSkills: vi.fn().mockResolvedValue([]),
}));

const profile: MyProfile = {
  id: 1,
  headline: "Backend student",
  bio: "I like APIs",
  is_public: false,
  current_qualification: "Bachelor's Degree",
  institution: "Example University",
  field_of_study: "Computer Science",
  graduation_year: 2026,
  profile_picture_url: null,
  cv_url: null,
  skills: [{ id: 5, name: "Django" }],
  projects: [],
};

describe("ProfileForm", () => {
  it("shows the saved values", () => {
    render(<ProfileForm profile={profile} onSave={vi.fn()} />);

    expect(screen.getByLabelText("Headline")).toHaveValue("Backend student");
    expect(screen.getByLabelText("About me")).toHaveValue("I like APIs");
    expect(screen.getByLabelText(/Make my profile public/)).not.toBeChecked();
    expect(
      screen.getByRole("button", { name: "Remove Django" }),
    ).toBeInTheDocument();
  });

  it("saves edited values with skill ids", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);

    render(<ProfileForm profile={profile} onSave={onSave} />);

    await userEvent.clear(screen.getByLabelText("Headline"));
    await userEvent.type(
      screen.getByLabelText("Headline"),
      "Full-stack student",
    );
    await userEvent.click(screen.getByLabelText(/Make my profile public/));
    await userEvent.click(screen.getByRole("button", { name: "Save profile" }));

    expect(onSave).toHaveBeenCalledWith({
  headline: "Full-stack student",
  bio: "I like APIs",
  is_public: true,
  current_qualification: "Bachelor's Degree",
  institution: "Example University",
  field_of_study: "Computer Science",
  graduation_year: 2026,
  skill_ids: [5],
});

    expect(await screen.findByText("Profile saved.")).toBeInTheDocument();
  });

  it("shows an error when saving fails", async () => {
    render(
      <ProfileForm
        profile={profile}
        onSave={vi.fn().mockRejectedValue(new Error("x"))}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Save profile" }));

    expect(
      await screen.findByText(
        "Could not save your profile. Please try again.",
      ),
    ).toBeInTheDocument();
  });
});
