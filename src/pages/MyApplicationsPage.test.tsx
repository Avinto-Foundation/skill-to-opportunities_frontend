
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import MyApplicationsPage from "./MyApplicationsPage";
import * as applicationsApi from "../api/applications";

vi.mock("../auth/AuthContext", () => ({
  useAuth: () => ({ accessToken: "test-token" }),
}));

vi.mock("../api/applications", () => ({
  getMyApplications: vi.fn(),
  withdrawApplication: vi.fn(),
}));

const sampleApplication: applicationsApi.Application = {
  id: 1,
  opening_id: 10,
  opening_title: "Junior Python Developer",
  company_name: "Example Company",
  opening_is_open: true,
  status: "submitted",
  rejection_reason: "",
  submitted_at: "2026-12-14T10:00:00Z",
  status_changed_at: "2026-12-14T10:00:00Z",
  score: 85,
  label: "Strong match",
};

function setup() {
  render(
    <MemoryRouter>
      <MyApplicationsPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("MyApplicationsPage", () => {
  it("displays the candidate's applications", async () => {
    vi.mocked(applicationsApi.getMyApplications).mockResolvedValue([
      sampleApplication,
    ]);

    setup();

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading your applications",
    );

    expect(
      await screen.findByText("Junior Python Developer"),
    ).toBeInTheDocument();

    expect(screen.getByText("Example Company")).toBeInTheDocument();
    expect(screen.getByText("Submitted")).toBeInTheDocument();
    expect(screen.getByText(/85/)).toBeInTheDocument();
 });

  it("shows a message when there are no applications", async () => {
    vi.mocked(applicationsApi.getMyApplications).mockResolvedValue([]);

    setup();

    expect(
      await screen.findByText(
        "You haven't applied for any opportunities yet.",
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: "Explore opportunities" }),
    ).toHaveAttribute("href", "/openings");
  });

  it("withdraws an application after confirmation", async () => {
    const user = userEvent.setup();

    vi.mocked(applicationsApi.getMyApplications)
      .mockResolvedValueOnce([sampleApplication])
      .mockResolvedValueOnce([
        { ...sampleApplication, status: "withdrawn" },
      ]);

    vi.mocked(applicationsApi.withdrawApplication).mockResolvedValue(
      {} as applicationsApi.ApplicationDetail,
    );

    vi.spyOn(window, "confirm").mockReturnValue(true);

    setup();

    await screen.findByText("Junior Python Developer");

    await user.click(
      screen.getByRole("button", { name: "Withdraw application" }),
    );

    await waitFor(() => {
      expect(applicationsApi.withdrawApplication).toHaveBeenCalledWith(
        "test-token",
        1,
      );
    });

    expect(await screen.findByText("Withdrawn")).toBeInTheDocument();
  });

    it("does not allow withdrawing a rejected application", async () => {
    vi.mocked(applicationsApi.getMyApplications).mockResolvedValue([
      { ...sampleApplication, status: "rejected" },
    ]);

    setup();

    await screen.findByText("Junior Python Developer");

    expect(
      screen.queryByRole("button", { name: "Withdraw application" }),
    ).not.toBeInTheDocument();
  });

  it("displays the employer's rejection reason", async () => {
    vi.mocked(applicationsApi.getMyApplications).mockResolvedValue([
      {
        ...sampleApplication,
        status: "rejected",
        rejection_reason: "Your Python skills need further development.",
      },
    ]);

    setup();

    await screen.findByText("Junior Python Developer");

    expect(
      screen.getByText("Your Python skills need further development."),
    ).toBeInTheDocument();

    expect(screen.getByText("Employer's feedback:")).toBeInTheDocument();
  });
});