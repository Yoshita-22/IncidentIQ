import { describe, it, expect } from "vitest";
import { computeStats } from "./stats.js";

const HOUR = 3_600_000;
const at = (hours) => new Date(Date.parse("2026-12-19T12:00:00.000Z") + hours * HOUR).toISOString();

describe("computeStats", () => {
  it("computes counts, severity breakdown, MTTR and resolved percentage", () => {
    const incidents = [
      { id: "i1", status: "Open", severity: "High", createdAt: at(-10), resolvedAt: null },
      { id: "i2", status: "Investigating", severity: "Critical", createdAt: at(-8), resolvedAt: null },
      { id: "i3", status: "Resolved", severity: "Low", createdAt: at(-4), resolvedAt: at(-2) },
      { id: "i4", status: "Resolved", severity: "Medium", createdAt: at(-10), resolvedAt: at(-6) },
    ];
    expect(computeStats(incidents)).toEqual({
      total: 4,
      open: 1,
      investigating: 1,
      resolved: 2,
      unresolved: 2,
      severityCounts: { Critical: 1, High: 1, Medium: 1, Low: 1 },
      mttrMs: 3 * HOUR,
      resolvedPct: 50,
    });
  });

  it("handles zero incidents without NaN", () => {
    const stats = computeStats([]);
    expect(stats.total).toBe(0);
    expect(stats.mttrMs).toBeNull();
    expect(stats.resolvedPct).toBe(0);
    expect(stats.severityCounts).toEqual({ Critical: 0, High: 0, Medium: 0, Low: 0 });
  });

  it("counts a resolved incident missing resolvedAt but excludes it from MTTR", () => {
    const stats = computeStats([
      { id: "i1", status: "Resolved", severity: "High", createdAt: at(-5), resolvedAt: null },
    ]);
    expect(stats.resolved).toBe(1);
    expect(stats.unresolved).toBe(0);
    expect(stats.mttrMs).toBeNull();
    expect(stats.resolvedPct).toBe(100);
  });
});
