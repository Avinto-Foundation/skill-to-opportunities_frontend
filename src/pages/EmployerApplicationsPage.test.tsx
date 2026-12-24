
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import EmployerApplicationsPage from "./EmployerApplicationsPage";

const mocks = vi.hoisted(() => ({
  getReceivedApplications: vi.fn(),
  getReceivedApplication: vi.fn(),
  updateReceivedApplication: vi.fn(),
}));

vi.mock("../auth/AuthContext", () => ({
  useAuth: () => ({ accessToken: "test-token" }),
}));

vi.mock("../api/applications", () => ({
  getReceivedApplications: mocks.getReceivedApplications,
  getReceivedApplication: mocks.getReceivedApplication,
  updateReceivedApplication: mocks.updateReceivedApplication,
}));

const applications = [
  {
    id: 1,
    opening_id: 10,
    opening_title: "Frontend Developer Intern",
    company_name: "ABC Company",
    opening_is_open: true,
    status: "submitted",
    rejection_reason: null,
    submitted_at: "2026-12-20T10:00:00Z",
    status_changed_at: null,
    score: 85,
    label: "Strong match",
    candidate_name: "Asha Sharma",
  },
  {
    id: 2,
    opening_id: 11,
    opening_title: "Python Developer",
    company_name: "XYZ Company",
    opening_is_open: true,
    status: "shortlisted",
    rejection_reason: null,
    submitted_at: "2026-12-21T10:00:00Z",
    status_changed_at: null,
    score: 72,
    label: "Good match",
    candidate_name: "Riya Thapa",
  },
] as const;

const applicationDetail = {
  ...applications[0],
  snapshot: {
    profile: {
      full_name: "Asha Sharma",
      email: "asha@example.com",
      headline: "Frontend Developer",
      bio: "Interested in building accessible web applications.",
      skills: ["React", "TypeScript"],
    },
    projects: [
      {
        id: 101,
        title: "Portfolio Website",
        description: "A personal portfolio project.",
        link_type: "github",
        url: "https://github.com/example/portfolio",
        skills: ["React", "TypeScript"],
      },
    ],
    match: {
      score: 85,
      label: "Strong match",
    },
  },
};

const withdrawnApplicationDetail = {
  ...applicationDetail,
  status: "withdrawn",
};

function setup() {
  return render(<EmployerApplicationsPage />);
}

describe("EmployerApplicationsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getReceivedApplications.mockResolvedValue([...applications]);
  });

  it("loads and displays received applications", async () => {
    setup();

    expect(await screen.findByText("Asha Sharma")).toBeInTheDocument();
    expect(screen.getByText("Riya Thapa")).toBeInTheDocument();
    expect(screen.getByText("Frontend Developer Intern")).toBeInTheDocument();
    expect(screen.getByText("85%")).toBeInTheDocument();

    expect(mocks.getReceivedApplications).toHaveBeenCalledWith("test-token");
  });

  it("searches applications by candidate name", async () => {
    const user = userEvent.setup();
    setup();

    await screen.findByText("Asha Sharma");

    await user.type(
      screen.getByLabelText("Search candidates or openings"),
      "Riya",
    );

    expect(screen.getByText("Riya Thapa")).toBeInTheDocument();
    expect(screen.queryByText("Asha Sharma")).not.toBeInTheDocument();
  });

  it("filters applications by status", async () => {
    const user = userEvent.setup();
    setup();

    await screen.findByText("Asha Sharma");

    await user.selectOptions(
      screen.getByLabelText("Filter by status"),
      "shortlisted",
    );

    expect(screen.getByText("Riya Thapa")).toBeInTheDocument();
    expect(screen.queryByText("Asha Sharma")).not.toBeInTheDocument();
  });

  it("shows candidate details and submitted project evidence", async () => {
    const user = userEvent.setup();
    mocks.getReceivedApplication.mockResolvedValue(applicationDetail);

    setup();

    await screen.findByText("Asha Sharma");

    await user.click(
      screen.getAllByRole("button", { name: "Review application" })[0],
    );

    expect(
      await screen.findByRole("heading", { name: "Candidate Details" }),
    ).toBeInTheDocument();

    expect(screen.getByText("asha@example.com")).toBeInTheDocument();
    expect(screen.getByText("Frontend Developer")).toBeInTheDocument();
    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.getByText("Portfolio Website")).toBeInTheDocument();

    expect(mocks.getReceivedApplication).toHaveBeenCalledWith("test-token", 1);
  });

  it("requires a rejection reason before rejecting an application", async () => {
    const user = userEvent.setup();
    mocks.getReceivedApplication.mockResolvedValue(applicationDetail);

    setup();

    await screen.findByText("Asha Sharma");

    await user.click(
      screen.getAllByRole("button", { name: "Review application" })[0],
    );

    await screen.findByRole("heading", { name: "Candidate Details" });

    await user.selectOptions(
      screen.getByLabelText("Update status"),
      "rejected",
    );

    await user.click(screen.getByRole("button", { name: "Save status" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please provide a reason for rejecting this application.",
    );

    expect(mocks.updateReceivedApplication).not.toHaveBeenCalled();
  });

  it("updates an application status successfully", async () => {
    const user = userEvent.setup();

    mocks.getReceivedApplication.mockResolvedValue(applicationDetail);
    mocks.updateReceivedApplication.mockResolvedValue({
      ...applicationDetail,
      status: "shortlisted",
    });

    setup();

    await screen.findByText("Asha Sharma");

    await user.click(
      screen.getAllByRole("button", { name: "Review application" })[0],
    );

    await screen.findByRole("heading", { name: "Candidate Details" });

    await user.selectOptions(
      screen.getByLabelText("Update status"),
      "shortlisted",
    );

    await user.click(screen.getByRole("button", { name: "Save status" }));

    expect(
      await screen.findByText("Application status updated successfully."),
    ).toBeInTheDocument();

    expect(mocks.updateReceivedApplication).toHaveBeenCalledWith(
      "test-token",
      1,
      { status: "shortlisted" },
    );

    await waitFor(() => {
      expect(mocks.getReceivedApplications).toHaveBeenCalledTimes(2);
    });
  });

  it("does not allow employers to change withdrawn applications", async () => {
    const user = userEvent.setup();

    mocks.getReceivedApplication.mockResolvedValue(
      withdrawnApplicationDetail,
    );

    setup();

    await screen.findByText("Asha Sharma");

    await user.click(
      screen.getAllByRole("button", { name: "Review application" })[0],
    );

    await screen.findByRole("heading", { name: "Candidate Details" });

    expect(
      screen.getByText(
        "This application was withdrawn by the candidate and cannot be changed.",
      ),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("button", { name: "Save status" }),
    ).not.toBeInTheDocument();

    expect(mocks.updateReceivedApplication).not.toHaveBeenCalled();
  });

  it("displays an error when applications cannot be loaded", async () => {
    mocks.getReceivedApplications.mockRejectedValue(
      new Error("Server unavailable"),
    );

    setup();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Server unavailable",
    );
  });
});
