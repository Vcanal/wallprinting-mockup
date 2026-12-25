"use client";

import { FormEvent, useEffect, useState } from "react";

type Props = {
  businessName: string;
  styleName: string;
  onSubmit: (payload: {
    ownerName: string;
    businessName: string;
    contact: string;
    wallSize: string;
    notes: string;
  }) => Promise<void>;
};

export function QuoteForm({ businessName, styleName, onSubmit }: Props) {
  const [ownerName, setOwnerName] = useState("");
  const [name, setName] = useState(businessName);

  useEffect(() => {
    if (businessName) setName(businessName);
  }, [businessName]);
  const [contact, setContact] = useState("");
  const [wallSize, setWallSize] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("saving");
    setError("");
    try {
      await onSubmit({
        ownerName,
        businessName: name,
        contact,
        wallSize,
        notes,
      });
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Could not send the request.");
    }
  }

  if (status === "done") {
    return (
      <div className="panel p-5">
        <p className="text-sm uppercase tracking-[0.18em] text-[var(--gold)]">Request received</p>
        <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl">We’ll come measure the wall.</h3>
        <p className="mt-2 text-[var(--muted)]">
          Your {styleName} mockup is saved with the quote request. Expect a call or email to schedule the visit.
        </p>
      </div>
    );
  }

  return (
    <form className="panel grid gap-3 p-5" onSubmit={handleSubmit}>
      <div>
        <p className="text-sm uppercase tracking-[0.18em] text-[var(--gold)]">Free quote / measurement</p>
        <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl">Want this mural on the real wall?</h3>
      </div>
      <input className="field" placeholder="Owner name" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} required />
      <input className="field" placeholder="Business name" value={name} onChange={(e) => setName(e.target.value)} required />
      <input className="field" placeholder="Phone or email" value={contact} onChange={(e) => setContact(e.target.value)} required />
      <input className="field" placeholder="Approximate wall size, e.g. 12 ft × 8 ft" value={wallSize} onChange={(e) => setWallSize(e.target.value)} />
      <textarea className="field min-h-24" placeholder="Notes for the installer" value={notes} onChange={(e) => setNotes(e.target.value)} />
      {error ? <p className="text-sm text-[#e7a090]">{error}</p> : null}
      <button className="primary-btn" type="submit" disabled={status === "saving"}>
        {status === "saving" ? "Sending…" : "Request Free Quote / Measurement"}
      </button>
    </form>
  );
}
