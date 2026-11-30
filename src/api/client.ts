/** Base URL of the backend API, set in `.env` as VITE_API_URL. */
export const API_URL: string = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

/** Error thrown when the API answers with a non-2xx status. */
export class ApiError extends Error {
  status: number;
  /** Field-level messages from the API, for example `{ email: ["Already exists"] }`. */
  fieldErrors: Record<string, string[]>;

  constructor(status: number, message: string, fieldErrors: Record<string, string[]> = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

/**
 * Sends a JSON request to the backend and returns the parsed JSON body.
 * @throws {ApiError} when the response status is not 2xx.
 */
export async function request<T>(path: string, options: { method?: string; body?: unknown; token?: string } = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const fieldErrors: Record<string, string[]> = {};
    for (const [key, value] of Object.entries(data)) {
      if (Array.isArray(value)) fieldErrors[key] = value.map(String);
    }
    const message = typeof data.detail === "string" ? data.detail : "Something went wrong. Please try again.";
    throw new ApiError(response.status, message, fieldErrors);
  }
  return data as T;
}
