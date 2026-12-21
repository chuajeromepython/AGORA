import React, { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";

import loginAnimation from "../../assets/animations/Login Animation web version.svg";
import googleLogo from "../../assets/static_images/Google_LOGO.png";

import { useAuth } from "../auth/authContext";
import { loginWithGoogle, loginWithPassword } from "../auth/authAPI";
import { getRoleHome } from "../auth/Roles";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

const inputClass =
  "h-12 w-full rounded-xl border border-gray-300 bg-white px-4 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm transition focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-lime-400/60 disabled:cursor-not-allowed disabled:opacity-50";

const labelClass = "text-sm font-semibold text-gray-900";

const googleButtonClass =
  "inline-flex h-12 w-12 items-center justify-center rounded-full border border-gray-300 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 active:translate-y-0 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60";

function GoogleButtonView({ onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label="Sign in with Google"
      className={googleButtonClass}
    >
      <img src={googleLogo} alt="" className="h-7 w-7 object-contain" />
    </button>
  );
}

// Calls the Google hook, so it is only rendered when a client ID is set.
function ConfiguredGoogleButton({ disabled, onCode, onError }) {
  const start = useGoogleLogin({
    flow: "auth-code",
    onSuccess: ({ code }) => onCode(code),
    onError,
  });
  return <GoogleButtonView onClick={() => start()} disabled={disabled} />;
}

function GoogleButton({ disabled, onCode, onError, onNotConfigured }) {
  if (!GOOGLE_CLIENT_ID) {
    return <GoogleButtonView onClick={onNotConfigured} disabled={disabled} />;
  }
  return <ConfiguredGoogleButton disabled={disabled} onCode={onCode} onError={onError} />;
}

export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  // Students sign in with Google. The backend exchanges the code, checks that the
  // student account exists (no public sign-up) and returns the same kind of JWT.
  const handleGoogleCode = async (code) => {
    setError("");
    setGoogleLoading(true);
    try {
      const data = await loginWithGoogle(code);
      login(data.access_token);
    } catch (err) {
      setError(err.message || "Google sign-in failed. Please try again.");
    } finally {
      setGoogleLoading(false);
    }
  };

  // Already signed in (or just signed in): go to the page for their role.
  if (user) {
    const home = getRoleHome(user.role);
    const from = location.state?.from;
    const target = from && from.startsWith(home) ? from : home;
    return <Navigate to={target} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setSubmitting(true);
      const data = await loginWithPassword(email.trim(), password);
      login(data.access_token);
    } catch (err) {
      setError(err.message || "Incorrect email or password. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col bg-white text-gray-900 lg:grid lg:grid-cols-2">
      {/* Light green panel with the animation */}
      <aside className="order-2 flex flex-col items-center justify-center gap-8 bg-lime-50 px-6 py-12 lg:order-1 lg:py-0">
        <div className="flex h-64 w-full max-w-md items-center justify-center sm:h-80 lg:h-104">
          <img
            src={loginAnimation}
            alt="Illustration of a teacher working beside a calendar and timer"
            className="h-full w-full object-contain"
          />
        </div>

        <div className="flex flex-col items-center gap-2 text-center">
          <p className="text-xl font-semibold text-green-900">
            Welcome back to AGORA
          </p>
          <p className="max-w-xs text-sm leading-relaxed text-gray-700">
            Assess smarter. Teach faster. Support every student.
          </p>
        </div>
      </aside>

      {/* Form */}
      <section className="order-1 flex items-center justify-center px-5 py-10 sm:px-10 sm:py-12 lg:order-2">
        <div className="flex w-full max-w-md flex-col gap-8">
          {/* Back link */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 self-start text-sm font-medium text-green-900! transition-colors hover:text-green-700! focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime-300 text-green-900">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M13 8H3m0 0 4-4M3 8l4 4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            Back to Home Page
          </Link>

          {/* Heading */}
          <header className="flex flex-col gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-black sm:text-4xl">
              Sign <span className="text-lime-500">In</span>
            </h1>
            <p className="text-sm leading-relaxed text-gray-600">
              For Super Administrators, School Administrators and Faculty Members.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className={labelClass}>
                Email Address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@school.edu.ph"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className={labelClass}>
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className={`${inputClass} pr-16`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-green-900 transition-colors hover:text-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <div className="flex justify-end pt-1">
                <Link
                  to="/forgot-password"
                  className="text-sm font-medium text-green-900! transition-colors hover:text-green-700! hover:underline"
                >
                  Forgot Password
                </Link>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-red-100 px-4 py-3 text-sm font-medium text-red-800"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || googleLoading}
              className="inline-flex w-full items-center justify-center gap-3 rounded-xl bg-green-900 px-6 py-3.5 text-sm font-semibold text-white! shadow-sm transition-all hover:-translate-y-0.5 hover:bg-green-800 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 active:translate-y-0 active:scale-[0.98] active:bg-green-950 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Login"}
              <span
                className="flex h-6 w-6 items-center justify-center rounded-full bg-lime-300"
                aria-hidden="true"
              >
                <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
                  <path
                    d="M3 11 11 3M5 3h6v6"
                    stroke="#14532d"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>
          </form>

          {/* Student Google sign-in */}
          <div className="flex flex-col items-center gap-4 rounded-2xl bg-lime-50 p-6 text-center">
            <p className="text-sm text-gray-700">
              Are you a student? Sign in using Google Account.
            </p>
            <GoogleButton
              disabled={submitting || googleLoading}
              onCode={handleGoogleCode}
              onError={() => setError("Google sign-in was cancelled or failed. Please try again.")}
              onNotConfigured={() => setError("Google sign-in is not set up yet.")}
            />
            {googleLoading && (
              <p className="text-xs text-gray-600">Signing in with Google...</p>
            )}
          </div>

          <p className="text-center text-xs text-gray-600">
            &copy;{new Date().getFullYear()} AGORA. All rights reserved.
          </p>
        </div>
      </section>
    </main>
  );
}