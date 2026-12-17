import { describeDeadline } from "./dates";

const now = new Date("2026-12-08T10:00:00Z");

describe("describeDeadline", () => {
  it("says Closed when the deadline has passed", () => {
    expect(describeDeadline("2026-12-08T09:00:00Z", now)).toBe("Closed");
    expect(describeDeadline("2026-12-08T10:00:00Z", now)).toBe("Closed");
  });

  it("uses hours below one day", () => {
    expect(describeDeadline("2026-12-08T11:30:00Z", now)).toBe("Closes in 1 hour");
    expect(describeDeadline("2026-12-08T15:00:00Z", now)).toBe("Closes in 5 hours");
    expect(describeDeadline("2026-12-08T10:20:00Z", now)).toBe("Closes in less than an hour");
  });

  it("uses days from one day up", () => {
    expect(describeDeadline("2026-12-09T10:00:00Z", now)).toBe("Closes in 1 day");
    expect(describeDeadline("2026-12-13T10:00:00Z", now)).toBe("Closes in 5 days");
  });
});
