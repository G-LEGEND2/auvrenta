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
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [openId, setOpenId] = useState(null);

  // write-up editor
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
  const toggleSelfie = async () => saveSettings({ requireSelfie: !settings.requireSelfie });

  // writeups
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
      setNewTopic(""); setNewNote("");
      setWriteupMsg("✅ Added");
    } catch (e) { setWriteupMsg("❌ " + e.message); }
  };

  const startEdit = (w) => { setEditId(w._id); setEditTopic(w.topic); setEditNote(w.note); };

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
      const res = await fetch(`/api/career/writeups/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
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

  if (loading || !settings) return <p className="p-8 text-gray-500 pt-28">Loading…</p>;

  const writeups = settings.writeups || [];

  return (
    <div className="max-w-6xl mx-auto px-4 pt-28 pb-12">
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

        <div className="flex items-center justify-between border-t pt-4">
          <div>
            <h2 className="text-lg font-bold">Require "Photo holding ID"</h2>
            <p className="text-sm text-gray-500">If ON, applicants must upload a selfie holding their ID (in addition to front/back).</p>
          </div>
          <button onClick={toggleSelfie} disabled={saving} className={`px-6 py-2 rounded font-semibold ${settings.requireSelfie ? "bg-green-600 text-white" : "bg-gray-300 text-gray-700"}`}>{settings.requireSelfie ? "ON" : "OFF"}</button>
        </div>

        {msg && <p className="text-sm text-gray-700">{msg}</p>}
      </div>

      {/* Write-ups editor */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-lg font-bold mb-1">Career Page Write-ups</h2>
        <p className="text-sm text-gray-500 mb-4">Shown before the Proceed button on the public page.</p>

        {writeups.length === 0 ? (
          <p className="text-gray-500 mb-4">No write-ups yet.</p>
        ) : (
          <div className="space-y-3 mb-6">
            {writeups.map((w) => (
              <div key={w._id} className="border rounded p-4">
                {editId === w._id ? (
                  <div className="space-y-2">
                    <input value={editTopic} onChange={(e) => setEditTopic(e.target.value)} className="w-full border rounded px-3 py-2 font-bold" />
                    <textarea value={editNote} onChange={(e) => setEditNote(e.target.value)} rows={3} className="w-full border rounded px-3 py-2" />
                    <div className="flex gap-2">
                      <button onClick={() => saveEdit(w._id)} className="bg-[#7a2530] text-white px-4 py-1 rounded text-sm">Save</button>
                      <button onClick={() => setEditId(null)} className="border px-4 py-1 rounded text-sm">Cancel</button>
                    </div>
                  </div>
                ) : (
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
                )}
              </div>
            ))}
          </div>
        )}

        <div className="border-t pt-4 space-y-2">
          <p className="text-sm font-semibold text-gray-700">Add new write-up</p>
          <input value={newTopic} onChange={(e) => setNewTopic(e.target.value)} placeholder="Topic (bold title)" className="w-full border rounded px-4 py-2" />
          <textarea value={newNote} onChange={(e) => setNewNote(e.target.value)} placeholder="Note" rows={3} className="w-full border rounded px-4 py-2" />
          <button onClick={addWriteup} className="bg-[#7a2530] text-white px-5 py-2 rounded font-semibold">+ Add Write-up</button>
          {writeupMsg && <p className="text-sm text-gray-700">{writeupMsg}</p>}
        </div>
      </div>

      {/* Applications table with expandable details */}
      <div className="bg-white rounded-lg shadow overflow-x-auto mb-6">
        <h2 className="text-lg font-bold p-4 border-b">Applications</h2>
        {applications.length === 0 ? (<p className="p-4 text-gray-500">No submissions yet.</p>) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Applicant</th>
                <th className="p-3">Role</th>
                <th className="p-3">Email</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((a) => (
                <>
                  <tr key={a._id} className="border-t align-top">
                    <td className="p-3 text-xs">{new Date(a.createdAt).toLocaleString()}</td>
                    <td className="p-3">
                      {a.firstName || a.fullName || "—"} {a.middleName || ""} {a.lastName || ""}
                    </td>
                    <td className="p-3">{a.roleApplyingFor || "—"}</td>
                    <td className="p-3 text-[#7a2530]">{a.email}</td>
                    <td className="p-3"><span className={`text-xs px-2 py-1 rounded capitalize ${appStatusColors[a.status]}`}>{a.status}</span></td>
                    <td className="p-3">
                      <button onClick={() => setOpenId(openId === a._id ? null : a._id)} className="text-[#7a2530] hover:underline text-xs">
                        {openId === a._id ? "Hide" : "View details"}
                      </button>
                      <select value={a.status} onChange={(e) => updateApp(a._id, e.target.value)} className="block text-xs border rounded px-1 py-1 mt-1">
                        <option value="new">New</option><option value="contacted">Contacted</option>
                        <option value="hired">Hired</option><option value="rejected">Rejected</option>
                      </select>
                      <button onClick={() => deleteApp(a._id)} className="block text-red-600 hover:underline text-xs mt-1">Delete</button>
                    </td>
                  </tr>
                  {openId === a._id && (
                    <tr key={a._id + "-details"} className="bg-gray-50 border-t">
                      <td colSpan={6} className="p-4 text-xs">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <p><b>First Name:</b> {a.firstName || "—"}</p>
                          <p><b>Middle Name:</b> {a.middleName || "—"}</p>
                          <p><b>Last Name:</b> {a.lastName || "—"}</p>
                          <p><b>Role Applying For:</b> {a.roleApplyingFor || "—"}</p>
                          <p><b>Address:</b> {a.address || "—"}</p>
                          <p><b>Date of Birth:</b> {a.dateOfBirth || "—"}</p>
                          <p><b>Current Employment:</b> {a.currentEmployment || "—"}</p>
                          <p><b>Phone:</b> {a.phone || "—"}</p>
                          <p><b>Email:</b> {a.email || "—"}</p>
                          <p><b>Criminal Record:</b> {a.criminalRecord}{a.criminalRecordExplanation ? " — " + a.criminalRecordExplanation : ""}</p>
                          <p><b>Permission to Work in US:</b> {a.workPermissionUS}</p>
                          <p><b>Felony Conviction:</b> {a.felonyConviction}{a.felonyExplanation ? " — " + a.felonyExplanation : ""}</p>
                          <p><b>Start Availability:</b> {a.startAvailability || "—"}</p>
                        </div>
                        <div className="flex gap-4 mt-3">
                          <a href={a.idFrontPath} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline">View ID Front</a>
                          <a href={a.idBackPath} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline">View ID Back</a>
                          {a.selfiePath && <a href={a.selfiePath} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline">View Selfie</a>}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Waitlist */}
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
