import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { homePathFor } from "../auth/permissions.js";

export default function NotFoundPage() {
  const { user } = useAuth();
  const home = homePathFor(user);

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
      <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
        404
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
        Page not found
      </h1>
      <p className="mt-2 max-w-sm text-sm text-slate-500">
        The page you are looking for does not exist or may have moved.
      </p>
      <Link
        to={home}
        className="mt-6 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500"
      >
        Go to home
      </Link>
    </div>
  );
}
