import React from "react";
import { useAuth } from "../auth/AuthContext";
import { ROLE_LABELS } from "../auth/roles";

// Temporary placeholder. Replace each dashboard route in App.jsx
// with the real page when it is ready.
export default function RoleDashboard({ title }) {
  const { user, logout } = useAuth();

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-5">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-gray-50 p-8 text-center">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-3 text-sm text-gray-700">
          Signed in as <strong>{user?.name || user?.email}</strong>
        </p>
        <p className="mt-1 text-xs text-gray-600">{ROLE_LABELS[user?.role] || user?.role}</p>

        <button
          type="button"
          onClick={logout}
          className="mt-6 rounded-md bg-green-900 px-8 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2"
        >
          Log out
        </button>
      </div>
    </main>
  );
}