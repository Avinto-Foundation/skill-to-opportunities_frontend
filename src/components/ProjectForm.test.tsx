import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ProjectForm from "./ProjectForm";

vi.mock("../api/skills", () => ({ listSkills: vi.fn().mockResolvedValue([{ id: 3, name: "React" }]) }));

describe("ProjectForm", () => {
  it("shows validation errors and does not save when empty", async () => {
    const onSave = vi.fn();
    render(<ProjectForm onSave={onSave} />);
    await userEvent.click(screen.getByRole("button", { name: "Add project" }));
    expect(await screen.findByText("Enter a project title.")).toBeInTheDocument();
    expect(screen.getByText(/starts with http/)).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("rejects a link that is not http or https", async () => {
    const onSave = vi.fn();
    render(<ProjectForm onSave={onSave} />);
    await userEvent.type(screen.getByLabelText("Project title"), "Portfolio");
    await userEvent.type(screen.getByLabelText("Project link"), "javascript:alert(1)");
    await userEvent.click(screen.getByRole("button", { name: "Add project" }));
    expect(await screen.findByText(/starts with http/)).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("saves a project with its linked skills and clears the form", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<ProjectForm onSave={onSave} />);
    await userEvent.type(screen.getByLabelText("Project title"), "Portfolio");
    await userEvent.selectOptions(screen.getByLabelText("Link type"), "demo");
    await userEvent.type(screen.getByLabelText("Project link"), "https://example.com");
    await userEvent.type(screen.getByLabelText("Skills this project proves"), "re");
    await userEvent.click(await screen.findByRole("button", { name: "Add React" }));
    await userEvent.click(screen.getByRole("button", { name: "Add project" }));
    expect(onSave).toHaveBeenCalledWith({ title: "Portfolio", description: "", link_type: "demo", url: "https://example.com", skill_ids: [3] });
    await waitFor(() => expect(screen.getByLabelText("Project title")).toHaveValue(""));
    expect(screen.getByLabelText("Project link")).toHaveValue("");
  });

  it("shows an error when saving fails", async () => {
    render(<ProjectForm onSave={vi.fn().mockRejectedValue(new Error("x"))} />);
    await userEvent.type(screen.getByLabelText("Project title"), "Portfolio");
    await userEvent.type(screen.getByLabelText("Project link"), "https://example.com");
    await userEvent.click(screen.getByRole("button", { name: "Add project" }));
    expect(await screen.findByText("Could not save the project. Please try again.")).toBeInTheDocument();
  });
});
