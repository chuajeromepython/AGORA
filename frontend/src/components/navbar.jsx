import React, { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import logo from "../../assets/static_images/AGORA_LOGO.png";

const links = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Features", to: "/features" },
  { label: "Content", to: "/content" },
  { label: "Team", to: "/team" },
  { label: "Contact", to: "/contact" },
];

function ArrowIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 11 11 3M5 3h6v6"
        stroke="#B6F069"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors hover:text-green-700 ${
      isActive ? "text-green-700" : "text-black"
    }`;

  const requestClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors hover:text-green-700 ${
      isActive ? "text-green-700" : "text-lime-500"
    }`;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/95 backdrop-blur">
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
        aria-label="Main navigation"
      >
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2"
          onClick={() => setOpen(false)}
        >
          <img src={logo} alt="AGORA logo" className="h-9 w-auto" />
          <span className="text-base font-bold tracking-tight text-black">
            AGORA
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === "/"} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
          <NavLink to="/request-access" className={requestClass}>
            Request Access
          </NavLink>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-md bg-green px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-black-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2"
          >
            Login
            <ArrowIcon />
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-black hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
            {open ? (
              <path d="M5 5l12 12M17 5 5 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M3 6h16M3 11h16M3 16h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div id="mobile-menu" className="border-t border-gray-100 bg-white md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3 sm:px-6">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm font-semibold hover:bg-gray-50 ${
                    isActive ? "text-green-700" : "text-black"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
            <NavLink
              to="/request-access"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-semibold text-lime-600 hover:bg-gray-50"
            >
              Request Access
            </NavLink>
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-md bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-900"
            >
              Login
              <ArrowIcon />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}