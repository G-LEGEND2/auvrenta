import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

const emptyApplicant = {
  firstName: "", lastName: "", ssn: "", dob: "", email: "", phone: "",
  currentAddress: "", propertyAddress: "", moveInDate: "", moveOutDate: "",
  employed: "", employerName: "", occupation: "",
  monthlyIncome: "", annualGrossIncome: "",
  hasPets: "", howManyPets: "", smokes: "", rentPaymentMethod: "",
};

export default function RentalApplication() {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [applicants, setApplicants] = useState([{ ...emptyApplicant }]);
  const [files, setFiles] = useState({});
  const [certified, setCertified] = useState(false);
  const [err, setErr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [refCode, setRefCode] = useState("");

  useEffect(() => {
    fetch(`/api/listing/get/${id}`).then((r) => r.json()).then(setListing).catch(() => {});
  }, [id]);

  const onApplicant = (i, e) => {
    const next = [...applicants];
    next[i] = { ...next[i], [e.target.name]: e.target.value };
    setApplicants(next);
  };
  const onFile = (field) => (e) => setFiles({ ...files, [field]: e.target.files[0] });

  const addApplicant = () => {
    if (applicants.length >= 7) return;
    setApplicants([...applicants, { ...emptyApplicant }]);
  };
  const removeApplicant = (i) => {
    if (applicants.length <= 1) return;
    setApplicants(applicants.filter((_, idx) => idx !== i));
    const cleaned = { ...files };
    Object.keys(cleaned).forEach((k) => {
      if (k.startsWith(`a${i + 1}`)) delete cleaned[k];
    });
    setFiles(cleaned);
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    if (!certified) return setErr("Please tick the certification.");

    try {
      applicants.forEach((_, i) => {
        const p = `a${i + 1}`;
        ["DlFront", "DlBack", "SsnFront", "SsnBack"].forEach((f) => {
          if (!files[`${p}${f}`]) throw new Error(`Applicant ${i + 1} – missing ${f}`);
        });
      });
    } catch (e) { return setErr(e.message); }

    setSubmitting(true);
    const fd = new FormData();
    fd.append("listingId", id);
    fd.append("certified", "true");
    applicants.forEach((a, i) => {
      const p = `a${i + 1}`;
      Object.entries(a).forEach(([k, v]) => {
        fd.append(`${p}${k.charAt(0).toUpperCase() + k.slice(1)}`, v);
      });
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

  const UploadField = ({ field, label, hint, optional }) => (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-1">
        {label} {optional ? <span className="text-gray-400">(optional)</span> : "*"}
      </label>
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
        <p className="text-[#7a2530] text-xs tracking-[0.25em] uppercase mb-2 font-semibold">Rental Application</p>
        <h1 className="text-3xl md:text-4xl font-bold mb-1">Apply for {listing.title}</h1>
        <p className="text-gray-500 mb-8">{listing.location}</p>

        <form onSubmit={submit} className="space-y-8">

          {applicants.map((a, i) => {
            const p = `a${i + 1}`;
            return (
              <section key={i} className="border rounded-lg p-5 bg-gray-50 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">Applicant {i + 1}</h2>
                  {applicants.length > 1 && (
                    <button type="button" onClick={() => removeApplicant(i)} className="text-red-600 text-xs">Remove</button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div><label className="block text-sm font-semibold text-gray-700 mb-1">First Name *</label><input name="firstName" required value={a.firstName} onChange={(e) => onApplicant(i, e)} className="w-full border rounded px-3 py-2 bg-white" /></div>
                  <div><label className="block text-sm font-semibold text-gray-700 mb-1">Last Name *</label><input name="lastName" required value={a.lastName} onChange={(e) => onApplicant(i, e)} className="w-full border rounded px-3 py-2 bg-white" /></div>
                  <div><label className="block text-sm font-semibold text-gray-700 mb-1">SSN *</label><input name="ssn" required value={a.ssn} onChange={(e) => onApplicant(i, e)} className="w-full border rounded px-3 py-2 bg-white" /></div>
                  <div><label className="block text-sm font-semibold text-gray-700 mb-1">Date of Birth *</label><input type="date" name="dob" required value={a.dob} onChange={(e) => onApplicant(i, e)} className="w-full border rounded px-3 py-2 bg-white" /></div>
                  <div><label className="block text-sm font-semibold text-gray-700 mb-1">Email *</label><input type="email" name="email" required value={a.email} onChange={(e) => onApplicant(i, e)} className="w-full border rounded px-3 py-2 bg-white" /></div>
                  <div><label className="block text-sm font-semibold text-gray-700 mb-1">Phone *</label><input name="phone" required value={a.phone} onChange={(e) => onApplicant(i, e)} className="w-full border rounded px-3 py-2 bg-white" /></div>
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-2">Address &amp; Dates</p>
                  <div className="space-y-3">
                    <div><label className="block text-sm font-semibold text-gray-700 mb-1">Current Address *</label><input name="currentAddress" required value={a.currentAddress} onChange={(e) => onApplicant(i, e)} className="w-full border rounded px-3 py-2 bg-white" /></div>
                    <div><label className="block text-sm font-semibold text-gray-700 mb-1">Property Address Applying For *</label><input name="propertyAddress" required value={a.propertyAddress} onChange={(e) => onApplicant(i, e)} placeholder={listing.location} className="w-full border rounded px-3 py-2 bg-white" /></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div><label className="block text-sm font-semibold text-gray-700 mb-1">Desired Move-In Date *</label><input type="date" name="moveInDate" required value={a.moveInDate} onChange={(e) => onApplicant(i, e)} className="w-full border rounded px-3 py-2 bg-white" /></div>
                      <div><label className="block text-sm font-semibold text-gray-700 mb-1">Desired Move-Out Date *</label><input type="date" name="moveOutDate" required value={a.moveOutDate} onChange={(e) => onApplicant(i, e)} className="w-full border rounded px-3 py-2 bg-white" /></div>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-2">Employment &amp; Income</p>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Are you currently employed? *</label>
                      <select name="employed" required value={a.employed} onChange={(e) => onApplicant(i, e)} className="w-full border rounded px-3 py-2 bg-white">
                        <option value="">Select one</option><option value="Yes">Yes</option><option value="No">No</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div><label className="block text-sm font-semibold text-gray-700 mb-1">Employer Name *</label><input name="employerName" required value={a.employerName} onChange={(e) => onApplicant(i, e)} className="w-full border rounded px-3 py-2 bg-white" /></div>
                      <div><label className="block text-sm font-semibold text-gray-700 mb-1">Occupation *</label><input name="occupation" required value={a.occupation} onChange={(e) => onApplicant(i, e)} className="w-full border rounded px-3 py-2 bg-white" /></div>
                      <div><label className="block text-sm font-semibold text-gray-700 mb-1">Monthly Income *</label><input name="monthlyIncome" required value={a.monthlyIncome} onChange={(e) => onApplicant(i, e)} className="w-full border rounded px-3 py-2 bg-white" /></div>
                      <div><label className="block text-sm font-semibold text-gray-700 mb-1">Annual Gross Income *</label><input name="annualGrossIncome" required value={a.annualGrossIncome} onChange={(e) => onApplicant(i, e)} className="w-full border rounded px-3 py-2 bg-white" /></div>
                    </div>
                    <UploadField field={`${p}ProofOfIncome`} label="Proof of Income – Paystub, W-2 or Bank Statement" optional />
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-2">Proof of Identity</p>
                  <div className="space-y-4">
                    <UploadField field={`${p}DlFront`} label="Driver License - Front" hint="Clear front photo of driver's license with all angles showing." />
                    <UploadField field={`${p}DlBack`} label="Driver License - Back" hint="Clear back photo of driver's license with all angles showing." />
                    <UploadField field={`${p}SsnFront`} label="SSN Card - Front" hint="Clear front photo of SSN Card with all angles showing." />
                    <UploadField field={`${p}SsnBack`} label="SSN Card - Back" hint="Clear back photo of SSN Card with all angles showing." />
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-2">Household</p>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Do you have pet(s)? *</label>
                      <select name="hasPets" required value={a.hasPets} onChange={(e) => onApplicant(i, e)} className="w-full border rounded px-3 py-2 bg-white">
                        <option value="">Select one</option><option value="Yes">Yes</option><option value="No">No</option>
                      </select>
                    </div>
                    {a.hasPets === "Yes" && (
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">If yes, how many? *</label>
                        <input name="howManyPets" required value={a.howManyPets} onChange={(e) => onApplicant(i, e)} className="w-full border rounded px-3 py-2 bg-white" />
                      </div>
                    )}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Do you smoke? *</label>
                      <select name="smokes" required value={a.smokes} onChange={(e) => onApplicant(i, e)} className="w-full border rounded px-3 py-2 bg-white">
                        <option value="">Select one</option><option value="Yes">Yes</option><option value="No">No</option><option value="Occasionally">Occasionally</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Desired Rent Payment Method *</label>
                      <select name="rentPaymentMethod" required value={a.rentPaymentMethod} onChange={(e) => onApplicant(i, e)} className="w-full border rounded px-3 py-2 bg-white">
                        <option value="">Select one</option>
                        <option value="Bank Payment">Bank Payment</option>
                        <option value="Chime Pay">Chime Pay</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>
              </section>
            );
          })}

          <button type="button" onClick={addApplicant} disabled={applicants.length >= 7}
            className="w-full border-2 border-dashed border-[#7a2530] text-[#7a2530] py-2 rounded font-bold uppercase tracking-widest text-sm disabled:opacity-40">
            + Add Applicant ({applicants.length}/7)
          </button>

          <section className="border rounded-lg p-5 bg-gray-50">
            <h2 className="text-xl font-bold text-gray-900 mb-3">Accuracy Certification</h2>
            <label className="flex items-start gap-3 cursor-pointer">
              <input type="checkbox" checked={certified} onChange={(e) => setCertified(e.target.checked)} className="mt-1 w-4 h-4 accent-[#7a2530]" />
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
