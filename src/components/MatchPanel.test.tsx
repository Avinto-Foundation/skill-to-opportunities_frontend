import { render, screen, within } from "@testing-library/react";

import type { Match } from "../api/openings";
import MatchPanel from "./MatchPanel";

const match: Match = {
  opening_id: 1, score: 35, label: "Low match",
  required: [
    { id: 1, name: "React", status: "proven", points: 1 },
    { id: 2, name: "TypeScript", status: "listed", points: 0.5 },
    { id: 3, name: "Git", status: "missing", points: 0 },
  ],
  preferred: [{ id: 4, name: "Testing", status: "missing", points: 0 }],
  proven: ["React"], listed_only: ["TypeScript"], missing: ["Git", "Testing"], explanation: [],
};

describe("MatchPanel", () => {
  it("shows the score, the label and an accessible progress bar", () => {
    render(<MatchPanel match={match} />);
    expect(screen.getByRole("heading", { name: /Your match: 35%/ })).toHaveTextContent("Low match");
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuenow", "35");
  });

  it("groups skills as proven, listed only, and missing", () => {
    render(<MatchPanel match={match} />);
    const proven = screen.getByRole("heading", { name: "Proven by a project" }).parentElement!;
    expect(within(proven).getByText("React")).toBeInTheDocument();
    const listed = screen.getByRole("heading", { name: /Listed on your profile/ }).parentElement!;
    expect(within(listed).getByText("TypeScript")).toBeInTheDocument();
    const missing = screen.getByRole("heading", { name: "Missing" }).parentElement!;
    expect(within(missing).getByText("Git")).toBeInTheDocument();
    expect(within(missing).getByText("Testing")).toBeInTheDocument();
  });

  it("reminds that the score is only a guide", () => {
    render(<MatchPanel match={match} />);
    expect(screen.getByText(/only a guide/)).toBeInTheDocument();
  });

  it("explains when no score is available", () => {
    render(<MatchPanel match={{ ...match, score: null, label: "Not enough information", required: [], preferred: [] }} />);
    expect(screen.getByText(/does not list any skills/)).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("hides empty groups", () => {
    render(<MatchPanel match={{ ...match, score: 100, label: "Strong match", required: [{ id: 1, name: "React", status: "proven", points: 1 }], preferred: [] }} />);
    expect(screen.queryByRole("heading", { name: "Missing" })).not.toBeInTheDocument();
  });
});
