import { useEffect, useState } from "react";
import api from "./api";

export default function App() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    api
      .get("/health")
      .then(() => setStatus("online"))
      .catch(() => setStatus("offline"));
  }, []);

  return (
    <main>
      <h1>AGORA</h1>
      <div className="card">
        <p>
          Frontend: <b className="ok">running</b>
        </p>
        <p>
          Backend:{" "}
          <b className={status === "online" ? "ok" : status === "offline" ? "error" : "muted"}>
            {status}
          </b>
        </p>
        {status === "offline" && (
          <p className="muted">
            Start the backend: <code>uvicorn app.main:app --reload</code> (in the backend folder)
          </p>
        )}
      </div>
    </main>
  );
}