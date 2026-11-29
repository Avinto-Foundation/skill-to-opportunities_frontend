import { request } from "./client";

export type Role = "candidate" | "employer" | "admin";

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: Role;
}

export interface Tokens {
  access: string;
  refresh: string;
}

export interface RegisterInput {
  email: string;
  full_name: string;
  role: "candidate" | "employer";
  password: string;
}

/** Creates a candidate or employer account. */
export function registerUser(input: RegisterInput): Promise<User> {
  return request<User>("/api/auth/register/", { method: "POST", body: input });
}

/** Logs in with email and password and returns access and refresh tokens. */
export function loginUser(email: string, password: string): Promise<Tokens> {
  return request<Tokens>("/api/auth/login/", { method: "POST", body: { email, password } });
}

/** Returns the details of the logged-in user. */
export function getCurrentUser(token: string): Promise<User> {
  return request<User>("/api/auth/me/", { token });
}
