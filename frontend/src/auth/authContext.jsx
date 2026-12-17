import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  TOKEN_KEY,
  clearToken,
  decodeJwt,
  getStoredToken,
  isTokenExpired,
  setUnauthorizedHandler,
  storeToken,
} from "./authAPI";

const AuthContext = createContext(null);

const MAX_TIMEOUT = 2 ** 31 - 1;

function userFromToken(token) {
  const payload = decodeJwt(token);
  if (!payload || isTokenExpired(payload)) return null;
  return {
    id: payload.sub,
    email: payload.email,
    name: payload.name,
    role: payload.role,
    exp: payload.exp,
  };
}

function loadSession() {
  const token = getStoredToken();
  if (!token) return { token: null, user: null };

  const user = userFromToken(token);
  if (!user) {
    clearToken();
    return { token: null, user: null };
  }
  return { token, user };
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession);

  const logout = useCallback(() => {
    clearToken();
    setSession({ token: null, user: null });
  }, []);

  // Saves the JWT returned by the backend and returns the user inside it.
  const login = useCallback((token) => {
    const user = userFromToken(token);
    if (!user) throw new Error("The server returned an invalid or expired session.");
    storeToken(token);
    setSession({ token, user });
    return user;
  }, []);

  // Any 401 from an authenticated request signs the user out.
  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  // Sign out automatically when the token expires.
  useEffect(() => {
    if (!session.user) return undefined;
    const ms = Math.min(session.user.exp * 1000 - Date.now(), MAX_TIMEOUT);
    const id = setTimeout(logout, Math.max(ms, 0));
    return () => clearTimeout(id);
  }, [session.user, logout]);

  // Keep several tabs in sync when one signs in or out.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === TOKEN_KEY || e.key === null) setSession(loadSession());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const value = useMemo(
    () => ({
      user: session.user,
      token: session.token,
      isAuthenticated: Boolean(session.user),
      login,
      logout,
    }),
    [session, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}