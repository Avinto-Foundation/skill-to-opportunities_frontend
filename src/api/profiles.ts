import { request } from "./client";
import { deletePrivateFile, getPrivateFile, uploadPrivateFile } from "./files";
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
  current_qualification: string;
  institution: string;
  field_of_study: string;
  graduation_year: number | null;
  profile_picture_url: string | null;
  cv_url: string | null;
  skills: Skill[];
  projects: Project[];
}
export interface ProfileInput {
  headline: string;
  bio: string;
  is_public: boolean;
  current_qualification: string;
  institution: string;
  field_of_study: string;
  graduation_year: number | null;
  skill_ids: number[];
}
export interface CandidateProfile {
  id: number;
  full_name: string;
  headline: string;
  bio: string;
  current_qualification: string;
  institution: string;
  field_of_study: string;
  graduation_year: number | null;
  profile_picture_url: string | null;
  cv_url: string | null;
  skills: Skill[];
  projects: Project[];
}

export function getMyProfile(token: string): Promise<MyProfile> {
  return request<MyProfile>("/api/profiles/me/", { token });
}
export function updateMyProfile(token: string, input: ProfileInput): Promise<MyProfile> {
  return request<MyProfile>("/api/profiles/me/", { method: "PATCH", body: input, token });
}
export function createProject(token: string, input: ProjectInput): Promise<Project> {
  return request<Project>("/api/profiles/me/projects/", { method: "POST", body: input, token });
}
export async function deleteProject(token: string, id: number): Promise<void> {
  await request<unknown>(`/api/profiles/me/projects/${id}/`, { method: "DELETE", token });
}
export function uploadProfilePicture(token: string, file: File): Promise<MyProfile> {
  return uploadPrivateFile<MyProfile>("/api/profiles/me/photo/", token, "photo", file);
}
export function removeProfilePicture(token: string): Promise<void> {
  return deletePrivateFile("/api/profiles/me/photo/", token);
}
export function uploadCV(token: string, file: File): Promise<MyProfile> {
  return uploadPrivateFile<MyProfile>("/api/profiles/me/cv/", token, "cv", file);
}
export function removeCV(token: string): Promise<void> {
  return deletePrivateFile("/api/profiles/me/cv/", token);
}
export function getCandidateDirectory(token: string, search = "", skill = ""): Promise<CandidateProfile[]> {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (skill) params.set("skill", skill);
  const query = params.toString() ? `?${params.toString()}` : "";
  return request<CandidateProfile[]>(`/api/profiles/${query}`, { token });
}
export function getCandidateProfile(token: string, id: number): Promise<CandidateProfile> {
  return request<CandidateProfile>(`/api/profiles/${id}/`, { token });
}
export { getPrivateFile };
