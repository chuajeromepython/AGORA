import React, { useState } from "react";
import { Link } from "react-router-dom";

// Replace with the real duration (for example "90 days") before publishing.
const RETENTION_PERIOD = "[RETENTION PERIOD]";

const initialForm = {
  schoolQuery: "",
  campusAddress: "",
  notListed: false,
  officialSchoolName: "",
  completeCampusAddress: "",
  officialWebsite: "",
  fullName: "",
  position: "",
  email: "",
  mobile: "",
  authorized: false,
};

const inputClass =
  "h-10 w-full rounded-md border border-transparent bg-white px-3 text-sm text-black placeholder:text-gray-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-300 disabled:cursor-not-allowed disabled:opacity-50";

const labelClass = "mb-1.5 block text-xs font-semibold text-white";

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

export default function RequestAccess() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null); // { type: "success" | "error", message }

  const update = (e) => {
    const { name, type, value, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (!form.authorized) {
      setStatus({
        type: "error",
        message: "Please confirm that you are authorized to make this request.",
      });
      return;
    }

    const payload = {
      school: form.notListed
        ? {
            listed: false,
            officialName: form.officialSchoolName,
            campusAddress: form.completeCampusAddress,
            website: form.officialWebsite,
          }
        : {
            listed: true,
            nameOrChedCode: form.schoolQuery,
            campusAddress: form.campusAddress,
          },
      applicant: {
        fullName: form.fullName,
        position: form.position,
        email: form.email,
        mobile: form.mobile,
      },
    };

    try {
      setSubmitting(true);
      // TODO: send `payload` to your backend here, for example:
      // await requestAccess(payload);   // function exported from ../api.js
      console.log("Request access payload:", payload);
      setStatus({
        type: "success",
        message: "Request submitted. We will confirm it with your school.",
      });
      setForm(initialForm);
    } catch (err) {
      setStatus({
        type: "error",
        message: "We could not submit your request. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-green-900 text-white">
      <div className="mx-auto w-full max-w-lg px-5 py-8 sm:py-12">
        {/* Back link */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-lime-300 hover:text-lime-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-300"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime-400 text-green-900">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M13 8H3m0 0 4-4M3 8l4 4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          Back to Home Page
        </Link>

        {/* Heading */}
        <h1 className="mt-8 text-xl font-bold">Request School Access</h1>
        <p className="mt-3 text-xs leading-relaxed text-green-50">
          For authorized school staff. We confirm every request with the school
          before creating an account.
        </p>
        <hr className="mt-3 border-green-600" />

        <form onSubmit={handleSubmit} className="mt-5 space-y-8" noValidate={false}>
          {/* 1. Institution */}
          <fieldset className="space-y-4">
            <legend className="mb-3 text-xs font-semibold text-white">
              1. Institution
            </legend>

            <Field id="schoolQuery" label="Name or CHED Code">
              <input
                id="schoolQuery"
                name="schoolQuery"
                type="text"
                value={form.schoolQuery}
                onChange={update}
                disabled={form.notListed}
                required={!form.notListed}
                placeholder="Start typing to search"
                className={inputClass}
              />
            </Field>

            <Field id="campusAddress" label="Campus Address (filled from the CHED list)">
              <input
                id="campusAddress"
                name="campusAddress"
                type="text"
                value={form.campusAddress}
                onChange={update}
                disabled={form.notListed}
                required={!form.notListed}
                placeholder="Select a school above"
                className={inputClass}
              />
            </Field>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-white">
              <input
                type="checkbox"
                name="notListed"
                checked={form.notListed}
                onChange={update}
                className="h-4 w-4 rounded accent-lime-400"
              />
              My School is not listed
            </label>

            {form.notListed && (
              <div className="space-y-3 rounded-lg bg-white/25 p-4">
                <p className="text-xs font-semibold text-white">
                  Shown only if &ldquo;not listed&rdquo; is checked
                </p>

                <Field id="officialSchoolName" label="Official school name">
                  <input
                    id="officialSchoolName"
                    name="officialSchoolName"
                    type="text"
                    value={form.officialSchoolName}
                    onChange={update}
                    required
                    className={inputClass}
                  />
                </Field>

                <Field id="completeCampusAddress" label="Complete campus address">
                  <input
                    id="completeCampusAddress"
                    name="completeCampusAddress"
                    type="text"
                    value={form.completeCampusAddress}
                    onChange={update}
                    required
                    className={inputClass}
                  />
                </Field>

                <Field id="officialWebsite" label="Official website or Facebook page">
                  <input
                    id="officialWebsite"
                    name="officialWebsite"
                    type="url"
                    value={form.officialWebsite}
                    onChange={update}
                    required
                    placeholder="https://"
                    className={inputClass}
                  />
                </Field>
              </div>
            )}
          </fieldset>

          {/* 2. About You */}
          <fieldset className="space-y-4">
            <legend className="mb-3 text-xs font-semibold text-white">
              2. About You
            </legend>

            <Field id="fullName" label="Full Name">
              <input
                id="fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                value={form.fullName}
                onChange={update}
                required
                className={inputClass}
              />
            </Field>

            <Field id="position" label="Position">
              <input
                id="position"
                name="position"
                type="text"
                value={form.position}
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
                value={form.email}
                onChange={update}
                required
                className={inputClass}
              />
            </Field>

            <Field id="mobile" label="Mobile No.">
              <input
                id="mobile"
                name="mobile"
                type="tel"
                autoComplete="tel"
                value={form.mobile}
                onChange={update}
                required
                className={inputClass}
              />
            </Field>
          </fieldset>

          {/* Authorization */}
          <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-green-50">
            <input
              type="checkbox"
              name="authorized"
              checked={form.authorized}
              onChange={update}
              className="mt-0.5 h-4 w-4 shrink-0 rounded accent-lime-400"
            />
            <span>
              I am authorized to make this request. I agree that my details and
              documents will be used to verify it, including by contacting my
              school, and deleted after {RETENTION_PERIOD}.
            </span>
          </label>

          {status && (
            <p
              role="status"
              className={`rounded-md px-3 py-2 text-xs font-medium ${
                status.type === "success"
                  ? "bg-lime-300 text-green-950"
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
              className="w-44 rounded-full bg-lime-400 px-6 py-2.5 text-sm font-semibold text-green-950 transition-colors hover:bg-lime-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-green-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit"}
            </button>
          </div>
        </form>

        <p className="mt-8 border-t border-green-600 pt-4 text-center text-xs text-green-100">
          &copy;{new Date().getFullYear()} AGORA. All rights reserved.
        </p>
      </div>
    </main>
  );
}