import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

export default function SelfViewingSuccess() {
  const { ref } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch(`/api/viewing/ref/${ref}`).then((r) => r.json()).then(setData).catch(() => {});
  }, [ref]);

  return (
    <div className="max-w-2xl mx-auto px-4 pt-28 pb-8">
      <div className="bg-white rounded-lg shadow p-6 md:p-10 text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#7a2530] text-white flex items-center justify-center text-3xl font-bold mb-6">✓</div>
        <h1 className="text-3xl font-bold mb-2">Booking received</h1>
        <p className="text-gray-500 mb-8">A confirmation email has been sent to your registered address.</p>

        {data ? (
          <div className="text-left bg-gray-50 border rounded p-6 space-y-2 text-sm">
            <p><span className="text-gray-500 font-semibold">Reference:</span> <b>{data.bookingRef}</b></p>
            <p><span className="text-gray-500 font-semibold">Property:</span> {data.listingTitle}</p>
            <p><span className="text-gray-500 font-semibold">Date:</span> {data.preferredDate}</p>
            <p><span className="text-gray-500 font-semibold">Time:</span> {data.preferredTime}</p>
            <p><span className="text-gray-500 font-semibold">Email:</span> {data.email}</p>
            <p><span className="text-gray-500 font-semibold">Status:</span> <span className="capitalize">{data.status}</span></p>
          </div>
        ) : (
          <p className="text-gray-500">Loading booking…</p>
        )}

        <Link to="/" className="inline-block mt-8 px-6 py-3 bg-[#7a2530] hover:bg-[#5e1c25] text-white font-semibold rounded">Back to home</Link>
      </div>
    </div>
  );
}
