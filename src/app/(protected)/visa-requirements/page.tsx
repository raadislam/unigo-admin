"use client";

import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-api";
import Link from "next/link";
import { ArrowUpRight, Plus, Search, SlidersHorizontal } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { VisaRequirement } from "@/types/visa";

export default function VisaRequirementsPage() {
  const [records, setRecords] = useState<VisaRequirement[]>([]);
  const [search, setSearch] = useState("");
  const [purpose, setPurpose] = useState("");
  const [status, setStatus] = useState("");
  const [published, setPublished] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ per_page: "100" });
    if (search) params.set("search", search);
    if (purpose) params.set("purpose", purpose);
    if (status) params.set("status", status);
    if (published) params.set("published", published);
    adminFetch(`/visa-requirements?${params}`).then(async response => {
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Unable to load visa requirements");
      return payload;
    }).then(payload => { if(active) { setRecords(payload.data?.data ?? []); setError(""); } }).catch(e=>active && setError(e instanceof Error ? e.message : "Unable to load visa requirements")).finally(()=>active && setLoading(false));
    return () => { active = false; };
  }, [search, purpose, status, published]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm text-[#718096]">Visa data</p><h1 className="mt-1 text-2xl font-semibold text-[#10243a]">Visa requirements</h1><p className="mt-1 text-sm text-[#718096]">Manage requirements, trusted sources and verification status.</p></div><Link href="/visa-requirements/new" className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#082b4c] px-4 text-sm font-semibold text-white hover:bg-[#103d64]"><Plus size={16} /> Add requirement</Link></div>
      <section className="rounded-2xl border border-[#e5eaf0] bg-white p-4">
        <div className="grid gap-3 lg:grid-cols-[minmax(220px,1fr)_180px_180px_160px]">
          <div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#91a0ae]" /><input value={search} onChange={e=>{ setLoading(true); setSearch(e.target.value); }} placeholder="Search destination..." className="h-10 w-full rounded-xl border border-[#e1e7ee] pl-9 pr-3 text-sm outline-none focus:border-[#8ca8c1]" /></div>
          <select value={purpose} onChange={e=>{ setLoading(true); setPurpose(e.target.value); }} className="h-10 rounded-xl border border-[#e1e7ee] bg-white px-3 text-sm text-[#526477] outline-none"><option value="">All purposes</option><option value="tourism">Tourism</option><option value="business">Business</option><option value="study">Study</option><option value="transit">Transit</option><option value="work">Work</option></select>
          <select value={status} onChange={e=>{ setLoading(true); setStatus(e.target.value); }} className="h-10 rounded-xl border border-[#e1e7ee] bg-white px-3 text-sm text-[#526477] outline-none"><option value="">All verification</option><option value="not_verified">Not verified</option><option value="pending_review">Pending review</option><option value="verified">Verified</option></select>
          <select value={published} onChange={e=>{ setLoading(true); setPublished(e.target.value); }} className="h-10 rounded-xl border border-[#e1e7ee] bg-white px-3 text-sm text-[#526477] outline-none"><option value="">All publication</option><option value="true">Published</option><option value="false">Unpublished</option></select>
        </div>
        {error && <div className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
        <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead><tr className="border-y border-[#edf0f4] text-xs uppercase tracking-wide text-[#8794a3]"><th className="px-3 py-3 font-medium">Destination</th><th className="px-3 py-3 font-medium">Passport</th><th className="px-3 py-3 font-medium">Purpose</th><th className="px-3 py-3 font-medium">Verification</th><th className="px-3 py-3 font-medium">Published</th><th className="px-3 py-3 text-right font-medium">Action</th></tr></thead><tbody className="divide-y divide-[#edf0f4]">{loading ? <tr><td colSpan={6} className="px-3 py-12 text-center text-[#8794a3]">Loading visa requirements...</td></tr> : records.map(record=><tr key={record.id} className="hover:bg-[#fafbfd]"><td className="px-3 py-3"><span className="mr-2 text-lg">{record.country?.flag_emoji || "🌐"}</span><span className="font-medium text-[#263d52]">{record.country?.name || "Unknown"}</span></td><td className="px-3 py-3 text-[#64748b]">{record.passport_nationality_iso3}</td><td className="px-3 py-3 capitalize text-[#64748b]">{record.travel_purpose}</td><td className="px-3 py-3"><StatusBadge status={record.verification_status} /></td><td className="px-3 py-3"><span className={record.is_published ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700" : "rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600"}>{record.is_published ? "Published" : "Unpublished"}</span></td><td className="px-3 py-3 text-right"><Link href={`/visa-requirements/detail/?id=${record.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d5c8d]">Review <ArrowUpRight size={14} /></Link></td></tr>)}</tbody></table></div>
        {!loading && records.length===0 && <div className="py-14 text-center"><SlidersHorizontal className="mx-auto mb-3 text-[#a0acb8]" size={25} /><p className="text-sm font-medium text-[#344b60]">No visa requirements to display</p><p className="mt-1 text-xs text-[#8794a3]">Records will appear here when they are created in the admin workspace.</p></div>}
      </section>
    </div>
  );
}
