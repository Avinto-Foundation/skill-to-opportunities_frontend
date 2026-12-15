import { request } from "./client";
import type { Skill } from "./skills";

export interface Opening {
  id: number;
  company_name: string;
  title: string;
  description: string;
  opening_type: "job" | "internship" | "other";
  deadline: string;
  is_open: boolean;
  required_skills: Skill[];
  preferred_skills: Skill[];
}

export interface MatchSkill {
  id: number;
  name: string;
  status: "proven" | "listed" | "missing";
  points: number;
}

export interface Match {
  opening_id: number;
  /** 0 to 100, or null when the opening lists no skills. */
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
export function listOpenings(filters: OpeningFilters = {}): Promise<Opening[]> {
  const params = new URLSearchParams();
  if (filters.search?.trim()) params.set("search", filters.search.trim());
  if (filters.openOnly) params.set("open", "true");
  const query = params.toString();
  return request<Opening[]>(`/api/openings/${query ? `?${query}` : ""}`);
}

/** Gets one published opening. */
export function getOpening(id: number): Promise<Opening> {
  return request<Opening>(`/api/openings/${id}/`);
}

/** Gets the logged-in candidate's match score for an opening. */
export function getMatch(token: string, id: number): Promise<Match> {
  return request<Match>(`/api/openings/${id}/match/`, { token });
}
