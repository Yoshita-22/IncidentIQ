export function ResolutionDonut({ resolved = 0, unresolved = 0 }) {
  const total = resolved + unresolved;
  const pct = total > 0 ? Math.round((resolved / total) * 100) : 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
      <svg
        viewBox="0 0 100 100"
        className="h-40 w-40 shrink-0"
        role="img"
        aria-label={`${pct}% resolved`}
      >
        <circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          strokeWidth="10"
          className="stroke-slate-200"
        />
        {pct > 0 && (
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            strokeWidth="10"
            pathLength="100"
            strokeDasharray={`${pct} ${100 - pct}`}
            transform="rotate(-90 50 50)"
            className="stroke-emerald-500"
          />
        )}
        <text
          x="50"
          y="50"
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-slate-900 text-2xl font-semibold"
        >
          {pct}%
        </text>
      </svg>

      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full bg-emerald-500"
            aria-hidden="true"
          />
          <span className="text-slate-700">Resolved {resolved}</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full bg-slate-300"
            aria-hidden="true"
          />
          <span className="text-slate-700">Unresolved {unresolved}</span>
        </div>
      </div>
    </div>
  );
}

export default ResolutionDonut;
