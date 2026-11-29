import { getCurrentUser, loginUser, registerUser } from "./auth";
import { ApiError } from "./client";

function mockFetch(status: number, body: unknown) {
  const fn = vi.fn().mockResolvedValue({ ok: status >= 200 && status < 300, status, json: async () => body });
  vi.stubGlobal("fetch", fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

describe("auth API calls", () => {
  it("registerUser posts to /api/auth/register/", async () => {
    const fetchMock = mockFetch(201, { id: 1 });
    await registerUser({ email: "a@b.com", full_name: "A", role: "candidate", password: "Str0ng-Pass-123" });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/api\/auth\/register\/$/);
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body).email).toBe("a@b.com");
  });

  it("loginUser posts credentials and returns tokens", async () => {
    const fetchMock = mockFetch(200, { access: "a", refresh: "r" });
    const tokens = await loginUser("a@b.com", "pw");
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/auth\/login\/$/);
    expect(tokens).toEqual({ access: "a", refresh: "r" });
  });

  it("getCurrentUser sends the bearer token", async () => {
    const fetchMock = mockFetch(200, { id: 1 });
    await getCurrentUser("tok");
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer tok");
  });

  it("throws ApiError with field errors on a 400", async () => {
    mockFetch(400, { email: ["Already exists"] });
    await expect(loginUser("a@b.com", "pw")).rejects.toMatchObject({ status: 400, fieldErrors: { email: ["Already exists"] } });
    await expect(loginUser("a@b.com", "pw")).rejects.toBeInstanceOf(ApiError);
  });
});
