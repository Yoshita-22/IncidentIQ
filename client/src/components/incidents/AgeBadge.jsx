import { formatAge } from "../../lib/format.js";

export function AgeBadge({ status, createdAt, resolvedAt, now }) {
  const text = formatAge(createdAt, status, resolvedAt, now);
  if (status === "Resolved") {
    return (
      <span className="whitespace-nowrap text-xs text-slate-500">{text}</span>
    );
  }
  return (
    <span className="inline-flex whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
      {text}
    </span>
  );
}

export default AgeBadge;
