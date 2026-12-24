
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
  snapshot: ApplicationSnapshot;
}

export interface ApplicationSnapshot {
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
}

export interface EmployerApplication extends Application {
  candidate_name: string;
}

export interface EmployerApplicationDetail extends EmployerApplication {
  snapshot: ApplicationSnapshot;
}

export interface ApplyInput {
  opening: number;
  project_ids?: number[];
}

export interface UpdateApplicationInput {
  status: "under_review" | "shortlisted" | "rejected";
  rejection_reason?: string;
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

/** Get one candidate application with its submitted snapshot. */
export function getMyApplication(
  token: string,
  id: number,
): Promise<ApplicationDetail> {
  return request<ApplicationDetail>(`/api/applications/mine/${id}/`, {
    token,
  });
}

/** Withdraw a candidate application. */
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

/** List applications received by the logged-in employer. */
export function getReceivedApplications(
  token: string,
  filters?: {
    opening?: number;
    status?: ApplicationStatus;
  },
): Promise<EmployerApplication[]> {
  const params = new URLSearchParams();

  if (filters?.opening !== undefined) {
    params.set("opening", String(filters.opening));
  }

  if (filters?.status) {
    params.set("status", filters.status);
  }

  const query = params.toString();

  return request<EmployerApplication[]>(
    `/api/applications/received/${query ? `?${query}` : ""}`,
    { token },
  );
}

/** Get one received application with its frozen candidate snapshot. */
export function getReceivedApplication(
  token: string,
  id: number,
): Promise<EmployerApplicationDetail> {
  return request<EmployerApplicationDetail>(
    `/api/applications/received/${id}/`,
    { token },
  );
}

/** Update the status of an application received by the employer. */
export function updateReceivedApplication(
  token: string,
  id: number,
  input: UpdateApplicationInput,
): Promise<EmployerApplicationDetail> {
  return request<EmployerApplicationDetail>(
    `/api/applications/received/${id}/`,
    {
      method: "PATCH",
      body: input,
      token,
    },
  );
}
