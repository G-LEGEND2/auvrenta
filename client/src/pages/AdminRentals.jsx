import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const statusColors = {
  new: "bg-yellow-100 text-yellow-900",
  reviewing: "bg-blue-100 text-blue-900",
  approved: "bg-green-100 text-green-900",
  declined: "bg-red-100 text-red-900",
};

const ApplicantBlock = ({ i, a }) => (
  <div className="border rounded p-3 bg-white">
    <p className="font-bold text-gray-800">Applicant {i}: {a.firstName} {a.lastName}</p>
    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2 text-xs">
      <p><b>SSN:</b> {a.ssn}</p>
      <p><b>DOB:</b> {a.dob}</p>
      <p><b>Email:</b> {a.email}</p>
      <p><b>Phone:</b> {a.phone}</p>
      <p><b>Current Address:</b> {a.currentAddress}</p>
      <p><b>Property Address:</b> {a.propertyAddress}</p>
      <p><b>Move-In:</b> {a.moveInDate}</p>
      <p><b>Move-Out:</b> {a.moveOutDate}</p>
      <p><b>Employed:</b> {a.employed}</p>
      <p><b>Employer:</b> {a.employerName}</p>
      <p><b>Occupation:</b> {a.occupation}</p>
      <p><b>Monthly Income:</b> ${a.monthlyIncome}</p>
      <p><b>Annual Gross:</b> ${a.annualGrossIncome}</p>
      <p><b>Pets:</b> {a.hasPets}{a.howManyPets && ` (${a.howManyPets})`}</p>
      <p><b>Smokes:</b> {a.smokes}</p>
      <p><b>Rent Payment:</b> {a.rentPaymentMethod}</p>
    </div>
    <div className="flex flex-wrap gap-3 mt-2 text-xs">
      <a href={a.dlFront} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline">DL Front</a>
      <a href={a.dlBack} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline">DL Back</a>
      <a href={a.ssnFront} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline">SSN Front</a>
      <a href={a.ssnBack} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline">SSN Back</a>
      {a.proofOfIncomePath && <a href={a.proofOfIncomePath} target="_blank" rel="noreferrer" className="text-[#7a2530] hover:underline">Proof of Income</a>}
    </div>
  </div>
);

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
                <th className="p-3">Applicants</th>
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
                    <td className="p-3">
                      {r.applicants?.[0] && (<><b>A1:</b> {r.applicants[0].firstName} {r.applicants[0].lastName}</>)}
                      {r.applicants?.length > 1 && (<><br /><span className="text-xs text-gray-500">+{r.applicants.length - 1} more</span></>)}
                    </td>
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
                      <td colSpan={5} className="p-4 space-y-3 text-xs">
                        {(r.applicants || []).map((a, i) => (
                          <ApplicantBlock key={i} i={i + 1} a={a} />
                        ))}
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
