import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

export default function RentalApplication() {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [form, setForm] = useState({
    employed: "", employerName: "", occupation: "",
    monthlyIncome: "", annualGrossIncome: "",
    hasPets: "", howManyPets: "", smokes: "",
    rentPaymentMethod: "", certified: false,
  });
  const [files, setFiles] = useState({
    dlFront: null, dlBack: null, ssnFront: null, ssnBack: null,
    proofOfIncome: null,
  });
  const [err, setErr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [refCode, setRefCode] = useState("");

  useEffect(() => {
    fetch(`/api/listing/get/${id}`).then((r) => r.json()).then(setListing).catch(() => {});
  }, [id]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const onFile = (field) => (e) => setFiles({ ...files, [field]: e.target.files[0] });

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    if (!form.certified) return setErr("Please tick the certification.");
    const requiredFiles = [
      ["dlFront", "Driver License Front"],
      ["dlBack", "Driver License Back"],
      ["ssnFront", "SSN Card Front"],
      ["ssnBack", "SSN Card Back"],
    ];
    for (const [key, label] of requiredFiles) {
      if (!files[key]) return setErr(`Please upload ${label}.`);
    }

    setSubmitting(true);
    const fd = new FormData();
    fd.append("listingId", id);
    fd.append("certified", "true");
    Object.entries(form).forEach(([k, v]) => {
      if (k === "certified") return;
      fd.append(k, String(v));
    });
    Object.entries(files).forEach(([k, v]) => { if (v) fd.append(k, v); });

    try {
      const res = await fetch("/api/rental/create", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Submission failed");
      setRefCode(data.bookingRef);
      setDone(true);
    } catch (e) { setErr(e.message); }
    setSubmitting(false);
  };

  if (!listing) return <p className="p-8 pt-28 text-gray-500">Loading…</p>;

  if (done) {
    return (
      <div className="max-w-2xl mx-auto px-4 pt-28 pb-12">
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#7a2530] text-white flex items-center justify-center text-3xl font-bold mb-6">✓</div>
          <h1 className="text-3xl font-bold mb-3">Application Submitted</h1>
          <p className="text-gray-600 mb-2">Thank you for applying for <strong>{listing.title}</strong>.</p>
          <p className="text-gray-600 mb-6">Reference: <b>{refCode}</b></p>
          <Link to={`/listing/${id}`} className="inline-block bg-[#7a2530] text-white px-6 py-3 rounded font-semibold">Back to listing</Link>
        </div>
      </div>
    );
  }

  const UploadField = ({ field, label, hint }) => (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-1">{label} *</label>
      <div className="border-2 border-dashed border-gray-300 rounded p-4 text-center">
        <p className="text-sm text-gray-500">Upload or drag files here</p>
        <input type="file" accept="image/*,application/pdf" onChange={onFile(field)} className="mt-2 text-sm text-gray-700 w-full" />
        {files[field] && <p className="text-xs text-green-700 mt-1">✓ {files[field].name}</p>}
      </div>
      {hint && <p className="text-xs text-gray-500 mt-1">{hint}</p>}
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 pt-28 pb-16">
      <div className="bg-white rounded-lg shadow p-6 md:p-10">
        <p className="text-[#7a2530] text-xs tracking-[0.25em] uppercase mb-2 font-semibold">
          Rental Application
        </p>
        <h1 className="text-3xl md:text-4xl font-bold mb-1">Apply for {listing.title}</h1>
        <p className="text-gray-500 mb-8">{listing.location}</p>

        <form onSubmit={submit} className="space-y-8">

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">Proof of Identity</h2>
            <div className="space-y-4">
              <UploadField field="dlFront" label="Driver License - Front" hint="Please upload a clear front photo of your driver's license with all angles showing." />
              <UploadField field="dlBack" label="Driver License - Back" hint="Please upload a clear back photo of your driver's license with all angles showing." />
              <UploadField field="ssnFront" label="SSN Card - Front" hint="Please upload a clear front photo of your SSN Card with all angles showing." />
              <UploadField field="ssnBack" label="SSN Card - Back" hint="Please upload a clear back photo of your SSN Card with all angles showing." />
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">Employment &amp; Income</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Are you currently employed? *</label>
                <select name="employed" required value={form.employed} onChange={onChange} className="w-full border rounded px-3 py-2">
                  <option value="">Select one</option><option value="Yes">Yes</option><option value="No">No</option>
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div><label className="block text-sm font-semibold text-gray-700 mb-1">Employer Name *</label><input name="employerName" required value={form.employerName} onChange={onChange} className="w-full border rounded px-3 py-2" /></div>
                <div><label className="block text-sm font-semibold text-gray-700 mb-1">Occupation *</label><input name="occupation" required value={form.occupation} onChange={onChange} className="w-full border rounded px-3 py-2" /></div>
                <div><label className="block text-sm font-semibold text-gray-700 mb-1">Monthly Income *</label><input name="monthlyIncome" required value={form.monthlyIncome} onChange={onChange} className="w-full border rounded px-3 py-2" /></div>
                <div><label className="block text-sm font-semibold text-gray-700 mb-1">Annual Gross Income *</label><input name="annualGrossIncome" required value={form.annualGrossIncome} onChange={onChange} className="w-full border rounded px-3 py-2" /></div>
              </div>
              <UploadField field="proofOfIncome" label="Proof of Income - Paystub, W-2 or Bank Statement" />
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">Lifestyle &amp; Preferences</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Do you have pet(s)? *</label>
                <select name="hasPets" required value={form.hasPets} onChange={onChange} className="w-full border rounded px-3 py-2">
                  <option value="">Select one</option><option value="Yes">Yes</option><option value="No">No</option>
                </select>
              </div>
              {form.hasPets === "Yes" && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">If yes, how many? *</label>
                  <input name="howManyPets" required value={form.howManyPets} onChange={onChange} className="w-full border rounded px-3 py-2" />
                </div>
              )}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Do you smoke? *</label>
                <select name="smokes" required value={form.smokes} onChange={onChange} className="w-full border rounded px-3 py-2">
                  <option value="">Select one</option><option value="Yes">Yes</option><option value="No">No</option><option value="Occasionally">Occasionally</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Desired Rent Payment Method *</label>
                <select name="rentPaymentMethod" required value={form.rentPaymentMethod} onChange={onChange} className="w-full border rounded px-3 py-2">
                  <option value="">Select one</option>
                  <option value="Bank Payment">Bank Payment</option>
                  <option value="Chime Pay">Chime Pay</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">Accuracy Certification</h2>
            <label className="flex items-start gap-3 bg-gray-50 border rounded p-4 cursor-pointer">
              <input type="checkbox" checked={form.certified} onChange={(e) => setForm({ ...form, certified: e.target.checked })} className="mt-1 w-4 h-4 accent-[#7a2530]" />
              <span className="text-sm text-gray-700 leading-relaxed">
                I certify that the information provided in this application is true and complete to the best of my knowledge.
              </span>
            </label>
          </section>

          {err && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-4 py-2">{err}</p>}

          <button type="submit" disabled={submitting}
            className="w-full bg-[#7a2530] hover:bg-[#5e1c25] text-white font-semibold py-3 rounded disabled:opacity-40 transition">
            {submitting ? "Submitting…" : "Submit Application"}
          </button>
        </form>
      </div>
    </div>
  );
}
