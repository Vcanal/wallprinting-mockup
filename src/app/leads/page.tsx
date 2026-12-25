"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { LeadRecord } from "@/lib/types";

export default function LeadsPage() {
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/leads")
      .then(async (response) => {
        const data = (await response.json()) as { leads?: LeadRecord[]; error?: string };
        if (!response.ok) throw new Error(data.error || "Could not load leads.");
        setLeads(data.leads ?? []);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Could not load leads.");
      });
  }, []);

  return (
    <div className="studio-shell">
      <header className="mb-6 flex items-end justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--gold)]">Owner view</p>
          <h1 className="font-[family-name:var(--font-display)] text-3xl">Quote requests</h1>
        </div>
        <Link href="/" className="ghost-btn inline-flex items-center">
          Back to studio
        </Link>
      </header>

      {error ? <p className="text-[#e7a090]">{error}</p> : null}

      {leads.length === 0 && !error ? (
        <div className="panel p-6 text-[var(--muted)]">No quote requests yet. New postcard and sales leads will land here.</div>
      ) : (
        <div className="grid gap-4">
          {leads.map((lead) => (
            <article key={lead.id} className="panel grid gap-4 p-4 sm:grid-cols-[180px_1fr]">
              {lead.thumbnailUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={lead.thumbnailUrl} alt={`${lead.businessName} mockup`} className="h-36 w-full rounded-2xl object-cover" />
              ) : (
                <div className="grid h-36 place-items-center rounded-2xl bg-[#100e0c] text-sm text-[var(--muted)]">No thumbnail</div>
              )}
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[var(--gold)]">
                  {new Date(lead.createdAt).toLocaleString()} · {lead.mode}
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl">{lead.businessName}</h2>
                <p className="text-[var(--muted)]">
                  {lead.ownerName} · {lead.contact}
                </p>
                <p className="mt-2 text-sm">
                  {lead.styleName} · {lead.businessType}
                  {lead.wallSize ? ` · ${lead.wallSize}` : ""}
                </p>
                {lead.tagline ? <p className="mt-1 text-sm text-[var(--muted)]">“{lead.tagline}”</p> : null}
                {lead.notes ? <p className="mt-2 text-sm">{lead.notes}</p> : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
