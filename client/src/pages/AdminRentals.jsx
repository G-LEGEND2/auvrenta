import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const statusColors = {
  new: "bg-yellow-100 text-yellow-900",
  reviewing: "bg-blue-100 text-blue-900",
  approved: "bg-green-100 text-green-900",
  declined: "bg-red-100 text-red-900",
};

export default function AdminRentals() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState(null);
  const token = localStorage.getItem("adminToken");

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/rental/get", { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setRows(Array.isArray(data) ? data : []);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const changeStatus = async (id, status) => {
    try {
      const res = await fetch(`/api/rental/status/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      load();
    } catch { alert("Could not update"); }
  };

  const remove = async (id) => {
    if (!confirm("Delete this application?")) return;
    try {
      const res = await fetch(`/api/rental/delete/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error();
      load();
    } catch { alert("Could not delete"); }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 pt-28 pb-12">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="text-3xl font-bold">Rental Applications</h1>
        <Link to="/admin" className="bg-[#7a2530] text-white px-4 py-2 rounded hover:bg-[#5e1c25]">← Back to dashboard</Link>
      </div>

      {loading ? (<p className="text-gray-500">Loading…</p>) : rows.length === 0 ? (
        <p className="text-gray-500">No rental applications yet.</p>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="p-3">Ref</th>
                <th className="p-3">Property</th>
                <th className="p-3">Employer</th>
                <th className="p-3">Income</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <>
                  <tr key={r._id} className="border-t align-top">
                    <td className="p-3 font-mono text-xs">{r.bookingRef}</td>
                    <td className="p-3">{r.listingTitle}</td>
                    <td className="p-3">{r.employerName} ({r.occupation})</td>
                    <td className="p-3">${r.monthlyIncome} / mo</td>
                    <td className="p-3"><span className={`text-xs px-2 py-1 rounded capitalize ${statusColors[r.status]}`}>{r.status}</span></td>
                    <td className="p-3">
                      <button onClick={() => setOpenId(openId === r._id ? null : r._id)} className="text-[#7a2530] hover:underline text-xs">
                        {openId === r._id ? "Hide" : "View"}
                      </button>
                      <select value={r.status} onChange={(e) => changeStatus(r._id, e.target.value)} className="block text-xs border rounded px-1 py-1 mt-1">
                        <option value="new">New</option><option value="reviewing">Reviewing</option>
                        <option value="approved">Approved</option><option value="declined">Declined</option>
                      </select>
                      <button onClick={() => remove(r._id)} className="block text-red-600 hover:underline text-xs mt-1">Delete</button>
                    </td>
                  </tr>
                  {openId === r._id && (
                    <tr key={r._id + "-details"} className="bg-gray-50 border-t">
                      <td colSpan={6} className="p-4 text-xs space-y-3">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          <p><b>Employed:</b> {r.employed}</p>
                          <p><b>Annual Gross:</b> {r.annualGrossIncome}</p>
                          <p><b>Pets:</b> {r.hasPets} {r.howManyPets && `(${r.howManyPets})`}</p>
                          <p><b>Smokes:</b> {r.smokes}</p>
                          <p><b>Rent Payment:</b> {r.rentPaymentMethod}</p>
                        </div>

                        <div>
                          <p className="font-bold text-gray-700 mt-3">Applicant 1 Docs</p>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-1">
                            <a href={r.a1DlFront} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline">DL Front</a>
                            <a href={r.a1DlBack} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline">DL Back</a>
                            <a href={r.a1SsnFront} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline">SSN Front</a>
                            <a href={r.a1SsnBack} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline">SSN Back</a>
                          </div>
                        </div>

                        {(r.a2DlFront || r.a2DlBack || r.a2SsnFront || r.a2SsnBack) && (
                          <div>
                            <p className="font-bold text-gray-700 mt-3">Applicant 2 Docs</p>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-1">
                              {r.a2DlFront && <a href={r.a2DlFront} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline">DL Front</a>}
                              {r.a2DlBack && <a href={r.a2DlBack} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline">DL Back</a>}
                              {r.a2SsnFront && <a href={r.a2SsnFront} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline">SSN Front</a>}
                              {r.a2SsnBack && <a href={r.a2SsnBack} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline">SSN Back</a>}
                            </div>
                          </div>
                        )}

                        {r.proofOfIncomePath && (
                          <div>
                            <p className="font-bold text-gray-700 mt-3">Proof of Income</p>
                            <a href={r.proofOfIncomePath} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline">View Proof</a>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
