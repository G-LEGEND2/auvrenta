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

  // writeup editor
  const [newTopic, setNewTopic] = useState("");
  const [newNote, setNewNote] = useState("");
  const [editId, setEditId] = useState(null);
  const [editTopic, setEditTopic] = useState("");
  const [editNote, setEditNote] = useState("");
  const [writeupMsg, setWriteupMsg] = useState("");

  const token = localStorage.getItem("adminToken");

  const load = async () => {
    setLoading(true);
    try {
      const [sRes, aRes, wRes] = await Promise.all([
        fetch("/api/career/settings"),
        fetch("/api/career/applications", { headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/career/waitlist", { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const s = await sRes.json();
      const a = await aRes.json();
      const w = await wRes.json();
      setSettings(s);
      setFormUrlDraft(s.formUrl || "");
      setApplications(Array.isArray(a) ? a : []);
      setWaitlist(Array.isArray(w) ? w : []);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const saveSettings = async (updates) => {
    setSaving(true); setMsg("");
    try {
      const res = await fetch("/api/career/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setSettings(data); setMsg("✅ Saved");
    } catch (e) { setMsg("❌ " + e.message); }
    setSaving(false);
  };

  const toggleOpen = async () => saveSettings({ isOpen: !settings.isOpen });
  const saveUrl = async () => saveSettings({ formUrl: formUrlDraft.trim() });
  const clearUrl = async () => {
    if (!confirm("Delete the form URL?")) return;
    setFormUrlDraft("");
    await saveSettings({ formUrl: "" });
  };
  const toggleSelfie = async () => saveSettings({ requireSelfie: !settings.requireSelfie });

  // ── writeup handlers ──────────────────────────────────
  const addWriteup = async () => {
    if (!newTopic.trim() || !newNote.trim()) { setWriteupMsg("Topic and note required"); return; }
    try {
      const res = await fetch("/api/career/writeups", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ topic: newTopic, note: newNote }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setSettings(data);
      setNewTopic("");
      setNewNote("");
      setWriteupMsg("✅ Added");
    } catch (e) { setWriteupMsg("❌ " + e.message); }
  };

  const startEdit = (w) => {
    setEditId(w._id);
    setEditTopic(w.topic);
    setEditNote(w.note);
  };

  const saveEdit = async (id) => {
    try {
      const res = await fetch(`/api/career/writeups/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ topic: editTopic, note: editNote }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setSettings(data);
      setEditId(null);
      setWriteupMsg("✅ Updated");
    } catch (e) { setWriteupMsg("❌ " + e.message); }
  };

  const deleteWriteup = async (id) => {
    if (!confirm("Delete this write-up?")) return;
    try {
      const res = await fetch(`/api/career/writeups/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setSettings(data);
      setWriteupMsg("Deleted");
    } catch (e) { setWriteupMsg("❌ " + e.message); }
  };

  const updateApp = async (id, status) => {
    try {
      const res = await fetch(`/api/career/applications/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      load();
    } catch { alert("Could not update"); }
  };

  const deleteApp = async (id) => {
    if (!confirm("Delete this application?")) return;
    try {
      const res = await fetch(`/api/career/applications/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error();
      load();
    } catch { alert("Could not delete"); }
  };

  const deleteWait = async (id) => {
    if (!confirm("Delete this email?")) return;
    try {
      const res = await fetch(`/api/career/waitlist/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error();
      load();
    } catch { alert("Could not delete"); }
  };

  if (loading || !settings) return <p className="p-8 text-gray-500">Loading…</p>;

  const writeups = settings.writeups || [];

  return (
    <div className="max-w-6xl mx-auto px-4 pt-28 pb-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="text-3xl font-bold">Career Settings</h1>
        <Link to="/admin" className="bg-[#7a2530] text-white px-4 py-2 rounded hover:bg-[#5e1c25]">← Back to dashboard</Link>
      </div>

      {/* Settings card */}
      <div className="bg-white rounded-lg shadow p-6 mb-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">Career Form Status</h2>
            <p className="text-sm text-gray-500">Currently: <span className={settings.isOpen ? "text-green-700 font-semibold" : "text-red-700 font-semibold"}>{settings.isOpen ? "OPEN" : "CLOSED"}</span></p>
          </div>
          <button onClick={toggleOpen} disabled={saving} className={`px-6 py-3 rounded font-semibold transition ${settings.isOpen ? "bg-red-600 hover:bg-red-700 text-white" : "bg-green-600 hover:bg-green-700 text-white"}`}>{settings.isOpen ? "Close Career Form" : "Open Career Form"}</button>
        </div>

        <div>
          <h2 className="text-lg font-bold mb-2">Application Form URL</h2>
          <p className="text-sm text-gray-500 mb-3">Paste the URL of your Google Form (or any form). Users will be sent here after submitting their ID.</p>
          <div className="flex gap-2 flex-wrap">
            <input type="url" value={formUrlDraft} onChange={(e) => setFormUrlDraft(e.target.value)} placeholder="https://forms.gle/..." className="flex-1 min-w-[260px] border rounded px-4 py-2" />
            <button onClick={saveUrl} disabled={saving} className="bg-[#7a2530] text-white px-4 py-2 rounded hover:bg-[#5e1c25] disabled:opacity-40">Save URL</button>
            {settings.formUrl && (
              <>
                <a href={settings.formUrl} target="_blank" rel="noreferrer" className="border border-[#7a2530] text-[#7a2530] px-4 py-2 rounded hover:bg-gray-50">Open ↗</a>
                <button onClick={clearUrl} className="text-red-600 px-3 py-2 hover:underline">Delete URL</button>
              </>
            )}
          </div>
          {settings.formUrl && <p className="text-xs text-gray-500 mt-2 break-all">Current: <b>{settings.formUrl}</b></p>}
        </div>

        <div className="flex items-center justify-between border-t pt-4">
          <div>
            <h2 className="text-lg font-bold">Require "Photo holding ID"</h2>
            <p className="text-sm text-gray-500">If ON, applicants must upload a selfie holding their ID (in addition to front/back).</p>
          </div>
          <button onClick={toggleSelfie} disabled={saving} className={`px-6 py-2 rounded font-semibold ${settings.requireSelfie ? "bg-green-600 text-white" : "bg-gray-300 text-gray-700"}`}>{settings.requireSelfie ? "ON" : "OFF"}</button>
        </div>

        {msg && <p className="text-sm text-gray-700">{msg}</p>}
      </div>

      {/* ── Write-ups editor ─────────────────────────────── */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-lg font-bold mb-1">Career Page Write-ups</h2>
        <p className="text-sm text-gray-500 mb-4">
          People see these topics &amp; notes on the Career page <b>before</b> the Proceed button — whether career is open or closed.
        </p>

        {writeups.length === 0 ? (
          <p className="text-gray-500 mb-4">No write-ups yet. Add the first one below.</p>
        ) : (
          <div className="space-y-3 mb-6">
            {writeups.map((w) => (
              <div key={w._id} className="border rounded p-4">
                {editId === w._id ? (
                  <div className="space-y-2">
                    <input value={editTopic} onChange={(e) => setEditTopic(e.target.value)} placeholder="Topic" className="w-full border rounded px-3 py-2 font-bold" />
                    <textarea value={editNote} onChange={(e) => setEditNote(e.target.value)} placeholder="Note" rows={3} className="w-full border rounded px-3 py-2" />
                    <div className="flex gap-2">
                      <button onClick={() => saveEdit(w._id)} className="bg-[#7a2530] text-white px-4 py-1 rounded text-sm">Save</button>
                      <button onClick={() => setEditId(null)} className="border px-4 py-1 rounded text-sm">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900">{w.topic}</h3>
                        <p className="text-gray-700 whitespace-pre-wrap text-sm mt-1">{w.note}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => startEdit(w)} className="text-[#7a2530] text-sm hover:underline">Edit</button>
                        <button onClick={() => deleteWriteup(w._id)} className="text-red-600 text-sm hover:underline">Delete</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="border-t pt-4 space-y-2">
          <p className="text-sm font-semibold text-gray-700">Add new write-up</p>
          <input value={newTopic} onChange={(e) => setNewTopic(e.target.value)} placeholder="Topic (bold title)" className="w-full border rounded px-4 py-2" />
          <textarea value={newNote} onChange={(e) => setNewNote(e.target.value)} placeholder="Note (the description under the topic)" rows={3} className="w-full border rounded px-4 py-2" />
          <button onClick={addWriteup} className="bg-[#7a2530] text-white px-5 py-2 rounded font-semibold">+ Add Write-up</button>
          {writeupMsg && <p className="text-sm text-gray-700">{writeupMsg}</p>}
        </div>
      </div>

      {/* Applications table */}
      <div className="bg-white rounded-lg shadow overflow-x-auto mb-6">
        <h2 className="text-lg font-bold p-4 border-b">ID Submissions</h2>
        {applications.length === 0 ? (<p className="p-4 text-gray-500">No submissions yet.</p>) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="p-3">Date</th><th className="p-3">Email</th><th className="p-3">ID Front</th><th className="p-3">ID Back</th>
                <th className="p-3">Selfie</th><th className="p-3">Status</th><th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((a) => (
                <tr key={a._id} className="border-t align-top">
                  <td className="p-3 text-xs">{new Date(a.createdAt).toLocaleString()}</td>
                  <td className="p-3 text-xs text-[#7a2530]">{a.email}</td>
                  <td className="p-3"><a href={a.idFrontPath} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline text-xs font-semibold">View Front</a></td>
                  <td className="p-3"><a href={a.idBackPath} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline text-xs font-semibold">View Back</a></td>
                  <td className="p-3">{a.selfiePath ? (<a href={a.selfiePath} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline text-xs font-semibold">View Selfie</a>) : (<span className="text-gray-400 text-xs">—</span>)}</td>
                  <td className="p-3"><span className={`text-xs px-2 py-1 rounded capitalize ${appStatusColors[a.status]}`}>{a.status}</span></td>
                  <td className="p-3">
                    <select value={a.status} onChange={(e) => updateApp(a._id, e.target.value)} className="text-xs border rounded px-1 py-1 mb-1">
                      <option value="new">New</option><option value="contacted">Contacted</option>
                      <option value="hired">Hired</option><option value="rejected">Rejected</option>
                    </select>
                    <button onClick={() => deleteApp(a._id)} className="block text-red-600 hover:underline text-xs">Delete</button>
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
        {waitlist.length === 0 ? (<p className="p-4 text-gray-500">No emails yet.</p>) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-left">
              <tr><th className="p-3">Email</th><th className="p-3">Date</th><th className="p-3">Actions</th></tr>
            </thead>
            <tbody>
              {waitlist.map((w) => (
                <tr key={w._id} className="border-t">
                  <td className="p-3">{w.email}</td>
                  <td className="p-3 text-xs">{new Date(w.createdAt).toLocaleString()}</td>
                  <td className="p-3"><button onClick={() => deleteWait(w._id)} className="text-red-600 hover:underline text-xs">Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
