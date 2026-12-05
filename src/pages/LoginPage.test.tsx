import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import * as authApi from "../api/auth";
import { ApiError } from "../api/client";
import LoginPage from "./LoginPage";

const login = vi.fn();
vi.mock("../auth/AuthContext", () => ({ useAuth: () => ({ login }) }));

const navigate = vi.fn();
vi.mock("react-router-dom", async (orig) => ({ ...(await orig<typeof import("react-router-dom")>()), useNavigate: () => navigate }));

function setup() {
  render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.restoreAllMocks();
  navigate.mockClear();
  login.mockReset();
});

describe("LoginPage form", () => {
  it("shows labelled fields", () => {
    setup();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
  });

  it("shows validation errors and does not call the API when empty", async () => {
    const spy = vi.spyOn(authApi, "loginUser");
    setup();
    await userEvent.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByText("Enter your email.")).toBeInTheDocument();
    expect(screen.getByText("Enter your password.")).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();
  });

  it("logs in through the auth state and goes home", async () => {
    const spy = vi.spyOn(authApi, "loginUser").mockResolvedValue({ access: "a1", refresh: "r1" });
    setup();
    await userEvent.type(screen.getByLabelText("Email"), "neha@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "Str0ng-Pass-123");
    await userEvent.click(screen.getByRole("button", { name: "Log in" }));
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("/"));
    expect(spy).toHaveBeenCalledWith("neha@example.com", "Str0ng-Pass-123");
    expect(login).toHaveBeenCalledWith({ access: "a1", refresh: "r1" });
  });

  it("shows an error for wrong credentials", async () => {
    vi.spyOn(authApi, "loginUser").mockRejectedValue(new ApiError(401, "bad"));
    setup();
    await userEvent.type(screen.getByLabelText("Email"), "neha@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "wrong");
    await userEvent.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByText("Email or password is incorrect.")).toBeInTheDocument();
    expect(navigate).not.toHaveBeenCalled();
  });
});
