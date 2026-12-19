export function formatDuration(ms) {
  const total = Number.isFinite(ms) && ms > 0 ? ms : 0;
  if (total < 60_000) {
    const seconds = Math.floor(total / 1000);
    return seconds === 0 ? "0m" : `${seconds}s`;
  }

  const minutes = Math.floor(total / 60_000);
  if (minutes < 60) return `${minutes}m`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    const remMinutes = minutes % 60;
    return remMinutes > 0 ? `${hours}h ${remMinutes}m` : `${hours}h`;
  }

  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return remHours > 0 ? `${days}d ${remHours}h` : `${days}d`;
}

export function formatRelativeTime(iso, now = Date.now()) {
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return "just now";
  const diff = now - then;
  if (diff < 60_000) return "just now";

  const minutes = Math.floor(diff / 60_000);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  return `${Math.floor(hours / 24)}d ago`;
}

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function formatDateTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return dateTimeFormatter.format(date);
}

export function initials(name) {
  const parts = String(name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatAge(createdAt, status, resolvedAt, now = Date.now()) {
  const start = Date.parse(createdAt);
  if (Number.isNaN(start)) return status === "Resolved" ? "Resolved" : "Open";

  if (status === "Resolved" && resolvedAt) {
    const end = Date.parse(resolvedAt);
    if (!Number.isNaN(end)) {
      return `Resolved in ${formatDuration(Math.max(0, end - start))}`;
    }
  }

  return `Open for ${formatDuration(Math.max(0, now - start))}`;
}
