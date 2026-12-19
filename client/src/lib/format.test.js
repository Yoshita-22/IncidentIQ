import { describe, it, expect } from "vitest";
import {
  formatDuration,
  formatRelativeTime,
  formatDateTime,
  initials,
  formatAge,
} from "./format.js";

describe("format helpers", () => {
  it("formats durations across seconds, minutes, hours and days", () => {
    expect(formatDuration(25 * 60_000)).toBe("25m");
    expect(formatDuration(2 * 3_600_000 + 15 * 60_000)).toBe("2h 15m");
    expect(formatDuration(2 * 86_400_000 + 2 * 3_600_000)).toBe("2d 2h");
    expect(formatDuration(0)).toBe("0m");
    expect(formatDuration(3 * 3_600_000)).toBe("3h");
    expect(formatDuration(45_000)).toBe("45s");
  });

  it("formats relative times", () => {
    const now = Date.parse("2026-12-19T12:00:00.000Z");
    const ago = (ms) => new Date(now - ms).toISOString();
    expect(formatRelativeTime(ago(10_000), now)).toBe("just now");
    expect(formatRelativeTime(ago(5 * 60_000), now)).toBe("5m ago");
    expect(formatRelativeTime(ago(3 * 3_600_000), now)).toBe("3h ago");
    expect(formatRelativeTime(ago(2 * 86_400_000), now)).toBe("2d ago");
  });

  it("formats date-times and produces initials", () => {
    expect(formatDateTime("2026-12-19T08:00:00.000Z")).toEqual(expect.any(String));
    expect(formatDateTime("2026-12-19T08:00:00.000Z")).not.toBe("");
    expect(initials("Rahul Mehta")).toBe("RM");
    expect(initials("Asha")).toBe("A");
  });

  it("formats incident ages for open and resolved incidents", () => {
    const now = Date.parse("2026-12-19T12:00:00.000Z");
    const created = new Date(now - 3 * 3_600_000).toISOString();
    expect(formatAge(created, "Open", null, now)).toBe("Open for 3h");
    const resolved = new Date(now - 1 * 3_600_000).toISOString();
    expect(formatAge(created, "Resolved", resolved, now)).toBe("Resolved in 2h");
    expect(formatAge(created, "Resolved", null, now)).toBe("Open for 3h");
  });
});
