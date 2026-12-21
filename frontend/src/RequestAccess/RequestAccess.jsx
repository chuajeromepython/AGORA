import React, { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import requestAnimation from "../../assets/animations/RequestAccessAnimation.svg";
// Replace with the real duration (for example "90 days") before publishing.
const RETENTION_PERIOD = "30 days";

const initialForm = {
  heiName: "",
  heiCode: "",
  noHeiCode: false,
  type: "",
  email: "",
  contactNumber: "",
  address: "",
  website: "",
  region: "",
  authorized: false,
};

// Distinct values of the "Type" column in hei.xlsx
const HEI_TYPES = [
  "Chartered State College/University (Main)",
  "Chartered State College/University (Satellite Campus)",
  "Ched-Supervised Institution",
  "Local Government College/University",
  "Private Non-Sectarian Foundation",
  "Private Non-Sectarian Non-Stock",
  "Private Non-Sectarian Stock",
  "Private Non-Stock Non-Profit Corporation",
  "Private Sectarian Foundation",
  "Private Sectarian Non-Stock",
  "Private Sectarian Stock",
  "Others, Please Specify",
];

const initialRequester = {
  firstName: "",
  middleInitial: "",
  lastName: "",
  suffix: "",
  position: "",
  employeeNo: "",
  mobile: "",
};

const inputClass =
  "h-11 w-full rounded-lg border border-gray-300 bg-white px-3.5 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-green-800 focus:outline-none focus:ring-2 focus:ring-lime-400/60 disabled:cursor-not-allowed disabled:opacity-50";

const labelClass = "mb-1.5 block text-sm font-semibold text-gray-900";

function Field({ id, label, optional = false, children }) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
        {optional && (
          <span className="ml-1 text-xs font-normal text-gray-500">(optional)</span>
        )}
      </label>
      {children}
    </div>
  );
}

export default function RequestAccess() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null); // { type: "success" | "error", message }
  const [showConfirm, setShowConfirm] = useState(false);
  const [step, setStep] = useState("main"); // "main" | "supplement"
  const [missing, setMissing] = useState([]); // details our list lacks for the matched school
  const [sentTo, setSentTo] = useState(""); // email the code was sent to (the form is cleared on submit)
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [codeNotice, setCodeNotice] = useState("");
  const [verified, setVerified] = useState(false);
  const [requestId, setRequestId] = useState(null); // id returned by the server, needed to verify
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [govId, setGovId] = useState(null);
  const [staffId, setStaffId] = useState(null);
  const [requester, setRequester] = useState(initialRequester);
  const [uploadToken, setUploadToken] = useState("");
  const [idsSent, setIdsSent] = useState(false);

  // The server's message when it sent one (wrong code, too many tries...), else a fallback.
  const errorText = (err, fallback) => {
    const detail = err?.response?.data?.detail;
    return typeof detail === "string" ? detail : fallback;
  };

  const buildPayload = () => ({
    heiName: form.heiName,
    heiCode: form.noHeiCode ? "" : form.heiCode,
    type: form.type,
    email: form.email,
    contactNumber: form.contactNumber,
    address: form.address,
    website: form.website,
    region: form.region,
  });

  // Saves the request and emails the 6-digit code, then opens the code dialog.
  const createRequest = async (payload) => {
    try {
      setSubmitting(true);
      const { data } = await api.post("/access-requests", payload);
      setRequestId(data.requestId);
      setSentTo(data.email);
      setCode("");
      setCodeError("");
      setCodeNotice("");
      setVerified(false);
      setShowConfirm(true);
      setForm(initialForm);
      setMissing([]);
      setStep("main");
    } catch (err) {
      setStatus({
        type: "error",
        message: errorText(err, "We could not submit your request. Please try again."),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const closeDialog = () => {
    setShowConfirm(false);
    setCode("");
    setCodeError("");
    setCodeNotice("");
    setVerified(false);
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setCodeNotice("");
    if (code.length !== 6) {
      setCodeError("Enter the 6-digit code from your email.");
      return;
    }
    try {
      setVerifying(true);
      const { data } = await api.post("/access-requests/verify", { requestId, code });
      setUploadToken(data.uploadToken);
      setCodeError("");
      setVerified(true);
    } catch (err) {
      setCodeError(errorText(err, "We couldn’t verify the code. Please try again."));
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    setCodeError("");
    setCodeNotice("");
    try {
      setResending(true);
      await api.post("/access-requests/resend", { requestId });
      setCode("");
      setCodeNotice("We’ve sent you a new code. The old one no longer works.");
    } catch (err) {
      setCodeError(errorText(err, "We couldn’t send a new code. Please try again."));
    } finally {
      setResending(false);
    }
  };

  const handleSupplementSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    // The server re-checks the school and flags details that are not on our list for review.
    await createRequest(buildPayload());
  };

  const handleContinue = () => {
    closeDialog();
    setStatus(null);
    setGovId(null);
    setStaffId(null);
    setRequester(initialRequester);
    setStep("identity");
  };

  const handleIdentitySubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    const body = new FormData();
    body.append("requestId", requestId);
    body.append("token", uploadToken);
    Object.entries(requester).forEach(([key, value]) => body.append(key, value.trim()));
    body.append("govId", govId);
    body.append("staffId", staffId);
    try {
      setSubmitting(true);
      await api.post("/access-requests/documents", body);
      setIdsSent(true);
    } catch (err) {
      setStatus({
        type: "error",
        message: errorText(err, "We couldn’t upload your IDs. Please try again."),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const updateRequester = (e) => {
    const { name, value } = e.target;
    setRequester((r) => ({ ...r, [name]: value }));
  };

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

    const payload = buildPayload();

    try {
      setSubmitting(true);
      const { data } = await api.post("/access-requests/check", payload);
      if (data.matched && data.missing && data.missing.length > 0) {
        setMissing(data.missing);
        setStep("supplement");
      } else if (data.matched) {
        await createRequest(payload);
      } else {
        setStatus({
          type: "error",
          message:
            "We couldn’t match your details with our list of schools. Please check them against the CHED list and try again.",
        });
      }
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
    <main className="min-h-screen bg-white text-gray-900 lg:grid lg:grid-cols-2">
      {/* LEFT: moving graphic (placeholder, add the animation later) */}
      <aside
        aria-hidden="true"
        className="hidden items-center justify-center bg-lime-50 lg:flex"
      >
      
      {/* LEFT: animation, fixed in place while the form scrolls */}
      <aside
        aria-hidden="true"
        className="hidden bg-lime-50 lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-1/2 lg:items-center lg:justify-center lg:p-10"
      >
        <img
          src={requestAnimation}
          alt=""
          className="h-full max-h-full w-full max-w-full object-contain"
        />
      </aside>
      </aside>

      {/* RIGHT: form */}
      <section className="flex justify-center px-5 py-8 sm:px-10 sm:py-12">
        <div className="w-full max-w-lg">
          {/* Back link */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-green-900 hover:text-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime-300 text-green-900">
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
          <h1 className="mt-8 text-3xl font-bold tracking-tight text-black sm:text-4xl">
            Request <span className="text-lime-500">School</span> Access
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-gray-600">
            For authorized school staff. We confirm every request with the school
            before creating an account.
          </p>

          <form
            onSubmit={handleSubmit}
            className={`mt-6 space-y-5 ${step === "main" ? "" : "hidden"}`}
          >
            <Field id="heiName" label="HEI Name">
              <input
                id="heiName"
                name="heiName"
                type="text"
                value={form.heiName}
                onChange={update}
                required
                className={inputClass}
              />
            </Field>

            <Field id="heiCode" label="HEI Code">
              <input
                id="heiCode"
                name="heiCode"
                type="text"
                value={form.noHeiCode ? "" : form.heiCode}
                onChange={update}
                disabled={form.noHeiCode}
                required={!form.noHeiCode}
                placeholder={form.noHeiCode ? "No HEI code" : ""}
                className={inputClass}
              />
            </Field>

            <label className="-mt-2 flex cursor-pointer items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                name="noHeiCode"
                checked={form.noHeiCode}
                onChange={update}
                className="h-4 w-4 rounded accent-green-900"
              />
              My school has no HEI code
            </label>

            <Field id="type" label="Type">
              <div className="relative">
                <select
                  id="type"
                  name="type"
                  value={form.type}
                  onChange={update}
                  required
                  className={`${inputClass} appearance-none pr-10 ${form.type === "" ? "text-gray-400" : ""
                    }`}
                >
                  <option value="" disabled>
                    Select institution type
                  </option>
                  {HEI_TYPES.map((t) => (
                    <option key={t} value={t} className="text-gray-900">
                      {t}
                    </option>
                  ))}
                </select>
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
              </div>
            </Field>

            <Field id="email" label="Email">
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={update}
                className={inputClass}
              />
              <p className="mt-1.5 text-xs text-gray-500">
                Your school&rsquo;s official email, if you know it.
              </p>
            </Field>

            <Field id="contactNumber" label="Contact Number">
              <input
                id="contactNumber"
                name="contactNumber"
                type="tel"
                autoComplete="tel"
                value={form.contactNumber}
                onChange={update}
                className={inputClass}
              />
              <p className="mt-1.5 text-xs text-gray-500">
                Your school&rsquo;s official contact number, if you know it.
              </p>
            </Field>

            <Field id="address" label="Address">
              <input
                id="address"
                name="address"
                type="text"
                autoComplete="street-address"
                value={form.address}
                onChange={update}
                required
                className={inputClass}
              />
            </Field>

            <Field id="website" label="Website" optional>
              <input
                id="website"
                name="website"
                type="url"
                value={form.website}
                onChange={update}
                placeholder="https://"
                className={inputClass}
              />
            </Field>

            <Field id="region" label="Region">
              <input
                id="region"
                name="region"
                type="text"
                value={form.region}
                onChange={update}
                required
                placeholder="e.g. Region I"
                className={inputClass}
              />
            </Field>

            {/* Authorization */}
            <label className="flex cursor-pointer items-start gap-3 pt-1 text-xs leading-relaxed text-gray-600">
              <input
                type="checkbox"
                name="authorized"
                checked={form.authorized}
                onChange={update}
                className="mt-0.5 h-4 w-4 shrink-0 rounded accent-green-900"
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
                className="inline-flex items-center gap-3 rounded-lg bg-green-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit Request"}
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
              </button>
            </div>
          </form>

          {/* On-the-go form: details our official list is missing for this school */}
          <form
            onSubmit={handleSupplementSubmit}
            className={`mt-6 space-y-5 ${step === "supplement" ? "" : "hidden"}`}
          >
            <div className="rounded-lg bg-lime-50 px-4 py-3 text-sm leading-relaxed text-green-900">
              We found <span className="font-semibold">{form.heiName}</span>, but our
              official list is missing some of its details. Please fill them in below.
            </div>

            {missing.includes("email") && (
              <Field id="supEmail" label="Email">
                <input
                  id="supEmail"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={update}
                  required={step === "supplement"}
                  className={inputClass}
                />
              </Field>
            )}

            {missing.includes("contactNumber") && (
              <Field id="supContact" label="Contact Number">
                <input
                  id="supContact"
                  name="contactNumber"
                  type="tel"
                  autoComplete="tel"
                  value={form.contactNumber}
                  onChange={update}
                  required={step === "supplement"}
                  className={inputClass}
                />
              </Field>
            )}

            {missing.includes("website") && (
              <Field id="supWebsite" label="Website" optional>
                <input
                  id="supWebsite"
                  name="website"
                  type="url"
                  value={form.website}
                  onChange={update}
                  placeholder="https://"
                  className={inputClass}
                />
              </Field>
            )}

            {status && step === "supplement" && (
              <p
                role="status"
                className="rounded-lg bg-red-100 px-3.5 py-2.5 text-sm font-medium text-red-800"
              >
                {status.message}
              </p>
            )}

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setStep("main")}
                className="rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-3 rounded-lg bg-green-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit Request"}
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
              </button>
            </div>
          </form>

          {/* Identity form: shown after the email is verified */}
          {step === "identity" && (
            <form onSubmit={handleIdentitySubmit} className="mt-6 space-y-5">
              <h2 className="text-lg font-bold text-gray-900">Who is making this request?</h2>

              <div className="grid gap-5 sm:grid-cols-6">
                <div className="sm:col-span-3">
                  <Field id="firstName" label="First name">
                    <input id="firstName" name="firstName" type="text" autoComplete="given-name" maxLength={100}
                      value={requester.firstName} onChange={updateRequester} required className={inputClass} />
                  </Field>
                </div>
                <div className="sm:col-span-3">
                  <Field id="lastName" label="Last name">
                    <input id="lastName" name="lastName" type="text" autoComplete="family-name" maxLength={100}
                      value={requester.lastName} onChange={updateRequester} required className={inputClass} />
                  </Field>
                </div>
                <div className="sm:col-span-3">
                  <Field id="middleInitial" label="Middle initial" optional>
                    <input id="middleInitial" name="middleInitial" type="text" maxLength={3}
                      value={requester.middleInitial} onChange={updateRequester} className={inputClass} />
                  </Field>
                </div>
                <div className="sm:col-span-3">
                  <Field id="suffix" label="Suffix" optional>
                    <input id="suffix" name="suffix" type="text" maxLength={20} placeholder="Jr., III"
                      value={requester.suffix} onChange={updateRequester} className={inputClass} />
                  </Field>
                </div>
              </div>

              <Field id="position" label="Position at the school">
                <input id="position" name="position" type="text" maxLength={100}
                  placeholder="e.g. Registrar, Dean, IT Head"
                  value={requester.position} onChange={updateRequester} required className={inputClass} />
              </Field>

              <Field id="employeeNo" label="Employee / staff ID number" optional>
                <input id="employeeNo" name="employeeNo" type="text" maxLength={50}
                  value={requester.employeeNo} onChange={updateRequester} className={inputClass} />
              </Field>

              <Field id="mobile" label="Your mobile number">
                <input id="mobile" name="mobile" type="tel" autoComplete="tel" maxLength={30}
                  value={requester.mobile} onChange={updateRequester} required className={inputClass} />
              </Field>

              <h2 className="pt-2 text-lg font-bold text-gray-900">Upload your IDs</h2>

              <Field id="govId" label="Government-issued ID">
                <input
                  id="govId"
                  type="file"
                  accept="image/jpeg,image/png,application/pdf"
                  onChange={(e) => setGovId(e.target.files[0] ?? null)}
                  required
                  className={`${inputClass} py-2 ${govId ? "file:hidden" : ""}`}
                />
              </Field>

              <Field id="staffId" label="School staff ID">
                <input
                  id="staffId"
                  type="file"
                  accept="image/jpeg,image/png,application/pdf"
                  onChange={(e) => setStaffId(e.target.files[0] ?? null)}
                  required
                  className={`${inputClass} py-2 ${staffId ? "file:hidden" : ""}`}
                />
              </Field>

              {status && (
                <p role="status" className="rounded-lg bg-red-100 px-3.5 py-2.5 text-sm font-medium text-red-800">
                  {status.message}
                </p>
              )}

              <div className="flex justify-center">
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-green-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 disabled:opacity-60"
                >
                  {submitting ? "Uploading..." : "Submit"}
                </button>
              </div>
            </form>
          )}
          <p className="text-center text-xs text-gray-500" style={{ marginTop: "1rem" }}>
            &copy;{new Date().getFullYear()} AGORA. All rights reserved.
          </p>
        </div>
      </section>

      {/* IDs submitted dialog */}
      {idsSent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sent-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-xl">
            <h2 id="sent-title" className="text-2xl font-bold text-black">
              IDs submitted for verification
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-gray-600">
              Thank you! We&rsquo;ve received your two IDs. We check them to make sure
              that only authorized staff can manage your school&rsquo;s account, which
              helps protect your students&rsquo; and teachers&rsquo; records.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-gray-600">
              Our team will review them, which may take a few working days. We&rsquo;ll
              email you at{" "}
              <span className="font-semibold text-gray-900">{sentTo}</span> about the
              next step, a short online appointment. You can safely close this page.
            </p>
            <Link
              to="/"
              className="mt-6 inline-block rounded-lg bg-green-900 px-8 py-2.5 text-sm font-semibold text-white! hover:bg-green-800"

            >
              Back to Home
            </Link>
          </div>
        </div>
      )}

      {/* Verification dialog */}
      {showConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-xl">
            {verified ? (
              <>
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-lime-300">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="m5 12.5 4.5 4.5L19 7.5"
                      stroke="#14532d"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <h2 id="confirm-title" className="mt-4 text-2xl font-bold text-black">
                  Email verified
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  Thank you, your email is confirmed. The next step is to verify your
                  identity. Please have two valid IDs ready: one government-issued ID
                  and one school staff ID.
                </p>
                <button
                  type="button"
                  onClick={handleContinue}
                  className="mt-6 rounded-lg bg-green-900 px-8 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2"
                >
                  Continue
                </button>
              </>
            ) : (
              <form onSubmit={handleVerify}>
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-lime-300">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="2" stroke="#14532d" strokeWidth="2" />
                    <path
                      d="m3.5 7 8.5 6.5L20.5 7"
                      stroke="#14532d"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <h2 id="confirm-title" className="mt-4 text-2xl font-bold text-black">
                  Check your email
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  We sent a 6-digit verification code to{" "}
                  <span className="font-semibold text-gray-900">{sentTo}</span>. Enter
                  it below to confirm your request. The code expires in 10 minutes.
                </p>

                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  aria-label="6-digit verification code"
                  aria-invalid={codeError ? "true" : "false"}
                  autoFocus
                  className="mt-5 h-12 w-full rounded-lg border border-gray-300 bg-white px-3.5 text-center text-xl font-semibold tracking-[0.4em] text-gray-900 placeholder:text-gray-300 transition focus:border-green-800 focus:outline-none focus:ring-2 focus:ring-lime-400/60"
                />

                {codeError && (
                  <p role="alert" className="mt-2 text-sm font-medium text-red-700">
                    {codeError}
                  </p>
                )}
                {codeNotice && (
                  <p role="status" className="mt-2 text-sm font-medium text-green-900">
                    {codeNotice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={code.length !== 6 || verifying}
                  className="mt-5 w-full rounded-lg bg-green-900 px-8 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {verifying ? "Verifying..." : "Verify"}
                </button>

                <p className="mt-4 text-xs leading-relaxed text-gray-500">
                  Didn&rsquo;t get it? Check your spam folder, or{" "}
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resending}
                    className="font-semibold text-green-900 underline hover:text-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {resending ? "sending..." : "resend the code"}
                  </button>
                  .
                </p>
                <button
                  type="button"
                  onClick={closeDialog}
                  className="mt-3 text-xs font-medium text-gray-500 hover:text-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
                >
                  Cancel
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}