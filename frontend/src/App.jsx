import { useEffect, useState } from "react";
import api from "./api";

function Login({ onLogin }) {
  const [email, setEmail] = useState("teacher@agora.dev");
  const [password, setPassword] = useState("agora123");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("agora_token", data.access_token);
      onLogin(data.user);
    } catch {
      setError("Invalid email or password");
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>Sign in</h2>
      <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
      {error && <p className="error">{error}</p>}
      <button type="submit">Log in</button>
    </form>
  );
}

function Dashboard({ user, onLogout }) {
  return (
    <div className="card">
      <h2>Welcome, {user.full_name}</h2>
      <p>Role: <b>{user.role}</b></p>
      <p>Modules (Console, NoteBook, E-Class Record...) will be built from here.</p>
      <button onClick={onLogout}>Log out</button>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [apiStatus, setApiStatus] = useState("checking...");

  useEffect(() => {
    api.get("/health").then(() => setApiStatus("online")).catch(() => setApiStatus("offline"));
    if (localStorage.getItem("agora_token")) {
      api.get("/auth/me").then((r) => setUser(r.data)).catch(() => localStorage.removeItem("agora_token"));
    }
  }, []);

  function logout() {
    localStorage.removeItem("agora_token");
    setUser(null);
  }

  return (
    <main>
      <h1>AGORA</h1>
      <p className="muted">Backend: {apiStatus}</p>
      {user ? <Dashboard user={user} onLogout={logout} /> : <Login onLogin={setUser} />}
    </main>
  );
}
