import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";

export default function SelfViewingSchedule() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [alternateDate, setAlternateDate] = useState("");
  const [alternateTime, setAlternateTime] = useState("");

  useEffect(() => {
    fetch(`/api/listing/get/${id}`).then((r) => r.json()).then(setListing).catch(() => {});
  }, [id]);

  const next = (e) => {
    e.preventDefault();
    if (!preferredDate || !preferredTime) return;
    const qs = new URLSearchParams({ pd: preferredDate, pt: preferredTime, ad: alternateDate, at: alternateTime }).toString();
    navigate(`/self-viewing/form/${id}?${qs}`);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 pt-28 pb-8">
      <div className="bg-white rounded-lg shadow p-6 md:p-10">
        <p className="text-[#7a2530] text-xs tracking-[0.25em] uppercase mb-2 font-semibold">Ready to schedule your viewing?</p>
        <h1 className="text-3xl font-bold mb-1">Choose date & time</h1>
        <p className="text-gray-500 mb-8">{listing ? listing.title : "Loading…"}</p>

        <form onSubmit={next} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Preferred date *</label>
            <input type="date" required min={new Date().toISOString().split("T")[0]} value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} className="w-full border rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#7a2530]" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Preferred time *</label>
            <input type="time" required value={preferredTime} onChange={(e) => setPreferredTime(e.target.value)} className="w-full border rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#7a2530]" />
          </div>
          <div className="border-t pt-6">
            <p className="text-sm font-semibold text-gray-500 mb-3">Alternate date & time (optional)</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="date" min={new Date().toISOString().split("T")[0]} value={alternateDate} onChange={(e) => setAlternateDate(e.target.value)} className="w-full border rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#7a2530]" />
              <input type="time" value={alternateTime} onChange={(e) => setAlternateTime(e.target.value)} className="w-full border rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#7a2530]" />
            </div>
          </div>
          <div className="flex gap-3 pt-4">
            <Link to={`/self-viewing/terms/${id}`} className="px-5 py-3 border rounded text-gray-700 hover:bg-gray-50 transition">Back</Link>
            <button type="submit" disabled={!preferredDate || !preferredTime} className="flex-1 bg-[#7a2530] hover:bg-[#5e1c25] text-white font-semibold py-3 rounded disabled:opacity-40 disabled:cursor-not-allowed transition">Next</button>
          </div>
        </form>
      </div>
    </div>
  );
}
