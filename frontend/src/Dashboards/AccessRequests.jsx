import React, { useEffect, useState } from "react";
import { apiFetch, getStoredToken } from "../auth/authAPI";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const inputClass = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm";
const buttonClass = "rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50";

function RequestCard({ request, onChanged }) {
    const [preview, setPreview] = useState(null); // { url, isPdf, label }
    const [meetLink, setMeetLink] = useState("");
    const [schedule, setSchedule] = useState("");
    const [note, setNote] = useState("");
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");

    // Free the previous file from memory when the preview changes.
    useEffect(() => () => preview && URL.revokeObjectURL(preview.url), [preview]);

    // The files are private, so they are fetched with the login token.
    const view = async (type, label) => {
        setMessage("");
        try {
            const res = await fetch(`${API_URL}/api/admin/access-requests/${request.id}/documents/${type}`, {
                headers: { Authorization: `Bearer ${getStoredToken()}` },
            });
            if (!res.ok) throw new Error();
            const blob = await res.blob();
            setPreview({ url: URL.createObjectURL(blob), isPdf: blob.type === "application/pdf", label });
        } catch {
            setMessage("Could not open the file.");
        }
    };

    const post = async (path, body, done) => {
        setMessage("");
        setBusy(true);
        try {
            await apiFetch(`/admin/access-requests/${request.id}/${path}`, { method: "POST", body });
            setMessage(done);
            onChanged();
        } catch (err) {
            setMessage(err.message);
        } finally {
            setBusy(false);
        }
    };

    const sendMeeting = (e) => {
        e.preventDefault();
        post("meeting", { meetLink, schedule, note }, "Meeting email sent.");
    };

    const decide = (approve) => {
        if (!window.confirm(`${approve ? "Approve" : "Reject"} ${request.schoolName}?`)) return;
        post("decision", { approve, note }, "Decision sent.");
    };

    const waiting = request.status === "meeting_sent";

    return (
        <article className="rounded-2xl border border-gray-200 bg-white p-5">
            <h3 className="font-bold">{request.schoolName}</h3>
            <p className="text-sm text-gray-600">
                {[request.schoolCode, request.email, request.contactNumber, request.address].filter(Boolean).join(" · ")}
            </p>
            {request.requesterName && (
                <p className="mt-2 text-sm">
                    <span className="font-semibold">Requested by:</span> {request.requesterName}
                    {request.requesterPosition && `, ${request.requesterPosition}`}
                    <br />
                    <span className="text-gray-600">
                        {[request.requesterMobile, request.requesterEmployeeNo && `Staff ID no. ${request.requesterEmployeeNo}`]
                            .filter(Boolean)
                            .join(" · ")}
                    </span>
                </p>
            )}
            <p className="mt-1 text-xs font-semibold text-green-900">
                {waiting ? "Meeting link sent" : "Waiting for ID review"}
            </p>
            {request.reviewNotes && (
                <p className="mt-2 rounded-lg bg-amber-100 px-3 py-2 text-sm">{request.reviewNotes}</p>
            )}

            <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => view("government_id", "Government ID")} className={`${buttonClass} border border-gray-300`}>
                    View government ID
                </button>
                <button type="button" onClick={() => view("school_staff_id", "Staff ID")} className={`${buttonClass} border border-gray-300`}>
                    View staff ID
                </button>
            </div>

            {preview &&
                (preview.isPdf ? (
                    <iframe title={preview.label} src={preview.url} className="mt-3 h-96 w-full rounded-lg border" />
                ) : (
                    <img src={preview.url} alt={preview.label} className="mt-3 max-h-96 rounded-lg border" />
                ))}

            <form onSubmit={sendMeeting} className="mt-4 space-y-2">
                <a href="https://meet.google.com/" target="_blank" rel="noreferrer" className="text-sm font-semibold text-green-900 underline">
                    Open Google Meet to create a link
                </a>
                <input type="url" required placeholder="Paste the Meet link" value={meetLink} onChange={(e) => setMeetLink(e.target.value)} className={inputClass} />
                <input type="datetime-local" required aria-label="Appointment date and time" value={schedule} onChange={(e) => setSchedule(e.target.value)} className={inputClass} />
                <textarea placeholder="Note to include in the email (optional)" value={note} onChange={(e) => setNote(e.target.value)} className={inputClass} />
                <button type="submit" disabled={busy} className={`${buttonClass} bg-green-900 text-white`}>
                    {waiting ? "Send a new meeting email" : "Send meeting email"}
                </button>
            </form>

            <div className="mt-4 flex gap-2 border-t pt-4">
                <button type="button" disabled={busy || !waiting} onClick={() => decide(true)} className={`${buttonClass} bg-lime-300 text-green-900`}>
                    Approve
                </button>
                <button type="button" disabled={busy} onClick={() => decide(false)} className={`${buttonClass} bg-red-100 text-red-800`}>
                    Reject
                </button>
            </div>

            {message && <p role="status" className="mt-2 text-sm font-medium">{message}</p>}
        </article>
    );
}

export default function AccessRequests() {
    const [requests, setRequests] = useState([]);
    const [error, setError] = useState("");

    const load = () =>
        apiFetch("/admin/access-requests")
            .then((data) => {
                setRequests(data);
                setError("");
            })
            .catch((err) => setError(err.message));

    useEffect(() => {
        load();
    }, []);

    return (
        <section className="mt-10">
            <h2 className="text-base font-bold">Access requests</h2>
            {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
            {!error && requests.length === 0 && <p className="mt-2 text-sm text-gray-600">Nothing to review.</p>}
            <div className="mt-3 space-y-4">
                {requests.map((r) => (
                    <RequestCard key={r.id} request={r} onChanged={load} />
                ))}
            </div>
        </section>
    );
}