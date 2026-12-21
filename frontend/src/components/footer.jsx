import React from "react";
import { Link } from "react-router-dom";
import logo from "../../assets/static_images/AGORA_LOGO.png";

const footerLinks = [
  { label: "About", to: "/about" },
  { label: "Features", to: "/features" },
  { label: "Content", to: "/content" },
  { label: "Team", to: "/team" },
  { label: "Contact", to: "/contact" },
  { label: "Request Access", to: "/request-access" },
];

// Slide-in underline on hover, small press effect on click.
// "!" keeps the colors even if a global stylesheet sets a color on links.
const footerLink =
  "relative inline-block pb-1 text-sm font-semibold !text-white " +
  "transition-[transform,color] duration-200 ease-out " +
  "hover:-translate-y-0.5 hover:!text-lime-300 active:translate-y-0 active:scale-95 " +
  "after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:origin-left " +
  "after:scale-x-0 after:rounded-full after:bg-lime-300 after:transition-transform after:duration-300 " +
  "hover:after:scale-x-100 " +
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-300 focus-visible:ring-offset-2 focus-visible:ring-offset-green-900 " +
  "motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 motion-reduce:after:transition-none";

export default function Footer() {
  return (
    <footer className="rounded-t-3xl bg-green-900 text-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-8 px-4 py-12 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex flex-col items-center gap-3 text-center">
          <Link
            to="/"
            className="flex items-center gap-2.5 transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-300"
          >
            <img src={logo} alt="AGORA logo" className="h-10 w-auto" />
            <span className="text-xl font-bold tracking-tight text-white">
              AGORA
            </span>
          </Link>
          <p className="max-w-md text-sm leading-relaxed text-green-100">
            Assess smarter. Teach faster. Support every student.
          </p>
        </div>

        {/* Links */}
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3"
        >
          {footerLinks.map((l) => (
            <Link key={l.to} to={l.to} className={footerLink}>
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Copyright */}
        <p className="text-center text-xs text-green-200">
          &copy; {new Date().getFullYear()} AGORA. All rights reserved.
        </p>
      </div>
    </footer>
  );
}