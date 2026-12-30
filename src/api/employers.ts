import { request } from "./client";

export interface EmployerProfile {
  id: number;
  company_name: string;
  website: string;
  description: string;
  contact_phone: string;
  hiring_contact_name: string;
  hiring_contact_title: string;
  hiring_contact_description: string;
  hiring_contact_email: string;
  status: "pending" | "verified" | "rejected";
  rejection_reason: string;
  is_verified: boolean;
}
export type EmployerProfileInput = Pick<
  EmployerProfile,
  | "company_name"
  | "website"
  | "description"
  | "contact_phone"
  | "hiring_contact_name"
  | "hiring_contact_title"
  | "hiring_contact_description"
  | "hiring_contact_email"
>;
export function getMyEmployerProfile(token: string): Promise<EmployerProfile> {
  return request<EmployerProfile>("/api/employers/me/", { token });
}
export function updateMyEmployerProfile(token: string, input: EmployerProfileInput): Promise<EmployerProfile> {
  return request<EmployerProfile>("/api/employers/me/", { method: "PATCH", body: input, token });
}
