import { useEffect, useState } from "react";
import api from "./api";

const NAV = [
  ["hero", "Home"],
  ["about", "About"],
  ["features", "Features"],
  ["status", "Status"],
];

const FEATURES = [
  {
    icon: "bi-camera",
    tone: "blue",
    title: "OCR Assessment",
    text: "Automated checking and scoring of scanned answer sheets for quizzes.",
  },
  {
    icon: "bi-terminal",
    tone: "indigo",
    title: "Agentic Console",
    text: "An AI-powered console that helps teachers work through assessment tasks.",
  },
  {
    icon: "bi-journal-text",
    tone: "purple",
    title: "AI Learning Plans",
    text: "AI-assisted learning plan generation based on student performance.",
  },
  {
    icon: "bi-graph-up-arrow",
    tone: "green",
    title: "Retention Analytics",
    text: "Insights on student retention to support early, informed intervention.",
  },
];

const HIGHLIGHTS = [
  ["Role-based access", "Separate access for each type of user"],
  ["Mobile view compatible", "Works on any screen size"],
  ["Automated workflow", "Less manual checking and encoding"],
];

function useBackendStatus() {
  const [status, setStatus] = useState("checking");
  useEffect(() => {
    api
      .get("/health")
      .then(() => setStatus("online"))
      .catch(() => setStatus("offline"));
  }, []);
  return status;
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const status = useBackendStatus();

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      {/* Navigation */}
      <nav className="nav glass" aria-label="Main navigation">
        <div className="container nav-row">
          <a href="#hero" className="brand" aria-label="AGORA Home">
            <span className="brand-mark">A</span>
            <span className="brand-name">AGORA</span>
          </a>

          <div className="nav-links">
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="nav-link">
                {label}
              </a>
            ))}
            <a href="/login" className="nav-link nav-login">
              Login
            </a>
          </div>

          <button
            type="button"
            className="menu-btn"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <i className={`bi ${menuOpen ? "bi-x" : "bi-list"}`} aria-hidden="true" />
          </button>
        </div>

        {menuOpen && (
          <div className="container mobile-nav">
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="mobile-link" onClick={() => setMenuOpen(false)}>
                {label}
              </a>
            ))}
            <a href="/login" className="mobile-link" onClick={() => setMenuOpen(false)}>
              Login
            </a>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section id="hero" className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="pill">
              <i className="bi bi-mortarboard" />
              <span>ACTS Computer College - BSCS Thesis 2026</span>
            </div>
            <h1>
              OCR-Based Automated Assessment and Agentic Console -{" "}
              <span className="text-primary">AGORA</span>
            </h1>
            <p className="lead">
              A system for quiz automation, AI-assisted learning plan generation, and student
              retention analytics.
            </p>
            <div className="btn-row">
              <a href="#features" className="btn btn-primary">
                Explore Features <i className="bi bi-arrow-right" />
              </a>
              <a href="#status" className="btn btn-outline">
                Check Status
              </a>
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="hero-orb">
              <span>A</span>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="section section-white bordered">
        <div className="container about-grid">
          <div>
            <h2>What is AGORA?</h2>
            <p className="body-text">
              AGORA combines OCR-based scoring of answer sheets with an agentic console and
              analytics, so teachers spend less time checking papers and more time acting on what
              the results show.
            </p>
            <p className="body-text">
              This is a placeholder landing page. Its job right now is simple: confirm that the
              AGORA frontend and backend are set up and talking to each other.
            </p>
            <a href="#features" className="btn btn-primary">
              Explore Features <i className="bi bi-arrow-right" />
            </a>
          </div>

          <ul className="highlights">
            {HIGHLIGHTS.map(([title, text]) => (
              <li key={title}>
                <span className="check">
                  <i className="bi bi-check2" />
                </span>
                <div>
                  <h4>{title}</h4>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="section section-gray">
        <div className="container">
          <div className="section-head">
            <h2>What the System Has to Offer</h2>
            <p>The core modules AGORA is being built around.</p>
          </div>
          <div className="card-grid">
            {FEATURES.map((f) => (
              <div key={f.title} className="card-modern">
                <div className={`icon-box tone-${f.tone}`}>
                  <i className={`bi ${f.icon}`} />
                </div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Status */}
      <section id="status" className="section section-white">
        <div className="container status-wrap">
          <div className="section-head">
            <h2>Setup Status</h2>
            <p>If both rows below are green, your local setup is working.</p>
          </div>

          <div className="status-card">
            <div className="status-row">
              <span>
                <i className="bi bi-window" /> Frontend
              </span>
              <b className="ok">
                <i className="bi bi-check-circle-fill" /> running
              </b>
            </div>
            <div className="status-row">
              <span>
                <i className="bi bi-hdd-network" /> Backend
              </span>
              <b className={status === "online" ? "ok" : status === "offline" ? "error" : "muted"}>
                <i
                  className={`bi ${status === "online"
                      ? "bi-check-circle-fill"
                      : status === "offline"
                        ? "bi-x-circle-fill"
                        : "bi-hourglass-split"
                    }`}
                />{" "}
                {status}
              </b>
            </div>
            {status === "offline" && (
              <p className="hint">
                Start the backend: <code>uvicorn app.main:app --reload</code> (in the backend
                folder)
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <a href="#hero" className="brand brand-light" aria-label="AGORA Home">
              <span className="brand-mark brand-mark-light">A</span>
              <span className="brand-name">AGORA</span>
            </a>
            <p className="footer-text">
              OCR-Based Automated Assessment and Agentic Console for Quiz Automation, AI-Assisted
              Learning Plan Generation, and Student Retention Analytics.
            </p>
          </div>
          <div>
            <h4>System</h4>
            <ul>
              {NAV.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`}>
                    <i className="bi bi-chevron-right" /> {label}
                  </a>
                </li>
              ))}
              <li>
                <a href="/login">
                  <i className="bi bi-chevron-right" /> Login
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>
            &copy; Copyright <strong>AGORA</strong>. All Rights Reserved
          </span>
          <span>ACTS Computer College - BSCS Thesis, 2026</span>
        </div>
      </footer>

      <a href="#hero" className="back-to-top" aria-label="Back to top">
        <i className="bi bi-arrow-up" />
      </a>
    </>
  );
}