const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

export const TOKEN_KEY = "agora_access_token";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

/* ---------- Token storage ---------- */

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function storeToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* storage unavailable: the session will last until the page is closed */
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

/* ---------- JWT helpers ---------- */

// Reads the payload for display and routing only. The browser cannot verify the
// signature, so the backend must enforce roles on every request.
export function decodeJwt(token) {
  try {
    const part = token.split(".")[1];
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const json = decodeURIComponent(
      atob(padded)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function isTokenExpired(payload, skewSeconds = 10) {
  if (!payload || !payload.exp) return true;
  return payload.exp * 1000 <= Date.now() + skewSeconds * 1000;
}

/* ---------- Requests ---------- */

let unauthorizedHandler = null;

// AuthContext registers its logout function here, so any 401 on an
// authenticated request signs the user out.
export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

async function request(path, { method = "GET", body, auth = false, headers = {} } = {}) {
  const finalHeaders = { "Content-Type": "application/json", ...headers };

  if (auth) {
    const token = getStoredToken();
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers: finalHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Cannot reach the server. Check your connection and try again.", 0);
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* response had no JSON body */
  }

  if (!res.ok) {
    if (res.status === 401 && auth && unauthorizedHandler) unauthorizedHandler();
    const detail = data?.detail;
    const message =
      typeof detail === "string" ? detail : "Something went wrong. Please try again.";
    throw new ApiError(message, res.status);
  }

  return data;
}

// Use this for every call that needs a signed-in user. It attaches the JWT.
// Example: const classes = await apiFetch("/faculty/classes");
export const apiFetch = (path, options = {}) => request(path, { ...options, auth: true });

/* ---------- Auth endpoints ---------- */

// Super Administrator, School Administrator and Faculty Member.
export const loginWithPassword = (email, password) =>
  request("/auth/login", { method: "POST", body: { email, password } });

// Students. `code` is the authorization code returned by Google.
export const loginWithGoogle = (code) =>
  request("/auth/google", { method: "POST", body: { code } });