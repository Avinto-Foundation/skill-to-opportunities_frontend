import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import * as openingsApi from "../api/openings";
import OpeningsPage from "./OpeningsPage";

const future = new Date(Date.now() + 5 * 24 * 3_600_000 + 3_600_000).toISOString();
const opening: openingsApi.Opening = {
  id: 7, company_name: "Sample Tech", title: "Junior React Developer", description: "", opening_type: "internship",
  deadline: future, is_open: true, required_skills: [{ id: 1, name: "React" }], preferred_skills: [],
};

function setup() {
  render(<MemoryRouter><OpeningsPage /></MemoryRouter>);
}

beforeEach(() => vi.restoreAllMocks());

describe("OpeningsPage", () => {
  it("lists openings with company, deadline and required skills, linking to the detail page", async () => {
    vi.spyOn(openingsApi, "listOpenings").mockResolvedValue([opening]);
    setup();
    const link = await screen.findByRole("link", { name: "Junior React Developer" });
    expect(link).toHaveAttribute("href", "/openings/7");
    expect(screen.getByText(/Sample Tech/)).toHaveTextContent("Closes in 5 days");
    expect(screen.getByText("React")).toBeInTheDocument();
  });

  it("says when nothing is found", async () => {
    vi.spyOn(openingsApi, "listOpenings").mockResolvedValue([]);
    setup();
    expect(await screen.findByText("No openings found.")).toBeInTheDocument();
  });

  it("searches with the typed text", async () => {
    const spy = vi.spyOn(openingsApi, "listOpenings").mockResolvedValue([]);
    setup();
    await screen.findByText("No openings found.");
    await userEvent.type(screen.getByLabelText(/Search by title/), "django");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));
    await screen.findByText("No openings found.");
    expect(spy).toHaveBeenLastCalledWith({ search: "django", openOnly: false });
  });

  it("filters to open openings", async () => {
    const spy = vi.spyOn(openingsApi, "listOpenings").mockResolvedValue([]);
    setup();
    await screen.findByText("No openings found.");
    await userEvent.click(screen.getByLabelText(/only openings that are still open/));
    await screen.findByText("No openings found.");
    expect(spy).toHaveBeenLastCalledWith({ search: "", openOnly: true });
  });

  it("shows an error when loading fails", async () => {
    vi.spyOn(openingsApi, "listOpenings").mockRejectedValue(new Error("down"));
    setup();
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load openings");
  });
});
