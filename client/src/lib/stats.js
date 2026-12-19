import { SEVERITIES } from "./constants.js";

export function computeStats(incidents = []) {
  const severityCounts = Object.fromEntries(SEVERITIES.map((s) => [s, 0]));
  let open = 0;
  let investigating = 0;
  let resolved = 0;
  const durations = [];

  for (const incident of incidents) {
    if (severityCounts[incident.severity] !== undefined) {
      severityCounts[incident.severity] += 1;
    }
    if (incident.status === "Open") open += 1;
    else if (incident.status === "Investigating") investigating += 1;
    else if (incident.status === "Resolved") {
      resolved += 1;
      if (incident.resolvedAt && incident.createdAt) {
        const ms =
          Date.parse(incident.resolvedAt) - Date.parse(incident.createdAt);
        if (Number.isFinite(ms) && ms >= 0) durations.push(ms);
      }
    }
  }

  const total = incidents.length;
  const mttrMs =
    durations.length > 0
      ? durations.reduce((sum, ms) => sum + ms, 0) / durations.length
      : null;

  return {
    total,
    open,
    investigating,
    resolved,
    unresolved: open + investigating,
    severityCounts,
    mttrMs,
    resolvedPct: total ? Math.round((resolved / total) * 100) : 0,
  };
}
