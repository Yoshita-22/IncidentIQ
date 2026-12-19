import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "../auth/AuthContext.jsx";
import { getErrorMessage } from "../api/client.js";
import { homePathFor } from "../auth/permissions.js";
import {
  DEMO_ACCOUNTS,
  DEMO_PASSWORD,
  SEVERITY_META,
  STATUS_META,
} from "../lib/constants.js";
import Button from "../components/ui/Button.jsx";
import Input from "../components/ui/Input.jsx";
import Field from "../components/ui/Field.jsx";

const roleBadgeClass = {
  Admin: SEVERITY_META.Critical.pillClass,
  "Team Lead": STATUS_META.Investigating.pillClass,
  Engineer: STATUS_META.Open.pillClass,
};

export default function LoginPage() {
  const { user, expired, login } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fromPath = location.state?.from?.pathname;

  if (user) {
    return <Navigate to={fromPath || homePathFor(user)} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(getErrorMessage(err, "Invalid email or password"));
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2">
          <span className="rounded-lg bg-indigo-600 p-1.5 text-white">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-xl font-semibold tracking-tight text-slate-900">
            IncidentIQ
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Sign in
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Use your team account to continue.
          </p>

          {expired && (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
              Session expired. Please sign in again.
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Field label="Email" htmlFor="email">
              <Input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@incidentiq.dev"
                required
              />
            </Field>
            <Field label="Password" htmlFor="password">
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                required
              />
            </Field>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              loading={submitting}
              className="w-full"
            >
              Sign in
            </Button>
          </form>

          <div className="mt-8 border-t border-slate-200 pt-6">
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-500">
              Demo accounts — click to fill
            </p>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => {
                    setEmail(account.email);
                    setPassword(DEMO_PASSWORD);
                    setError("");
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2 text-left transition hover:border-indigo-300 hover:bg-indigo-50/50"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-slate-800">
                      {account.name}
                    </span>
                    <span className="block truncate text-xs text-slate-500">
                      {account.email}
                    </span>
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                      roleBadgeClass[account.role] ?? "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {account.role}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
