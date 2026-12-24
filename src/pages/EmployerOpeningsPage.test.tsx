
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import EmployerOpeningsPage from "./EmployerOpeningsPage";

const mocks = vi.hoisted(() => ({
  getMyOpenings: vi.fn(),
  createOpening: vi.fn(),
  updateOpening: vi.fn(),
  deleteOpening: vi.fn(),
}));

vi.mock("../auth/AuthContext", () => ({
  useAuth: () => ({ accessToken: "test-token" }),
}));

vi.mock("../api/openings", () => ({
  getMyOpenings: mocks.getMyOpenings,
  createOpening: mocks.createOpening,
  updateOpening: mocks.updateOpening,
  deleteOpening: mocks.deleteOpening,
}));

vi.mock("../components/SkillPicker", () => ({
  default: ({
    label,
    selected,
    onChange,
  }: {
    label: string;
    selected: { id: number; name: string }[];
    onChange: (skills: { id: number; name: string }[]) => void;
  }) => (
    <div>
      <p>{label}</p>
      {selected.map((skill) => (
        <span key={skill.id}>{skill.name}</span>
      ))}
      <button
        type="button"
        onClick={() =>
          onChange([...selected, { id: 1, name: "React" }])
        }
      >
        Add React to {label}
      </button>
    </div>
  ),
}));

const skill = {
  id: 1,
  name: "React",
  aliases: [],
};

const opening = {
  id: 10,
  company_name: "ABC Company",
  title: "Frontend Developer Intern",
  description: "Build web applications using React.",
  opening_type: "internship" as const,
  deadline: "2027-01-30T12:00:00Z",
  is_open: true,
  is_published: false,
  required_skills: [skill],
  preferred_skills: [],
  created_at: "2026-12-20T10:00:00Z",
};

function setup() {
  return render(<EmployerOpeningsPage />);
}

describe("EmployerOpeningsPage", () => {
  beforeEach(() => {
  vi.clearAllMocks();

  vi.spyOn(window, "scrollTo").mockImplementation(() => {});

  mocks.getMyOpenings.mockResolvedValue([]);
  mocks.createOpening.mockResolvedValue(opening);
  mocks.updateOpening.mockResolvedValue(opening);
  mocks.deleteOpening.mockResolvedValue(undefined);
});

  it("loads and displays employer openings", async () => {
    mocks.getMyOpenings.mockResolvedValue([opening]);

    setup();

    expect(
      await screen.findByRole("heading", {
        name: "Frontend Developer Intern",
      }),
    ).toBeInTheDocument();

    expect(screen.getByText("Draft")).toBeInTheDocument();
    expect(screen.getByText("React")).toBeInTheDocument();

    expect(mocks.getMyOpenings).toHaveBeenCalledWith("test-token");
  });

  it("displays an empty state when no openings exist", async () => {
    setup();

    expect(
      await screen.findByText(
        "You haven't created any openings yet.",
      ),
    ).toBeInTheDocument();
  });

  it("creates a new opening as a draft", async () => {
    const user = userEvent.setup();

    setup();

    await screen.findByText(
      "You haven't created any openings yet.",
    );

    await user.type(
      screen.getByLabelText("Opening title"),
      "Frontend Developer Intern",
    );

    await user.selectOptions(
      screen.getByLabelText("Opening type"),
      "internship",
    );

    await user.type(
      screen.getByLabelText("Description"),
      "Build web applications using React.",
    );

    const futureDeadline = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000,
    )
      .toISOString()
      .slice(0, 16);

    await user.type(
      screen.getByLabelText("Application deadline"),
      futureDeadline,
    );

    await user.click(
      screen.getByRole("button", {
        name: "Add React to Required skills",
      }),
    );

    await user.click(
      screen.getByRole("button", { name: "Save as draft" }),
    );

    await waitFor(() => {
      expect(mocks.createOpening).toHaveBeenCalledWith(
        "test-token",
        expect.objectContaining({
          title: "Frontend Developer Intern",
          description: "Build web applications using React.",
          opening_type: "internship",
          required_skill_ids: [1],
          preferred_skill_ids: [],
        }),
      );
    });

    expect(mocks.getMyOpenings).toHaveBeenCalledTimes(2);
  });

  it("allows an employer to edit an existing opening", async () => {
    const user = userEvent.setup();

    mocks.getMyOpenings
  .mockResolvedValueOnce([opening])
  .mockResolvedValueOnce([{ ...opening, is_published: true }]);

    setup();

    await screen.findByRole("heading", {
      name: "Frontend Developer Intern",
    });

    await user.click(screen.getByRole("button", { name: "Edit" }));

    expect(
      screen.getByRole("heading", { name: "Edit opening" }),
    ).toBeInTheDocument();

    const titleInput = screen.getByLabelText("Opening title");

    await user.clear(titleInput);
    await user.type(titleInput, "React Developer");

    await user.click(
      screen.getByRole("button", { name: "Save changes" }),
    );

    await waitFor(() => {
      expect(mocks.updateOpening).toHaveBeenCalledWith(
        "test-token",
        10,
        expect.objectContaining({
          title: "React Developer",
        }),
      );
    });
  });

  it("publishes and unpublishes an opening", async () => {
    const user = userEvent.setup();

    mocks.getMyOpenings
  .mockResolvedValueOnce([opening])
  .mockResolvedValueOnce([{ ...opening, is_published: true }]);

    setup();

    await screen.findByRole("heading", {
      name: "Frontend Developer Intern",
    });

    await user.click(screen.getByRole("button", { name: "Publish" }));

    await waitFor(() => {
      expect(mocks.updateOpening).toHaveBeenCalledWith(
        "test-token",
        10,
        { is_published: true },
      );
    });

    await user.click(
      await screen.findByRole("button", { name: "Unpublish" }),
    );

    await waitFor(() => {
      expect(mocks.updateOpening).toHaveBeenLastCalledWith(
        "test-token",
        10,
        { is_published: false },
      );
    });
  });

  it("displays an error when openings cannot be loaded", async () => {
    mocks.getMyOpenings.mockRejectedValue(
      new Error("Server unavailable"),
    );

    setup();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Server unavailable",
    );
  });
});
