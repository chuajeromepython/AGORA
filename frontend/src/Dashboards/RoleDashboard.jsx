import React, { useEffect, useState } from "react";
import logo from "../../assets/static_images/AGORA_LOGO.png";
import { useAuth } from "../auth/authContext";
import { apiFetch } from "../auth/authAPI";
import { ROLES, ROLE_LABELS } from "../auth/Roles";
import AccessRequests from "./AccessRequests";

// Placeholder tiles for what each role will get later.
const UPCOMING = {
  [ROLES.SUPER_ADMIN]: ["Colleges", "Accounts"],
  [ROLES.SCHOOL_ADMIN]: [
    "Academic Year & Semesters",
    "Departments & Programs",
    "Teachers & Students",
    "Classes",
  ],
  [ROLES.FACULTY]: [
    "E-Class Record",
    "Assessments",
    "ACTS NoteBook",
    "Agentic Console",
    "Retention Analytics",
  ],
  [ROLES.STUDENT]: ["My Classes", "Assessments", "Grades"],
};

function StatCard({ label, value, tone }) {
  return (
    <div
      className={`rounded-2xl border p-5 ${tone === "lime" ? "border-lime-400 bg-lime-200" : "border-gray-200 bg-white"
        }`}
    >
      <p className="text-3xl font-bold tracking-tight">{value ?? "—"}</p>
      <p className="mt-1 text-sm text-gray-700">{label}</p>
    </div>
  );
}

export default function RoleDashboard({ title }) {
  const { user, logout } = useAuth();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    apiFetch("/dashboard/summary")
      .then((data) => !cancelled && setSummary(data))
      .catch((err) => !cancelled && setError(err.message || "Could not load the dashboard."));
    return () => {
      cancelled = true;
    };
  }, []);

  const firstName = summary?.firstName || (user?.name || user?.email || "").split(" ")[0];
  const roleLabel = ROLE_LABELS[user?.role] || user?.role;

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      {/* Top bar */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <img src={logo} alt="AGORA" className="h-8 w-auto" />

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-tight">{user?.name || user?.email}</p>
              <p className="text-xs text-gray-600">{roleLabel}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Welcome */}
        <span className="inline-block rounded-md bg-lime-300 px-3 py-1 text-xs font-semibold text-green-900">
          {title}
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Welcome back, <span className="text-lime-500">{firstName}</span>
        </h1>
        {(summary?.college || summary?.semester) && (
          <p className="mt-2 text-sm text-gray-600">
            {[summary.college?.name, summary.semester].filter(Boolean).join(" · ")}
          </p>
        )}

        {error && (
          <p role="alert" className="mt-6 rounded-lg bg-red-100 px-3.5 py-2.5 text-sm font-medium text-red-800">
            {error}
          </p>
        )}

        {/* Numbers from the database */}
        <section className="mt-8">
          <h2 className="text-base font-bold">At a glance</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {summary
              ? summary.stats.map((s, i) => (
                <StatCard key={s.label} label={s.label} value={s.value} tone={i === 0 ? "lime" : "gray"} />
              ))
              : !error &&
              [0, 1, 2].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-2xl border border-gray-200 bg-white" />
              ))}
          </div>
        </section>

        {user?.role === ROLES.SUPER_ADMIN && <AccessRequests />}

        {/* Coming soon */}
        <section className="mt-10">
          <h2 className="text-base font-bold">Coming soon</h2>
          <p className="mt-1 text-sm text-gray-600">These sections are being built.</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(UPCOMING[user?.role] || []).map((name) => (
              <div
                key={name}
                className="flex items-center justify-between rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-4"
              >
                <span className="text-sm font-semibold">{name}</span>
                <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">Soon</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}