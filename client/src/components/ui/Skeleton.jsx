import { cn } from "../../lib/cn.js";

export function Skeleton({ className }) {
  return (
    <div
      className={cn("animate-pulse rounded-lg bg-slate-200", className)}
      aria-hidden="true"
    />
  );
}

export default Skeleton;
