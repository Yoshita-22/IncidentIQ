import { describe, it, expect } from "vitest";
import {
  DEFAULT_FILTERS,
  parseFilters,
  filtersToParams,
  filterAndSortIncidents,
} from "./incidentFilters.js";

const incidents = [
  {
    id: "i1",
    title: "Payment API returning 500",
    severity: "High",
    status: "Open",
    assignee: { id: "e1", name: "Rahul" },
    createdAt: "2026-12-19T08:00:00.000Z",
  },
  {
    id: "i2",
    title: "Checkout timeout",
    severity: "Medium",
    status: "Open",
    assignee: null,
    createdAt: "2026-12-19T10:00:00.000Z",
  },
  {
    id: "i3",
    title: "Order 404",
    severity: "Low",
    status: "Resolved",
    assignee: { id: "e1", name: "Rahul" },
    createdAt: "2026-12-18T08:00:00.000Z",
  },
  {
    id: "i4",
    title: "Payment retry failed",
    severity: "Critical",
    status: "Open",
    assignee: { id: "e2", name: "Priya" },
    createdAt: "2026-12-19T09:00:00.000Z",
  },
];

describe("parseFilters", () => {
  it("keeps valid params and drops bogus enum values", () => {
    expect(
      parseFilters(
        new URLSearchParams(
          "q=pay&status=Bogus&severity=High&sort=oldest&assignee=e1"
        )
      )
    ).toEqual({
      q: "pay",
      status: "",
      severity: "High",
      assignee: "e1",
      sort: "oldest",
    });
  });

  it("falls back to defaults for unknown sort and empty params", () => {
    expect(parseFilters(new URLSearchParams("sort=nope"))).toEqual(
      DEFAULT_FILTERS
    );
    expect(parseFilters(new URLSearchParams(""))).toEqual(DEFAULT_FILTERS);
  });
});

describe("filtersToParams", () => {
  it("omits empty and default values", () => {
    expect(
      filtersToParams({
        q: "",
        status: "Open",
        severity: "",
        assignee: "",
        sort: "newest",
      })
    ).toEqual({ status: "Open" });
    expect(
      filtersToParams({
        q: "pay",
        status: "",
        severity: "",
        assignee: "",
        sort: "oldest",
      })
    ).toEqual({ q: "pay", sort: "oldest" });
  });
});

describe("filterAndSortIncidents", () => {
  const titles = (filters) =>
    filterAndSortIncidents(incidents, { ...DEFAULT_FILTERS, ...filters }).map(
      (i) => i.title
    );

  it("filters by title, status, severity and assignee", () => {
    expect(titles({ q: "payment" })).toEqual([
      "Payment retry failed",
      "Payment API returning 500",
    ]);
    expect(titles({ status: "Open" })).toHaveLength(3);
    expect(titles({ severity: "Low" })).toEqual(["Order 404"]);
    expect(titles({ assignee: "e1" })).toEqual([
      "Payment API returning 500",
      "Order 404",
    ]);
  });

  it("sorts newest, oldest and by severity then recency", () => {
    expect(titles({ sort: "newest" })[0]).toBe("Checkout timeout");
    expect(titles({ sort: "oldest" })[0]).toBe("Order 404");
    expect(titles({ sort: "severity" })).toEqual([
      "Payment retry failed",
      "Payment API returning 500",
      "Checkout timeout",
      "Order 404",
    ]);
  });

  it("does not mutate the input array", () => {
    const copy = [...incidents];
    filterAndSortIncidents(incidents, { ...DEFAULT_FILTERS, sort: "oldest" });
    expect(incidents).toEqual(copy);
  });
});
