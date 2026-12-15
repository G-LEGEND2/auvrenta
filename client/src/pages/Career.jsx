import { useEffect, useState } from "react";

export default function Career() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  // closed-state waitlist
  const [waitEmail, setWaitEmail] = useState("");
  const [waitMsg, setWaitMsg] = useState("");

  // open-state uploads
  const [idFront, setIdFront] = useState(null);
  const [idBack, setIdBack] = useState(null);
  const [selfie, setSelfie] = useState(null);
  const [uploadErr, setUploadErr] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch("/api/career/settings")
      .then((r) => r.json())
      .then(setSettings)
      .catch(() => {});
    setLoading(false);
  }, []);

  const submitWaitlist = async (e) => {
    e.preventDefault();
    setWaitMsg("");
    try {
      const res = await fetch("/api/career/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: waitEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setWaitMsg("✅ You're on the list. We'll contact you when applications open.");
      setWaitEmail("");
    } catch (err) {
      setWaitMsg("❌ " + err.message);
    }
  };

  const submitIds = async (e) => {
    e.preventDefault();
    setUploadErr("");
    if (!idFront || !idBack) {
      setUploadErr("Please upload both ID front and back.");
      return;
    }
    if (settings.requireSelfie && !selfie) {
      setUploadErr("Please upload the photo holding your ID.");
      return;
    }

    setUploading(true);
    const fd = new FormData();
    fd.append("idFront", idFront);
    fd.append("idBack", idBack);
    if (selfie) fd.append("selfie", selfie);

    try {
      const res = await fetch("/api/career/apply", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Upload failed");

      // Redirect to admin-provided form URL
      if (settings.formUrl) {
        window.location.href = settings.formUrl;
      } else {
        setUploadErr("No application form URL configured. Contact admin.");
      }
    } catch (err) {
      setUploadErr(err.message);
    }
    setUploading(false);
  };

  if (loading) return <p className="p-8 text-gray-500">Loading…</p>;
  if (!settings) return <p className="p-8 text-red-600">Could not load career status.</p>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-white rounded-lg shadow p-6 md:p-10">
        <p className="text-[#7a2530] text-xs tracking-[0.25em] uppercase mb-2 font-semibold">
          Careers at Auvrenta
        </p>
        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          {settings.isOpen ? "Join Our Team" : "Career Applications"}
        </h1>

        {!settings.isOpen ? (
          <>
            <p className="text-gray-600 mb-6">
              Career applications are currently closed. Check back later, or drop
              your email so we can contact you when positions open.
            </p>

            <form onSubmit={submitWaitlist} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Your email address
                </label>
                <input
                  type="email"
                  required
                  value={waitEmail}
                  onChange={(e) => setWaitEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full border rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#7a2530]"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-[#7a2530] hover:bg-[#5e1c25] text-white font-semibold py-3 rounded transition"
              >
                Notify Me
              </button>
              {waitMsg && (
                <p className="text-sm text-gray-700 bg-gray-50 border rounded px-4 py-2">
                  {waitMsg}
                </p>
              )}
            </form>
          </>
        ) : (
          <>
            <p className="text-gray-600 mb-6">
              To proceed with your application, please upload your
              government-issued ID. You will be redirected to the application
              form on the next step.
            </p>

            <form onSubmit={submitIds} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  ID Front *
                </label>
                <input
                  type="file"
                  accept="image/*"
                  required
                  onChange={(e) => setIdFront(e.target.files[0])}
                  className="w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-[#7a2530] file:text-white file:font-semibold hover:file:bg-[#5e1c25] cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  ID Back *
                </label>
                <input
                  type="file"
                  accept="image/*"
                  required
                  onChange={(e) => setIdBack(e.target.files[0])}
                  className="w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-[#7a2530] file:text-white file:font-semibold hover:file:bg-[#5e1c25] cursor-pointer"
                />
              </div>

              {settings.requireSelfie && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Photo of you holding your ID *
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    required
                    onChange={(e) => setSelfie(e.target.files[0])}
                    className="w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-[#7a2530] file:text-white file:font-semibold hover:file:bg-[#5e1c25] cursor-pointer"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Make sure your face and ID are clearly visible.
                  </p>
                </div>
              )}

              {uploadErr && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-4 py-2">
                  {uploadErr}
                </p>
              )}

              <button
                type="submit"
                disabled={uploading}
                className="w-full bg-[#7a2530] hover:bg-[#5e1c25] text-white font-semibold py-3 rounded disabled:opacity-40 transition"
              >
                {uploading ? "Submitting…" : "Continue to Application Form"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
