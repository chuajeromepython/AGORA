import React from "react";
import { Link } from "react-router-dom";

const footerLinks = [
  { label: "About", to: "/about" },
  { label: "Features", to: "/features" },
  { label: "Content", to: "/content" },
  { label: "Team", to: "/team" },
  { label: "Contact", to: "/contact" },
  { label: "Request Access", to: "/request-access" },
];

export default function Footer() {
  return (
    <footer className="bg-green-900 text-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3"
        >
          {footerLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="text-sm font-semibold transition-colors hover:text-lime-300"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <p className="mt-6 border-t border-green-700 pt-5 text-center text-xs text-green-100">
          &copy; {new Date().getFullYear()} AGORA. All rights reserved.
        </p>
      </div>
    </footer>
  );
}