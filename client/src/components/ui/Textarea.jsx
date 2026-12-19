import { cn } from "../../lib/cn.js";

export function Textarea({ className, ...rest }) {
  return (
    <textarea
      className={cn(
        "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 aria-[invalid=true]:border-red-500",
        className
      )}
      {...rest}
    />
  );
}

export default Textarea;
