import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const appStatusColors = {
  new: "bg-yellow-100 text-yellow-900",
  contacted: "bg-blue-100 text-blue-900",
  hired: "bg-green-100 text-green-900",
  rejected: "bg-red-100 text-red-900",
};

export default function AdminCareer() {
  const [settings, setSettings] = useState(null);
  const [applications, setApplications] = useState([]);
  const [waitlist, setWaitlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formUrlDraft, setFormUrlDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const token = localStorage.getItem("adminToken");

  const load = async () => {
    setLoading(true);
    try {
      const [sRes, aRes, wRes] = await Promise.all([
        fetch("/api/career/settings"),
        fetch("/api/career/applications", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("/api/career/waitlist", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      const s = await sRes.json();
      const a = await aRes.json();
      const w = await wRes.json();
      setSettings(s);
      setFormUrlDraft(s.formUrl || "");
      setApplications(Array.isArray(a) ? a : []);
      setWaitlist(Array.isArray(w) ? w : []);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const saveSettings = async (updates) => {
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch("/api/career/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setSettings(data);
      setMsg("✅ Saved");
    } catch (e) {
      setMsg("❌ " + e.message);
    }
    setSaving(false);
  };

  const toggleOpen = async () => {
    await saveSettings({ isOpen: !settings.isOpen });
  };

  const saveUrl = async () => {
    await saveSettings({ formUrl: formUrlDraft.trim() });
  };

  const clearUrl = async () => {
    if (!confirm("Delete the form URL?")) return;
    setFormUrlDraft("");
    await saveSettings({ formUrl: "" });
  };

  const toggleSelfie = async () => {
    await saveSettings({ requireSelfie: !settings.requireSelfie });
  };

  const updateApp = async (id, status) => {
    try {
      const res = await fetch(`/api/career/applications/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      load();
    } catch {
      alert("Could not update");
    }
  };

  const deleteApp = async (id) => {
    if (!confirm("Delete this application?")) return;
    try {
      const res = await fetch(`/api/career/applications/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      load();
    } catch {
      alert("Could not delete");
    }
  };

  const deleteWait = async (id) => {
    if (!confirm("Delete this email?")) return;
    try {
      const res = await fetch(`/api/career/waitlist/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      load();
    } catch {
      alert("Could not delete");
    }
  };

  if (loading || !settings) return <p className="p-8 text-gray-500">Loading…</p>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="text-3xl font-bold">Career Settings</h1>
        <Link
          to="/admin"
          className="bg-[#7a2530] text-white px-4 py-2 rounded hover:bg-[#5e1c25]"
        >
          ← Back to dashboard
        </Link>
      </div>

      {/* Settings card */}
      <div className="bg-white rounded-lg shadow p-6 mb-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">Career Form Status</h2>
            <p className="text-sm text-gray-500">
              Currently:{" "}
              <span
                className={
                  settings.isOpen
                    ? "text-green-700 font-semibold"
                    : "text-red-700 font-semibold"
                }
              >
                {settings.isOpen ? "OPEN" : "CLOSED"}
              </span>
            </p>
          </div>
          <button
            onClick={toggleOpen}
            disabled={saving}
            className={`px-6 py-3 rounded font-semibold transition ${
              settings.isOpen
                ? "bg-red-600 hover:bg-red-700 text-white"
                : "bg-green-600 hover:bg-green-700 text-white"
            }`}
          >
            {settings.isOpen ? "Close Career Form" : "Open Career Form"}
          </button>
        </div>

        <div>
          <h2 className="text-lg font-bold mb-2">Application Form URL</h2>
          <p className="text-sm text-gray-500 mb-3">
            Paste the URL of your Google Form (or any form). Users will be sent
            here after submitting their ID.
          </p>
          <div className="flex gap-2 flex-wrap">
            <input
              type="url"
              value={formUrlDraft}
              onChange={(e) => setFormUrlDraft(e.target.value)}
              placeholder="https://forms.gle/..."
              className="flex-1 min-w-[260px] border rounded px-4 py-2"
            />
            <button
              onClick={saveUrl}
              disabled={saving}
              className="bg-[#7a2530] text-white px-4 py-2 rounded hover:bg-[#5e1c25] disabled:opacity-40"
            >
              Save URL
            </button>
            {settings.formUrl && (
              <>
                <a
                  href={settings.formUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="border border-[#7a2530] text-[#7a2530] px-4 py-2 rounded hover:bg-gray-50"
                >
                  Open ↗
                </a>
                <button
                  onClick={clearUrl}
                  className="text-red-600 px-3 py-2 hover:underline"
                >
                  Delete URL
                </button>
              </>
            )}
          </div>
          {settings.formUrl && (
            <p className="text-xs text-gray-500 mt-2 break-all">
              Current: <b>{settings.formUrl}</b>
            </p>
          )}
        </div>

        <div className="flex items-center justify-between border-t pt-4">
          <div>
            <h2 className="text-lg font-bold">Require "Photo holding ID"</h2>
            <p className="text-sm text-gray-500">
              If ON, applicants must upload a selfie holding their ID (in
              addition to front/back).
            </p>
          </div>
          <button
            onClick={toggleSelfie}
            disabled={saving}
            className={`px-6 py-2 rounded font-semibold ${
              settings.requireSelfie
                ? "bg-green-600 text-white"
                : "bg-gray-300 text-gray-700"
            }`}
          >
            {settings.requireSelfie ? "ON" : "OFF"}
          </button>
        </div>

        {msg && <p className="text-sm text-gray-700">{msg}</p>}
      </div>

      {/* Applications table */}
      <div className="bg-white rounded-lg shadow overflow-x-auto mb-6">
        <h2 className="text-lg font-bold p-4 border-b">ID Submissions</h2>
        {applications.length === 0 ? (
          <p className="p-4 text-gray-500">No submissions yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">ID Front</th>
                <th className="p-3">ID Back</th>
                <th className="p-3">Selfie</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((a) => (
                <tr key={a._id} className="border-t align-top">
                  <td className="p-3 text-xs">
                    {new Date(a.createdAt).toLocaleString()}
                  </td>
                  <td className="p-3">
                    <a
                      href={a.idFrontPath}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#7a2530] hover:underline text-xs font-semibold"
                    >
                      View Front
                    </a>
                  </td>
                  <td className="p-3">
                    <a
                      href={a.idBackPath}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#7a2530] hover:underline text-xs font-semibold"
                    >
                      View Back
                    </a>
                  </td>
                  <td className="p-3">
                    {a.selfiePath ? (
                      <a
                        href={a.selfiePath}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#7a2530] hover:underline text-xs font-semibold"
                      >
                        View Selfie
                      </a>
                    ) : (
                      <span className="text-gray-400 text-xs">—</span>
                    )}
                  </td>
                  <td className="p-3">
                    <span
                      className={`text-xs px-2 py-1 rounded capitalize ${appStatusColors[a.status]}`}
                    >
                      {a.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <select
                      value={a.status}
                      onChange={(e) => updateApp(a._id, e.target.value)}
                      className="text-xs border rounded px-1 py-1 mb-1"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="hired">Hired</option>
                      <option value="rejected">Rejected</option>
                    </select>
                    <button
                      onClick={() => deleteApp(a._id)}
                      className="block text-red-600 hover:underline text-xs"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Waitlist table */}
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <h2 className="text-lg font-bold p-4 border-b">Career Waitlist Emails</h2>
        {waitlist.length === 0 ? (
          <p className="p-4 text-gray-500">No emails yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="p-3">Email</th>
                <th className="p-3">Date</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {waitlist.map((w) => (
                <tr key={w._id} className="border-t">
                  <td className="p-3">{w.email}</td>
                  <td className="p-3 text-xs">
                    {new Date(w.createdAt).toLocaleString()}
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => deleteWait(w._id)}
                      className="text-red-600 hover:underline text-xs"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
