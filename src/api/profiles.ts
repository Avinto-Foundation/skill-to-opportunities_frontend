import { request } from "./client";
import type { Skill } from "./skills";

export type LinkType = "github" | "demo" | "figma" | "other";

export interface Project {
  id: number;
  title: string;
  description: string;
  link_type: LinkType;
  url: string;
  skills: Skill[];
}

export interface ProjectInput {
  title: string;
  description: string;
  link_type: LinkType;
  url: string;
  skill_ids: number[];
}

export interface MyProfile {
  id: number;
  headline: string;
  bio: string;
  is_public: boolean;
  skills: Skill[];
  projects: Project[];
}

export interface ProfileInput {
  headline: string;
  bio: string;
  is_public: boolean;
  skill_ids: number[];
}

/** Returns the logged-in candidate's profile. */
export function getMyProfile(token: string): Promise<MyProfile> {
  return request<MyProfile>("/api/profiles/me/", { token });
}

/** Saves headline, bio, visibility and skills of the logged-in candidate. */
export function updateMyProfile(token: string, input: ProfileInput): Promise<MyProfile> {
  return request<MyProfile>("/api/profiles/me/", { method: "PATCH", body: input, token });
}

/** Adds a project, with the skills it is evidence for. */
export function createProject(token: string, input: ProjectInput): Promise<Project> {
  return request<Project>("/api/profiles/me/projects/", { method: "POST", body: input, token });
}

/** Deletes one of the candidate's own projects. */
export async function deleteProject(token: string, id: number): Promise<void> {
  await request<unknown>(`/api/profiles/me/projects/${id}/`, { method: "DELETE", token });
}
