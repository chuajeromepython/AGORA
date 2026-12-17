import React, { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";

import loginAnimation from "../../assets/animations/Login Animation web version.svg";
import googleLogo from "../../assets/static_images/Google_LOGO.png";

import { useAuth } from "../auth/authContext";
import { loginWithGoogle, loginWithPassword } from "../auth/authAPI";
import { getRoleHome } from "../auth/Roles";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

const underlineInput =
  "w-full border-0 border-b border-black bg-transparent px-0 py-2 text-sm text-black placeholder:text-gray-400 focus:border-b-2 focus:border-green-800 focus:outline-none focus:ring-0";

const googleButtonClass =
  "mt-4 inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 disabled:cursor-not-allowed disabled:opacity-60";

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
    <main className="flex min-h-screen flex-col bg-white text-black">
      <div className="mx-auto w-full max-w-5xl flex-1 px-5 py-6 sm:px-8">
        {/* Back link */}
        <Link
          to="/"
          className="inline-flex items-center gap-3 text-xs font-medium text-green-800 hover:text-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-green-900 text-white">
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

        <div className="mt-8 grid items-center gap-10 md:mt-12 md:grid-cols-2">
          {/* Illustration */}
          <div className="order-2 flex justify-center md:order-1">
            <img
              src={loginAnimation}
              alt="Illustration of a teacher working beside a calendar and timer"
              className="w-full max-w-xs md:max-w-md"
            />
          </div>

          {/* Form */}
          <div className="order-1 mx-auto w-full max-w-sm md:order-2">
            <h1 className="text-center text-xl font-bold">Sign In</h1>
            <p className="mt-1 text-center text-xs text-gray-600">
              For Super Administrators, School Administrators and Faculty Members.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              <div>
                <label htmlFor="email" className="block text-xs font-semibold">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className={underlineInput}
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-semibold">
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
                    className={`${underlineInput} pr-14`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-xs font-medium text-green-800 hover:text-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <div className="mt-3 text-right">
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-black hover:text-green-800 hover:underline"
                  >
                    Forgot Password
                  </Link>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-md bg-red-100 px-3 py-2 text-xs font-medium text-red-800"
                >
                  {error}
                </p>
              )}

              <div className="flex justify-center">
                <button
                  type="submit"
                  disabled={submitting || googleLoading}
                  className="rounded-md bg-green-900 px-10 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Signing in..." : "Submit"}
                </button>
              </div>
            </form>

            {/* Student Google sign-in */}
            <div className="mt-8 text-center">
              <p className="text-xs">Are you a student? Sign in using Google Account.</p>
              <GoogleButton
                disabled={submitting || googleLoading}
                onCode={handleGoogleCode}
                onError={() => setError("Google sign-in was cancelled or failed. Please try again.")}
                onNotConfigured={() => setError("Google sign-in is not set up yet.")}
              />
              {googleLoading && <p className="mt-2 text-xs text-gray-600">Signing in with Google...</p>}
            </div>
          </div>
        </div>
      </div>

      <p className="pb-6 text-center text-xs text-gray-800">
        &copy;{new Date().getFullYear()} AGORA. All rights reserved.
      </p>
    </main>
  );
}