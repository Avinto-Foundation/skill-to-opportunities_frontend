
import { request } from "./client";

export type ApplicationStatus =
  | "submitted"
  | "under_review"
  | "shortlisted"
  | "rejected"
  | "withdrawn";

export interface Application {
  id: number;
  opening_id: number;
  opening_title: string;
  company_name: string;
  opening_is_open: boolean;
  status: ApplicationStatus;
  rejection_reason: string;
  submitted_at: string;
  status_changed_at: string | null;
  score: number | null;
  label: string;
}

export interface ApplicationDetail extends Application {
  snapshot: {
    profile: {
      full_name: string;
      email: string;
      headline: string;
      bio: string;
      skills: string[];
    };
    projects: {
      id: number;
      title: string;
      description: string;
      link_type: string;
      url: string;
      skills: string[];
    }[];
    match: {
      score: number | null;
      label: string;
      [key: string]: unknown;
    };
  };
}

export interface ApplyInput {
  opening: number;
  project_ids?: number[];
}

/** Submit an application to an opening. */
export function applyToOpening(
  token: string,
  input: ApplyInput,
): Promise<ApplicationDetail> {
  return request<ApplicationDetail>("/api/applications/", {
    method: "POST",
    body: input,
    token,
  });
}

/** List the logged-in candidate's applications. */
export function getMyApplications(token: string): Promise<Application[]> {
  return request<Application[]>("/api/applications/mine/", { token });
}

/** Get one application with its submitted snapshot. */
export function getMyApplication(
  token: string,
  id: number,
): Promise<ApplicationDetail> {
  return request<ApplicationDetail>(`/api/applications/mine/${id}/`, {
    token,
  });
}

/** Withdraw an application. Withdrawal is final. */
export function withdrawApplication(
  token: string,
  id: number,
): Promise<ApplicationDetail> {
  return request<ApplicationDetail>(
    `/api/applications/mine/${id}/withdraw/`,
    {
      method: "POST",
      token,
    },
  );
}
