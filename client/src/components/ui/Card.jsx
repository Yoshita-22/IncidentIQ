import { cn } from "../../lib/cn.js";

export function Card({ className, children, ...rest }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm",
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export default Card;
