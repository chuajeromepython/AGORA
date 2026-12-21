import React, { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

// Animation shown in the green box
import contactAnimation from "../../assets/animations/ContactAnimation.svg";

const ROLES = ["Teacher", "Administrator", "Student", "Researcher", "Other"];
const SUBJECTS = ["Demo Request", "Feedback", "Collaboration", "API Access", "Other"];
const MESSAGE_MAX = 2000;

// Heading and sub-heading. Edit the text here.
const headings = {
  // Contact section on the Home page
  home: {
    title: "Let’s Talk",
    lines: ["Have a question about AGORA?", "Send us a message."],
  },
  // The /contact page (rendered with the pageHeading option)
  page: {
    title: "Contact Us",
    lines: ["Interested in AGORA?", "Get in touch."],
  },
};

const initialForm = {
  fullName: "",
  email: "",
  role: "",
  institution: "",
  subject: "",
  message: "",
  website: "", // honeypot: hidden from people, bots fill it in
};

const inputClass =
  "h-11 w-full rounded-xl border border-lime-200 bg-white px-3.5 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm transition focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-lime-400/60 disabled:cursor-not-allowed disabled:opacity-50";

const labelClass = "text-sm font-semibold text-gray-900";

// "!" keeps the color even if a global stylesheet sets a color on links.
const greenLink =
  "font-medium !text-lime-500 underline-offset-2 transition-colors hover:!text-lime-600 hover:underline";

function BrandText({ text, asLink }) {
  return (
    <>
      {text.split(/(AGORA)/g).map((part, i) => {
        if (part !== "AGORA") return <React.Fragment key={i}>{part}</React.Fragment>;
        return asLink ? (
          <Link key={i} to="/" className={greenLink}>
            AGORA
          </Link>
        ) : (
          <span key={i} className="font-medium text-lime-500">
            AGORA
          </span>
        );
      })}
    </>
  );
}

function Field({ id, label, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children}
    </div>
  );
}

function ChevronDown() {
  return (
    <svg
      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m4 6 4 4 4-4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Contact form section.
 * - On the Home page it is a normal section (heading is an h2, anchor id="contact").
 * - On the /contact page pass `pageHeading` so the heading is the page's h1.
 */
export default function ContactSection({ pageHeading = false }) {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null); // { type: "success" | "error", message }

  const update = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  // The server's message when it sent one (rate limit, send failure), else a fallback.
  const errorText = (err, fallback) => {
    const detail = err?.response?.data?.detail;
    return typeof detail === "string" ? detail : fallback;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    setSubmitting(true);
    try {
      await api.post("/contact", {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        role: form.role,
        institution: form.institution.trim(),
        subject: form.subject,
        message: form.message.trim(),
        website: form.website,
      });
      setForm(initialForm);
      setStatus({
        type: "success",
        message: "Thank you! Your message has been sent. We will get back to you by email.",
      });
    } catch (err) {
      setStatus({
        type: "error",
        message: errorText(err, "We could not send your message. Please check your details and try again."),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const Heading = pageHeading ? "h1" : "h2";
  const SubHeading = pageHeading ? "h2" : "h3";
  const copy = pageHeading ? headings.page : headings.home;

  return (
    <section
      id="contact"
      className={`mx-auto flex max-w-6xl flex-col gap-10 px-4 pb-16 sm:px-6 lg:px-8 ${
        pageHeading ? "pt-10 lg:pt-14" : "pt-6"
      }`}
    >
      {/* Heading */}
      <header className="flex flex-col gap-3">
        <Heading className="text-3xl font-semibold text-lime-500 sm:text-4xl">
          {copy.title}
        </Heading>
        <p className="text-xl font-semibold leading-snug sm:text-2xl">
          {copy.lines.map((line) => (
            <span key={line} className="block">
              <BrandText text={line} asLink={pageHeading} />
            </span>
          ))}
        </p>
      </header>

      <div className="grid items-stretch gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        {/* Green box with the animation */}
        <aside className="flex flex-col justify-between gap-8 overflow-hidden rounded-3xl border-2 border-green-500 bg-green-900 p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-col gap-4">
            <span className="h-1 w-12 rounded-full bg-lime-300" aria-hidden="true" />
            <SubHeading className="text-xl font-bold leading-tight sm:text-2xl">
              We&rsquo;d Love To Hear From You
            </SubHeading>
            <p className="text-sm leading-relaxed text-green-100">
              Tell us who you are and what you need, and we will reply by
              email.
            </p>

            <div className="flex flex-col gap-2 pt-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-lime-300">
                You can write to us about
              </p>
              <ul className="flex flex-wrap gap-2">
                {SUBJECTS.map((s) => (
                  <li
                    key={s}
                    className="rounded-full border border-green-600 bg-green-800 px-3 py-1 text-xs font-medium text-lime-200"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Fixed-height box, so the animation always has room to show */}
          <div className="flex h-56 w-full items-center justify-center sm:h-64">
            <img
              src={contactAnimation}
              alt="Illustration of a person sending a message"
              className="h-full w-full object-contain"
            />
          </div>
        </aside>

        {/* Form card */}
        <div className="flex flex-col gap-6 rounded-3xl border border-lime-200 bg-lime-100 p-6 shadow-sm sm:p-8">
          <div className="flex flex-col items-center gap-3">
            <SubHeading className="text-center text-xl font-semibold text-green-900 sm:text-2xl">
              Fill Out The Contact Form
            </SubHeading>
            <span className="h-1 w-12 rounded-full bg-lime-400" aria-hidden="true" />
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="fullName" label="Full Name">
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Juan Dela Cruz"
                  minLength={2}
                  maxLength={100}
                  value={form.fullName}
                  onChange={update}
                  required
                  className={inputClass}
                />
              </Field>

              <Field id="email" label="Email">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@school.edu.ph"
                  maxLength={254}
                  value={form.email}
                  onChange={update}
                  required
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="role" label="Role">
                <div className="relative">
                  <select
                    id="role"
                    name="role"
                    value={form.role}
                    onChange={update}
                    required
                    className={`${inputClass} appearance-none pr-10 ${
                      form.role === "" ? "text-gray-400" : ""
                    }`}
                  >
                    <option value="" disabled>
                      Select your role
                    </option>
                    {ROLES.map((r) => (
                      <option key={r} value={r} className="text-gray-900">
                        {r}
                      </option>
                    ))}
                  </select>
                  <ChevronDown />
                </div>
              </Field>

              <Field id="institution" label="Institution">
                <input
                  id="institution"
                  name="institution"
                  type="text"
                  autoComplete="organization"
                  placeholder="School or organization"
                  minLength={2}
                  maxLength={200}
                  value={form.institution}
                  onChange={update}
                  required
                  className={inputClass}
                />
              </Field>
            </div>

            <Field id="subject" label="Subject">
              <div className="relative">
                <select
                  id="subject"
                  name="subject"
                  value={form.subject}
                  onChange={update}
                  required
                  className={`${inputClass} appearance-none pr-10 ${
                    form.subject === "" ? "text-gray-400" : ""
                  }`}
                >
                  <option value="" disabled>
                    What is this about?
                  </option>
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s} className="text-gray-900">
                      {s}
                    </option>
                  ))}
                </select>
                <ChevronDown />
              </div>
            </Field>

            <Field id="message" label="Message">
              <textarea
                id="message"
                name="message"
                rows={6}
                placeholder="How can we help?"
                minLength={10}
                maxLength={MESSAGE_MAX}
                value={form.message}
                onChange={update}
                required
                className="w-full resize-y rounded-xl border border-lime-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm transition focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-lime-400/60 disabled:cursor-not-allowed disabled:opacity-50"
              />
              <p className="text-right text-xs text-gray-600">
                {form.message.length}/{MESSAGE_MAX}
              </p>
            </Field>

            {/* Honeypot: people never see or tab to this field */}
            <div
              aria-hidden="true"
              className="absolute left-[-9999px] h-0 w-0 overflow-hidden"
            >
              <label htmlFor="website">Leave this field empty</label>
              <input
                id="website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={update}
              />
            </div>

            {status && (
              <p
                role="status"
                className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                  status.type === "success"
                    ? "bg-white text-green-900 ring-1 ring-lime-300"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {status.message}
              </p>
            )}

            <div className="flex justify-center pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-green-900 px-12 py-3 text-sm font-semibold text-white! shadow-sm transition-colors hover:bg-green-800 hover:text-white! focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 focus-visible:ring-offset-lime-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Sending..." : "Submit"}
              </button>
            </div>
          </form>

          <p className="text-center text-sm italic leading-relaxed text-gray-800">
            <span className="block sm:inline">
              Request Access To System&rsquo;s Features and Capability?
            </span>{" "}
            <Link
              to="/request-access"
              className="font-semibold underline underline-offset-2 text-green-900! hover:text-green-700!"
            >
              Check out here.
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}