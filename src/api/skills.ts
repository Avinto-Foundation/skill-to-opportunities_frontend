import { request } from "./client";

export interface Skill {
  id: number;
  name: string;
}

/** Lists active skills. Pass a search text to match skill names and aliases (for example "reactjs"). */
export function listSkills(search = ""): Promise<Skill[]> {
  const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
  return request<Skill[]>(`/api/skills/${query}`);
}
