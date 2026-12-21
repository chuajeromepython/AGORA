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

/*
  Nav link animation
  - Hover: the link lifts a little and a green underline slides in from the left.
  - Click: the link presses down (shrinks) and the underline turns dark green.
  - Current page: the underline stays visible.
  "!" keeps the colors even if a global stylesheet sets a color on links.
*/
const navLinkBase =
  "relative inline-block pb-1 text-sm font-semibold " +
  "transition-[transform,color] duration-200 ease-out " +
  "hover:-translate-y-0.5 active:translate-y-0 active:scale-95 " +
  "after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:origin-left " +
  "after:rounded-full after:bg-lime-500 after:transition-[transform,background-color] after:duration-300 after:ease-out " +
  "active:after:bg-green-800 " +
  "motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 motion-reduce:after:transition-none";

const underline = (isActive) =>
  isActive ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100";

/*
  Login button colors
  - Static:  dark green
  - Hover:   brighter green, lifts slightly
  - Clicked: deepest green, presses down
*/
const loginButton =
  "group inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold shadow-sm " +
  "bg-green-900 hover:bg-green-700 active:bg-green-950 " +
  "transition-[transform,background-color,box-shadow] duration-200 ease-out " +
  "hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-95 active:shadow-none " +
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 " +
  "motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100";

function ArrowIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-active:translate-x-1 group-active:-translate-y-1 motion-reduce:transform-none"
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
    `${navLinkBase} ${underline(isActive)} hover:!text-green-700 active:!text-green-900 ${
      isActive ? "!text-green-700" : "!text-black"
    }`;

  const requestClass = ({ isActive }) =>
    `${navLinkBase} ${underline(isActive)} hover:!text-green-700 active:!text-green-900 ${
      isActive ? "!text-green-700" : "!text-lime-500"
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
          <Link to="/login" className={loginButton}>
            {/* The label sits in its own span so a global link color can't turn it dark */}
            <span className="text-white">Login</span>
            <ArrowIcon />
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-black transition-transform duration-150 hover:bg-gray-100 active:scale-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 md:hidden"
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
                  `rounded-md px-3 py-2 text-sm font-semibold transition-all duration-150 hover:translate-x-1 hover:bg-lime-50 active:scale-[0.98] active:bg-lime-100 ${
                    isActive ? "!text-green-700" : "!text-black"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
            <NavLink
              to="/request-access"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-semibold !text-lime-600 transition-all duration-150 hover:translate-x-1 hover:bg-lime-50 active:scale-[0.98] active:bg-lime-100"
            >
              Request Access
            </NavLink>
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="group mt-2 inline-flex items-center justify-center gap-2 rounded-md bg-green-900 px-4 py-2.5 text-sm font-semibold shadow-sm transition-all duration-200 hover:bg-green-700 active:scale-[0.98] active:bg-green-950"
            >
              <span className="text-white">Login</span>
              <ArrowIcon />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}