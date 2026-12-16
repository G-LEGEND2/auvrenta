import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";

export default function SelfViewingTerms() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [agree, setAgree] = useState(false);

  useEffect(() => {
    fetch(`/api/listing/get/${id}`).then((r) => r.json()).then(setListing).catch(() => {});
  }, [id]);

  return (
    <div className="max-w-4xl mx-auto px-4 pt-28 pb-8">
      <div className="bg-white rounded-lg shadow p-6 md:p-10">
        <p className="text-[#7a2530] text-xs tracking-[0.25em] uppercase mb-2 font-semibold">
          Private Property Viewing
        </p>
        <h1 className="text-3xl md:text-4xl font-bold mb-2">
          View Your Prospective New Home at Your Convenience
        </h1>
        <p className="text-gray-500 mb-8">{listing ? listing.title : "Loading property…"}</p>

        <div className="space-y-6 text-gray-700">
          <div>
            <h2 className="text-xl font-bold mb-2">Private Self-Guided Apartment Viewing</h2>
            <p>We understand that choosing a home is an important decision. That is why we offer prospective tenants the flexibility to schedule a private viewing and independently inspect the apartment at a convenient, approved time.</p>
            <p className="mt-3">Our secure self-viewing arrangement allows you to experience the property firsthand without waiting for an in-person appointment with a property representative.</p>
          </div>
          <div>
            <h3 className="text-lg font-bold mb-2">Why choose our self-guided viewing service?</h3>
            <ul className="list-disc pl-6 space-y-1">
              <li>Flexible appointment scheduling.</li>
              <li>Private and independent property inspection.</li>
              <li>Secure, individually assigned access credentials.</li>
              <li>Clear reservation and refund procedures.</li>
              <li>Dedicated assistance before and after your appointment.</li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-bold mb-2">How it works</h3>
            <ol className="list-decimal pl-6 space-y-2">
              <li><b>Schedule your appointment</b> — Choose an available date and time through our online booking system.</li>
              <li><b>Complete the reservation process</b> — Review the viewing security terms and complete any legally permitted reservation requirements.</li>
              <li><b>Receive your access instructions</b> — Following verification and confirmation, your unique access instructions will be emailed to you.</li>
              <li><b>Inspect the apartment</b> — Visit the property during your approved viewing window and inspect it independently.</li>
              <li><b>Decide whether to proceed</b> — Let our management team know whether you wish to continue with the rental process.</li>
            </ol>
          </div>
          <div>
            <h3 className="text-lg font-bold mb-2">Property protection and refundable security deposit</h3>
            <p>To protect the apartment, its fixtures, appliances, furnishings (where applicable), and other property belongings during private inspections, a refundable viewing security deposit may be required where permitted by applicable law.</p>
            <p className="mt-3">This measure is intended to encourage responsible use of the property and provide protection against documented loss or damage caused during the inspection.</p>
            <p className="mt-3">The viewing security deposit is separate from the rental security deposit and monthly rent. It will be handled according to the written terms provided before payment. If the inspection is completed without damage or missing property, the eligible amount will be refunded within the stated timeframe.</p>
          </div>
        </div>

        <label className="flex items-start gap-3 mt-10 bg-gray-50 border rounded p-4 cursor-pointer">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 w-4 h-4 accent-[#7a2530]" />
          <span className="text-sm text-gray-700">I understand and agree to the private self-viewing terms described above.</span>
        </label>

        <div className="flex gap-3 mt-8">
          <Link to={`/listing/${id}`} className="px-5 py-3 border rounded text-gray-700 hover:bg-gray-50 transition">Back</Link>
          <button disabled={!agree} onClick={() => navigate(`/self-viewing/schedule/${id}`)} className="flex-1 bg-[#7a2530] hover:bg-[#5e1c25] text-white font-semibold py-3 rounded disabled:opacity-40 disabled:cursor-not-allowed transition">Continue</button>
        </div>
      </div>
    </div>
  );
}
