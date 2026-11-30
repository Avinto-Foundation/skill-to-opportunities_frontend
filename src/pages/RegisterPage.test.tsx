import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import * as authApi from "../api/auth";
import { ApiError } from "../api/client";
import RegisterPage from "./RegisterPage";

const navigate = vi.fn();
vi.mock("react-router-dom", async (orig) => ({ ...(await orig<typeof import("react-router-dom")>()), useNavigate: () => navigate }));

function setup() {
  render(
    <MemoryRouter>
      <RegisterPage />
    </MemoryRouter>,
  );
}

async function fill(password = "Str0ng-Pass-123") {
  await userEvent.type(screen.getByLabelText("Full name"), "Neha Jha");
  await userEvent.type(screen.getByLabelText("Email"), "neha@example.com");
  await userEvent.type(screen.getByLabelText("Password"), password);
}

beforeEach(() => {
  vi.restoreAllMocks();
  navigate.mockClear();
});

describe("RegisterPage form", () => {
  it("shows validation errors when empty", async () => {
    const spy = vi.spyOn(authApi, "registerUser");
    setup();
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("Enter your name.")).toBeInTheDocument();
    expect(screen.getByText("Enter your email.")).toBeInTheDocument();
    expect(screen.getByText("Password must be at least 8 characters.")).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();
  });

  it("registers a candidate by default and goes to login", async () => {
    const spy = vi.spyOn(authApi, "registerUser").mockResolvedValue({ id: 1, email: "neha@example.com", full_name: "Neha Jha", role: "candidate" });
    setup();
    await fill();
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("/login"));
    expect(spy).toHaveBeenCalledWith({ email: "neha@example.com", full_name: "Neha Jha", role: "candidate", password: "Str0ng-Pass-123" });
  });

  it("sends the employer role when chosen", async () => {
    const spy = vi.spyOn(authApi, "registerUser").mockResolvedValue({ id: 2, email: "neha@example.com", full_name: "Neha Jha", role: "employer" });
    setup();
    await fill();
    await userEvent.selectOptions(screen.getByLabelText("I am a"), "employer");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    await waitFor(() => expect(spy).toHaveBeenCalledWith(expect.objectContaining({ role: "employer" })));
  });

  it("shows the API's field error, for example a duplicate email", async () => {
    vi.spyOn(authApi, "registerUser").mockRejectedValue(new ApiError(400, "bad", { email: ["An account with this email already exists."] }));
    setup();
    await fill();
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("An account with this email already exists.")).toBeInTheDocument();
    expect(navigate).not.toHaveBeenCalled();
  });
});
