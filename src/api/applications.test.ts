
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  applyToOpening,
  getMyApplications,
  getMyApplication,
  withdrawApplication,
} from "./applications";

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

describe("Applications API", () => {
  it("submits an application with selected projects", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ id: 1, opening_id: 5 }),
    });

    await applyToOpening("token123", {
      opening: 5,
      project_ids: [2, 3],
    });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/applications/"),
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer token123",
        }),
        body: JSON.stringify({
          opening: 5,
          project_ids: [2, 3],
        }),
      }),
    );
  });

  it("gets the candidate's applications", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => [],
    });

    const result = await getMyApplications("token123");

    expect(result).toEqual([]);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/applications/mine/"),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer token123",
        }),
      }),
    );
  });

  it("gets one application by ID", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ id: 7 }),
    });

    const result = await getMyApplication("token123", 7);

    expect(result.id).toBe(7);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/applications/mine/7/"),
      expect.any(Object),
    );
  });

  it("withdraws an application", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ id: 7, status: "withdrawn" }),
    });

    const result = await withdrawApplication("token123", 7);

    expect(result.status).toBe("withdrawn");
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/applications/mine/7/withdraw/"),
      expect.objectContaining({
        method: "POST",
      }),
    );
  });
});
