import { API_URL, ApiError } from "./client";

async function readError(response: Response): Promise<never> {
  const data = await response.json().catch(() => ({}));
  const message = typeof data.detail === "string" ? data.detail : "The file request could not be completed.";
  throw new ApiError(response.status, message);
}

export async function uploadPrivateFile<T>(
  path: string,
  token: string,
  fieldName: string,
  file: File,
): Promise<T> {
  const body = new FormData();
  body.append(fieldName, file);
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body,
  });
  if (!response.ok) return readError(response);
  return response.json() as Promise<T>;
}

export async function deletePrivateFile(path: string, token: string): Promise<void> {
  const response = await fetch(`${API_URL}${path}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) return readError(response);
}

export async function getPrivateFile(url: string, token: string): Promise<Blob> {
  const target = url.startsWith("http") ? url : `${API_URL}${url}`;
  const response = await fetch(target, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) return readError(response);
  return response.blob();
}
