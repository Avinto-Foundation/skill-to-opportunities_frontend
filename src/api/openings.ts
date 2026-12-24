
import { request } from "./client";
import type { Skill } from "./skills";

export type OpeningType = "job" | "internship" | "other";

export interface Opening {
  id: number;
  company_name: string;
  title: string;
  description: string;
  opening_type: OpeningType;
  deadline: string;
  is_open: boolean;
  required_skills: Skill[];
  preferred_skills: Skill[];
}

export interface EmployerOpening extends Opening {
  is_published: boolean;
  created_at: string;
}

export interface OpeningInput {
  title: string;
  description: string;
  opening_type: OpeningType;
  deadline: string;
  required_skill_ids: number[];
  preferred_skill_ids: number[];
  is_published?: boolean;
}

export interface MatchSkill {
  id: number;
  name: string;
  status: "proven" | "listed" | "missing";
  points: number;
}

export interface Match {
  opening_id: number;
  score: number | null;
  label: string;
  required: MatchSkill[];
  preferred: MatchSkill[];
  proven: string[];
  listed_only: string[];
  missing: string[];
  explanation: string[];
}

export interface OpeningFilters {
  search?: string;
  openOnly?: boolean;
}

/** Lists published openings. Anyone can call this. */
export function listOpenings(
  filters: OpeningFilters = {},
): Promise<Opening[]> {
  const params = new URLSearchParams();

  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }

  if (filters.openOnly) {
    params.set("open", "true");
  }

  const query = params.toString();

  return request<Opening[]>(
    `/api/openings/${query ? `?${query}` : ""}`,
  );
}

/** Gets one published opening. */
export function getOpening(id: number): Promise<Opening> {
  return request<Opening>(`/api/openings/${id}/`);
}

/** Gets the logged-in candidate's match score for an opening. */
export function getMatch(token: string, id: number): Promise<Match> {
  return request<Match>(`/api/openings/${id}/match/`, { token });
}

/** Gets all openings belonging to the logged-in employer. */
export function getMyOpenings(
  token: string,
): Promise<EmployerOpening[]> {
  return request<EmployerOpening[]>("/api/openings/mine/", { token });
}

/** Creates a new opening for the logged-in employer. */
export function createOpening(
  token: string,
  input: OpeningInput,
): Promise<EmployerOpening> {
  return request<EmployerOpening>("/api/openings/mine/", {
    method: "POST",
    token,
    body: input,
  });
}

/** Updates an existing opening belonging to the logged-in employer. */
export function updateOpening(
  token: string,
  id: number,
  input: Partial<OpeningInput>,
): Promise<EmployerOpening> {
  return request<EmployerOpening>(`/api/openings/mine/${id}/`, {
    method: "PATCH",
    token,
    body: input,
  });
}

/** Deletes an opening belonging to the logged-in employer. */
export function deleteOpening(
  token: string,
  id: number,
): Promise<void> {
  return request<void>(`/api/openings/mine/${id}/`, {
    method: "DELETE",
    token,
  });
}
