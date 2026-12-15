import { getMatch, getOpening, listOpenings } from "./openings";

function mockFetch(status: number, body: unknown) {
  const fn = vi.fn().mockResolvedValue({ ok: status >= 200 && status < 300, status, json: async () => body });
  vi.stubGlobal("fetch", fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

describe("openings API", () => {
  it("lists openings without filters", async () => {
    const fetchMock = mockFetch(200, []);
    await listOpenings();
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/openings\/$/);
  });

  it("sends the search text and the open-only filter", async () => {
    const fetchMock = mockFetch(200, []);
    await listOpenings({ search: " react ", openOnly: true });
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/openings\/\?search=react&open=true$/);
  });

  it("gets one opening", async () => {
    const fetchMock = mockFetch(200, { id: 4 });
    await getOpening(4);
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/openings\/4\/$/);
  });

  it("gets the match score with the bearer token", async () => {
    const fetchMock = mockFetch(200, { score: 35 });
    const match = await getMatch("tok", 4);
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/openings\/4\/match\/$/);
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer tok");
    expect(match.score).toBe(35);
  });
});
