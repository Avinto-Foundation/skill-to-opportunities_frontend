import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";

import * as skillsApi from "../api/skills";
import SkillPicker from "./SkillPicker";

const react = { id: 1, name: "React" };
const django = { id: 2, name: "Django" };

function Host({ initial = [] as skillsApi.Skill[], onChange = vi.fn() }) {
  const [selected, setSelected] = useState(initial);
  return <SkillPicker label="Skills" selected={selected} onChange={(s) => { setSelected(s); onChange(s); }} />;
}

beforeEach(() => vi.restoreAllMocks());

describe("SkillPicker", () => {
  it("has a labelled search box and no API call while empty", () => {
    const spy = vi.spyOn(skillsApi, "listSkills");
    render(<Host />);
    expect(screen.getByLabelText("Skills")).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();
  });

  it("searches, adds a skill and shows it as selected", async () => {
    const spy = vi.spyOn(skillsApi, "listSkills").mockResolvedValue([react, django]);
    const onChange = vi.fn();
    render(<Host onChange={onChange} />);
    await userEvent.type(screen.getByLabelText("Skills"), "re");
    await userEvent.click(await screen.findByRole("button", { name: "Add React" }));
    expect(spy).toHaveBeenCalledWith("re");
    expect(onChange).toHaveBeenLastCalledWith([react]);
    expect(screen.getByRole("button", { name: "Remove React" })).toBeInTheDocument();
  });

  it("does not offer a skill that is already selected", async () => {
    vi.spyOn(skillsApi, "listSkills").mockResolvedValue([react, django]);
    render(<Host initial={[react]} />);
    await userEvent.type(screen.getByLabelText("Skills"), "r");
    expect(await screen.findByRole("button", { name: "Add Django" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add React" })).not.toBeInTheDocument();
  });

  it("removes a selected skill", async () => {
    const onChange = vi.fn();
    render(<Host initial={[react, django]} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Remove React" }));
    expect(onChange).toHaveBeenLastCalledWith([django]);
  });

  it("tells the user when nothing matches", async () => {
    vi.spyOn(skillsApi, "listSkills").mockResolvedValue([]);
    render(<Host />);
    await userEvent.type(screen.getByLabelText("Skills"), "zzz");
    expect(await screen.findByText("No skills found.")).toBeInTheDocument();
  });

  it("shows an error when the skills cannot be loaded", async () => {
    vi.spyOn(skillsApi, "listSkills").mockRejectedValue(new Error("down"));
    render(<Host />);
    await userEvent.type(screen.getByLabelText("Skills"), "re");
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Could not load skills"));
  });
});
