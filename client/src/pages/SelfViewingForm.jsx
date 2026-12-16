import { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams, Link } from "react-router-dom";

export default function SelfViewingForm() {
  const { id } = useParams();
  const [search] = useSearchParams();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [form, setForm] = useState({
    fullName: "", email: "", phone: "", visitors: 1,
    preferredDate: search.get("pd") || "",
    preferredTime: search.get("pt") || "",
    alternateDate: search.get("ad") || "",
    alternateTime: search.get("at") || "",
  });
  const [idFront, setIdFront] = useState(null);
  const [idBack, setIdBack] = useState(null);
  const [agree, setAgree] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/listing/get/${id}`).then((r) => r.json()).then(setListing).catch(() => {});
  }, [id]);

  const onChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!idFront || !idBack) return setError("Please upload both ID front and back.");
    if (!agree) return setError("Please tick the acknowledgment.");

    setSubmitting(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    fd.append("listingId", id);
    fd.append("termsAgreed", "true");
    fd.append("infoConfirmed", "true");
    fd.append("idFront", idFront);
    fd.append("idBack", idBack);

    try {
      const res = await fetch("/api/viewing/create", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not submit");
      navigate(`/self-viewing/success/${data.bookingRef}`);
    } catch (err) { setError(err.message); }
    setSubmitting(false);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 pt-28 pb-8">
      <div className="bg-white rounded-lg shadow p-6 md:p-10">
        <p className="text-[#7a2530] text-xs tracking-[0.25em] uppercase mb-2 font-semibold">Online booking form</p>
        <h1 className="text-3xl font-bold mb-1">Complete your viewing request</h1>
        <p className="text-gray-500 mb-8">{listing ? listing.title : "Loading…"}</p>

        <form onSubmit={submit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="block text-sm font-semibold text-gray-700 mb-2">Full legal name *</label><input name="fullName" required value={form.fullName} onChange={onChange} className="w-full border rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#7a2530]" /></div>
            <div><label className="block text-sm font-semibold text-gray-700 mb-2">Email address *</label><input type="email" name="email" required value={form.email} onChange={onChange} className="w-full border rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#7a2530]" /></div>
            <div><label className="block text-sm font-semibold text-gray-700 mb-2">Phone number *</label><input name="phone" required value={form.phone} onChange={onChange} className="w-full border rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#7a2530]" /></div>
            <div><label className="block text-sm font-semibold text-gray-700 mb-2">Number of visitors *</label><input type="number" min="1" name="visitors" required value={form.visitors} onChange={onChange} className="w-full border rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#7a2530]" /></div>
            <div><label className="block text-sm font-semibold text-gray-700 mb-2">Preferred viewing date *</label><input type="date" name="preferredDate" required value={form.preferredDate} onChange={onChange} className="w-full border rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#7a2530]" /></div>
            <div><label className="block text-sm font-semibold text-gray-700 mb-2">Preferred viewing time *</label><input type="time" name="preferredTime" required value={form.preferredTime} onChange={onChange} className="w-full border rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#7a2530]" /></div>
            <div><label className="block text-sm font-semibold text-gray-700 mb-2">Alternate date (optional)</label><input type="date" name="alternateDate" value={form.alternateDate} onChange={onChange} className="w-full border rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#7a2530]" /></div>
            <div><label className="block text-sm font-semibold text-gray-700 mb-2">Alternate time (optional)</label><input type="time" name="alternateTime" value={form.alternateTime} onChange={onChange} className="w-full border rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#7a2530]" /></div>
          </div>

          <div className="border-t pt-5 space-y-4">
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest">Government-issued ID *</p>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">ID Front (image or PDF)</label>
              <input type="file" accept="image/*,application/pdf" required onChange={(e) => setIdFront(e.target.files[0])} className="w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-[#7a2530] file:text-white file:font-semibold hover:file:bg-[#5e1c25] cursor-pointer" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">ID Back (image or PDF)</label>
              <input type="file" accept="image/*,application/pdf" required onChange={(e) => setIdBack(e.target.files[0])} className="w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-[#7a2530] file:text-white file:font-semibold hover:file:bg-[#5e1c25] cursor-pointer" />
            </div>
          </div>

          <label className="flex items-start gap-3 bg-gray-50 border rounded p-4 cursor-pointer">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 w-4 h-4 accent-[#7a2530]" />
            <span className="text-sm text-gray-700 leading-relaxed">I confirm that the information provided is accurate and that I will be responsible for following the property viewing guidelines during my scheduled inspection. I understand that access credentials are assigned to the verified visitor and must not be shared with unauthorized individuals. I agree to leave the apartment in the same condition in which it was made available to me, except for ordinary incidental use.</span>
          </label>

          {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-4 py-2">{error}</p>}

          <div className="flex gap-3 pt-2">
            <Link to={`/self-viewing/schedule/${id}`} className="px-5 py-3 border rounded text-gray-700 hover:bg-gray-50 transition">Back</Link>
            <button type="submit" disabled={submitting} className="flex-1 bg-[#7a2530] hover:bg-[#5e1c25] text-white font-semibold py-3 rounded disabled:opacity-40 transition">{submitting ? "Submitting…" : "Submit booking"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
