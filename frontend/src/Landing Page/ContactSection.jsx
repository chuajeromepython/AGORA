import React, { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

const ROLES = ["Teacher", "Administrator", "Student", "Researcher", "Other"];
const SUBJECTS = ["Demo Request", "Feedback", "Collaboration", "API Access", "Other"];
const MESSAGE_MAX = 2000;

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
    "h-11 w-full rounded-lg border border-gray-300 bg-white px-3.5 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-green-800 focus:outline-none focus:ring-2 focus:ring-lime-400/60 disabled:cursor-not-allowed disabled:opacity-50";

const labelClass = "mb-1.5 block text-sm font-semibold text-gray-900";

function Field({ id, label, children }) {
    return (
        <div>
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

function ArrowCircle() {
    return (
        <span
            className="flex h-6 w-6 items-center justify-center rounded-full bg-lime-300"
            aria-hidden="true"
        >
            <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
                <path
                    d="M3 11 11 3M5 3h6v6"
                    stroke="#14532d"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </span>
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

    return (
        <section
            id="contact"
            className={`mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8 ${pageHeading ? "pt-10 lg:pt-16" : ""
                }`}
        >
            {/* Heading */}
            <div className="text-center">
                <span className="inline-block rounded-md bg-lime-300 px-3 py-1 text-xs font-semibold text-green-900">
                    Contact
                </span>
                <Heading className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                    Get in <span className="text-lime-500">Touch</span>
                </Heading>
                <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-gray-600">
                    Want a demo, have feedback, or interested in working with us? Send us
                    a message and we will reply by email.
                </p>
            </div>

            <div className="mt-10 grid items-stretch gap-5 md:grid-cols-[1fr_1.5fr]">
                {/* Side card, same look as the lime feature cards */}
                <aside className="flex flex-col justify-between gap-6 rounded-2xl border border-lime-400 bg-lime-200 p-6 sm:p-7">
                    <div>
                        <h3 className="text-xl font-bold leading-tight text-green-950">
                            We&rsquo;d Love To Hear From You
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-gray-800">
                            Tell us who you are and what you need. We read every message and
                            reply by email.
                        </p>
                    </div>
                    <div>
                        <p className="text-sm leading-relaxed text-gray-800">
                            Is your school ready to start using AGORA?
                        </p>
                        <Link
                            to="/request-access"
                            className="mt-3 inline-flex items-center gap-3 rounded-lg bg-green-900 px-4 py-2.5 text-sm font-semibold !text-white hover:!text-white transition-colors hover:bg-green-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2"
                        >
                            Request Access
                            <ArrowCircle />
                        </Link>
                    </div>
                </aside>

                {/* Form card */}
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 sm:p-7">
                    <form onSubmit={handleSubmit} className="space-y-5">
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
                                        className={`${inputClass} appearance-none pr-10 ${form.role === "" ? "text-gray-400" : ""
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
                                    className={`${inputClass} appearance-none pr-10 ${form.subject === "" ? "text-gray-400" : ""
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
                                rows={5}
                                placeholder="How can we help?"
                                minLength={10}
                                maxLength={MESSAGE_MAX}
                                value={form.message}
                                onChange={update}
                                required
                                className="w-full resize-y rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-green-800 focus:outline-none focus:ring-2 focus:ring-lime-400/60 disabled:cursor-not-allowed disabled:opacity-50"
                            />
                            <p className="mt-1 text-right text-xs text-gray-500">
                                {form.message.length}/{MESSAGE_MAX}
                            </p>
                        </Field>

                        {/* Honeypot: people never see or tab to this field */}
                        <div
                            aria-hidden="true"
                            className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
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
                                className={`rounded-lg px-3.5 py-2.5 text-sm font-medium ${status.type === "success"
                                        ? "bg-lime-100 text-green-900"
                                        : "bg-red-100 text-red-800"
                                    }`}
                            >
                                {status.message}
                            </p>
                        )}

                        <div className="flex justify-center">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="inline-flex items-center gap-3 rounded-lg bg-green-900 px-6 py-3 text-sm font-semibold !text-white hover:!text-white transition-colors hover:bg-green-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {submitting ? "Sending..." : "Send Message"}
                                <ArrowCircle />
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </section>
    );
}