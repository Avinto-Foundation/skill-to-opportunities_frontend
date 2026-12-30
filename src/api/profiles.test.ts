
import {
  createProject,
  deleteProject,
  getMyProfile,
  updateMyProfile,
} from "./profiles";
import { listSkills } from "./skills";

function mockFetch(status: number, body: unknown) {
  const fn = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  });

  vi.stubGlobal("fetch", fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

describe("skills API", () => {
  it("lists skills without a query", async () => {
    const fetchMock = mockFetch(200, []);

    await listSkills();

    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/skills\/$/);
  });

  it("encodes the search text", async () => {
    const fetchMock = mockFetch(200, [{ id: 1, name: "React" }]);

    const skills = await listSkills(" react js ");

    expect(fetchMock.mock.calls[0][0]).toMatch(
      /\/api\/skills\/\?search=react%20js$/,
    );
    expect(skills[0].name).toBe("React");
  });
});

describe("profile API", () => {
  it("gets my profile with the bearer token", async () => {
    const fetchMock = mockFetch(200, { id: 1 });

    await getMyProfile("tok");

    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/profiles\/me\/$/);
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe(
      "Bearer tok",
    );
  });

  it("patches my profile", async () => {
    const fetchMock = mockFetch(200, { id: 1 });

    const input = {
      headline: "Hi",
      bio: "",
      is_public: true,
      current_qualification: "Bachelor's Degree",
      institution: "Example University",
      field_of_study: "Computer Science",
      graduation_year: 2026,
      skill_ids: [1],
    };

    await updateMyProfile("tok", input);

    const [, init] = fetchMock.mock.calls[0];

    expect(init.method).toBe("PATCH");
    expect(JSON.parse(init.body)).toEqual(input);
  });

  it("creates a project", async () => {
    const fetchMock = mockFetch(201, { id: 9 });

    await createProject("tok", {
      title: "P",
      description: "",
      link_type: "github",
      url: "https://github.com/x",
      skill_ids: [],
    });

    expect(fetchMock.mock.calls[0][0]).toMatch(
      /\/api\/profiles\/me\/projects\/$/,
    );
    expect(fetchMock.mock.calls[0][1].method).toBe("POST");
  });

  it("deletes a project even though the answer has no body", async () => {
    const fn = vi.fn().mockResolvedValue({
      ok: true,
      status: 204,
      json: async () => {
        throw new Error("no body");
      },
    });

    vi.stubGlobal("fetch", fn);

    await expect(deleteProject("tok", 9)).resolves.toBeUndefined();

    expect(fn.mock.calls[0][0]).toMatch(
      /\/api\/profiles\/me\/projects\/9\/$/,
    );
    expect(fn.mock.calls[0][1].method).toBe("DELETE");
  });
});
