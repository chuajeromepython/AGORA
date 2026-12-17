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
  "h-11 w-full rounded-lg border border-gray-300 bg-white px-3.5 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-green-800 focus:outline-none focus:ring-2 focus:ring-lime-400/60 disabled:cursor-not-allowed disabled:opacity-50";

const googleButtonClass =
  "mt-4 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-gray-300 bg-white transition-colors hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 disabled:cursor-not-allowed disabled:opacity-60";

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
      {/* Illustration panel */}
      <aside className="order-2 flex items-center justify-center bg-lime-50 px-6 py-10 lg:order-1 lg:py-0">
        <img
          src={loginAnimation}
          alt="Illustration of a teacher working beside a calendar and timer"
          className="w-full max-w-xs lg:max-w-md"
        />
      </aside>

      {/* Form */}
      <section className="order-1 flex justify-center px-5 py-8 sm:px-10 sm:py-12 lg:order-2">
        <div className="w-full max-w-lg">
          {/* Back link */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-green-900 hover:text-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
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
          <h1 className="mt-8 text-3xl font-bold tracking-tight text-black sm:text-4xl">
            Sign <span className="text-lime-500">In</span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-gray-600">
            For Super Administrators, School Administrators and Faculty Members.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-gray-900">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-gray-900">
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
                  className={`${inputClass} pr-14`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-green-900 hover:text-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <div className="mt-3 text-right">
                <Link
                  to="/forgot-password"
                  className="text-sm font-medium text-green-900 hover:text-green-700 hover:underline"
                >
                  Forgot Password
                </Link>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-100 px-3.5 py-2.5 text-sm font-medium text-red-800"
              >
                {error}
              </p>
            )}

            <div className="flex justify-center">
              <button
                type="submit"
                disabled={submitting || googleLoading}
                className="inline-flex items-center gap-3 rounded-lg bg-green-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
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
            </div>
          </form>

          {/* Student Google sign-in */}
          <div className="mt-8 border-t border-gray-200 pt-6 text-center">
            <p className="text-sm text-gray-600">Are you a student? Sign in using Google Account.</p>
            <GoogleButton
              disabled={submitting || googleLoading}
              onCode={handleGoogleCode}
              onError={() => setError("Google sign-in was cancelled or failed. Please try again.")}
              onNotConfigured={() => setError("Google sign-in is not set up yet.")}
            />
            {googleLoading && <p className="mt-2 text-xs text-gray-600">Signing in with Google...</p>}
          </div>

          <p className="mt-10 text-center text-xs text-gray-800">
            &copy;{new Date().getFullYear()} AGORA. All rights reserved.
          </p>
        </div>
      </section>
    </main>
  );
}