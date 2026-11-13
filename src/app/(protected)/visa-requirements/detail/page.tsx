"use client";

import { useCallback, useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-api";
import Link from "next/link";
import { ArrowLeft, ExternalLink, FileClock, Globe2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { VisaRequirement } from "@/types/visa";
export default function VisaRequirementDetailPage() {
  const [recordId, setRecordId] = useState("");
  const [record, setRecord] = useState<VisaRequirement | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState("");
  const [verification, setVerification] = useState("verified");

  const load = useCallback(async (id: string) => {
    if (!id) throw new Error("Requirement ID is missing from the page URL.");
    const response = await adminFetch(`/visa-requirements/${id}`);
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message || "Unable to load requirement");
    setRecord(payload.data);
  }, []);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      const id = new URLSearchParams(window.location.search).get("id") || "";
      setRecordId(id);
      if (!id) {
        toast.error("Requirement ID is missing from the page URL.");
        setLoading(false);
        return;
      }
      load(id)
        .catch(error => {
          if (active) toast.error(error instanceof Error ? error.message : "Unable to load requirement");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [load]);

  const action = async (path: string, body?: object) => {
    setBusy(true);
    try {
      const response = await adminFetch(`/visa-requirements/${recordId}/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Action failed");
      toast.success("Requirement updated");
      await load(recordId);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="py-24 text-center text-sm text-[#718096]">Loading requirement...</div>;
  if (!record) return <div className="rounded-xl border border-[#e5eaf0] bg-white p-10 text-center text-sm text-[#718096]">Requirement not found.</div>;

  const primaryOfficial = record.sources?.some(source => source.source_type === "official" && source.is_primary);

  return (
    <div className="space-y-6">
      <div><Link href="/visa-requirements" className="inline-flex items-center gap-2 text-sm text-[#718096] hover:text-[#082b4c]"><ArrowLeft size={15}/> Back to requirements</Link><div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-sm text-[#718096]">Requirement #{record.id}</p><h1 className="mt-1 text-2xl font-semibold text-[#10243a]">{record.country?.flag_emoji || "🌐"} {record.country?.name || "Destination"}</h1><p className="mt-1 text-sm text-[#718096]">{record.passport_nationality_name} passport · {record.travel_purpose}</p></div><div className="flex items-center gap-2"><StatusBadge status={record.verification_status}/><span className={record.is_published?"rounded-full bg-emerald-50 px-3 py-1 text-xs text-emerald-700":"rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600"}>{record.is_published?"Published":"Unpublished"}</span></div></div></div>
      <div className="grid gap-5 xl:grid-cols-[1.3fr_0.8fr]">
        <section className="space-y-5">
          <div className="rounded-2xl border border-[#e5eaf0] bg-white p-5"><div className="flex items-center gap-2"><Globe2 size={17} className="text-[#1d5c8d]"/><h2 className="font-semibold text-[#263d52]">Requirement summary</h2></div><dl className="mt-5 grid gap-4 sm:grid-cols-2">{[["Requirement type",record.requirement_type],["Maximum stay",record.maximum_permitted_stay],["Entry count",record.entry_count],["Application fee",record.application_fee],["Processing time",record.processing_time],["Application channel",record.application_channel]].map(([label,value])=><div key={label}><dt className="text-xs text-[#8794a3]">{label}</dt><dd className="mt-1 text-sm font-medium text-[#344b60]">{value || "Not specified"}</dd></div>)}</dl><div className="mt-5 grid gap-3 border-t border-[#edf0f4] pt-5 sm:grid-cols-2">{[["Visa required",record.visa_required],["Visa free",record.visa_free_available],["Visa on arrival",record.visa_on_arrival_available],["eVisa",record.evisa_available]].map(([label,value])=><div key={String(label)} className="flex items-center justify-between rounded-xl bg-[#f8fafc] px-3 py-2.5"><span className="text-xs text-[#64748b]">{String(label)}</span><span className="text-xs font-semibold text-[#344b60]">{value===null?"Unknown":value?"Yes":"No"}</span></div>)}</div></div>
          <div className="rounded-2xl border border-[#e5eaf0] bg-white p-5"><div className="flex items-center justify-between"><div><h2 className="font-semibold text-[#263d52]">Official and provider sources</h2><p className="mt-1 text-xs text-[#8794a3]">Evidence attached to this requirement</p></div><span className="rounded-full bg-[#edf3f8] px-2.5 py-1 text-xs text-[#285779]">{record.sources?.length || 0} sources</span></div>{record.sources?.length ? <div className="mt-4 space-y-3">{record.sources.map(source=><div key={source.id} className="rounded-xl border border-[#edf0f4] p-4"><div className="flex items-center justify-between gap-2"><p className="text-sm font-semibold text-[#344b60]">{source.source_name || source.source_type}</p><div className="flex gap-2">{source.is_primary&&<span className="rounded-full bg-[#edf3f8] px-2 py-1 text-[10px] font-medium text-[#285779]">Primary</span>}<span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] text-slate-600">{source.source_type}</span></div></div><a href={source.source_url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 break-all text-xs text-[#1d5c8d] hover:underline">{source.source_url}<ExternalLink size={12}/></a>{source.verification_notes&&<p className="mt-2 text-xs leading-5 text-[#718096]">{source.verification_notes}</p>}</div>)}</div> : <div className="mt-4 rounded-xl bg-[#f8fafc] p-7 text-center text-sm text-[#8794a3]">No source records attached yet.</div>}</div>
          <div className="rounded-2xl border border-[#e5eaf0] bg-white p-5"><div className="flex items-center gap-2"><FileClock size={17} className="text-[#1d5c8d]"/><h2 className="font-semibold text-[#263d52]">Requirement notes</h2></div><dl className="mt-4 space-y-4">{[["Passport validity",record.passport_validity_rule],["Blank passport pages",record.blank_passport_pages_rule],["Return ticket",record.return_ticket_rule],["Proof of funds",record.proof_of_funds_rule],["Accommodation",record.accommodation_rule],["Travel insurance",record.travel_insurance_rule],["Health requirements",record.health_requirements],["Transit requirements",record.transit_requirements]].map(([label,value])=><div key={String(label)}><dt className="text-xs font-medium text-[#8794a3]">{String(label)}</dt><dd className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#526477]">{value||"Not specified"}</dd></div>)}</dl></div>
        </section>
        <aside className="space-y-5">
          <section className="rounded-2xl border border-[#e5eaf0] bg-white p-5"><div className="flex items-center gap-2"><ShieldCheck size={17} className="text-[#1d5c8d]"/><h2 className="font-semibold text-[#263d52]">Verification & publication</h2></div><p className="mt-2 text-xs leading-5 text-[#8794a3]">A primary official source is required before a record can be marked verified and published.</p><div className="mt-5 space-y-2"><label className="text-xs font-medium text-[#526477]">Verification status</label><select value={verification} onChange={e=>setVerification(e.target.value)} className="h-10 w-full rounded-xl border border-[#dce3eb] bg-white px-3 text-sm"><option value="pending_review">Pending review</option><option value="verified">Verified</option><option value="not_verified">Not verified</option></select><label className="block pt-2 text-xs font-medium text-[#526477]">Verification summary</label><textarea value={summary} onChange={e=>setSummary(e.target.value)} rows={3} placeholder="Record what was checked and which official information supports this decision..." className="w-full rounded-xl border border-[#dce3eb] p-3 text-sm outline-none focus:border-[#8ca8c1]"/></div><button disabled={busy||!summary.trim()} onClick={()=>action("verification",{verification_status:verification,change_summary:summary})} className="mt-3 h-10 w-full rounded-xl bg-[#082b4c] px-3 text-sm font-semibold text-white disabled:opacity-50">{busy?"Saving...":"Save verification"}</button><div className="mt-4 border-t border-[#edf0f4] pt-4"><p className="text-xs text-[#718096]">Primary official source {primaryOfficial?<span className="font-semibold text-emerald-700">attached</span>:<span className="font-semibold text-rose-700">missing</span>}</p><button disabled={busy||record.is_published||record.verification_status!=="verified"||!primaryOfficial} onClick={()=>action("publish")} className="mt-3 h-10 w-full rounded-xl border border-emerald-200 bg-emerald-50 text-sm font-semibold text-emerald-800 disabled:opacity-40">Publish requirement</button><button disabled={busy||!record.is_published} onClick={()=>action("unpublish")} className="mt-2 h-10 w-full rounded-xl border border-[#dce3eb] bg-white text-sm font-medium text-[#526477] disabled:opacity-40">Unpublish</button></div></section>
          <section className="rounded-2xl border border-[#e5eaf0] bg-white p-5"><h2 className="font-semibold text-[#263d52]">Record information</h2><dl className="mt-4 space-y-3 text-xs"><div className="flex justify-between gap-3"><dt className="text-[#8794a3]">Requirement ID</dt><dd className="font-medium text-[#526477]">#{record.id}</dd></div><div className="flex justify-between gap-3"><dt className="text-[#8794a3]">Country ID</dt><dd className="font-medium text-[#526477]">{record.country_id}</dd></div><div className="flex justify-between gap-3"><dt className="text-[#8794a3]">Last updated</dt><dd className="font-medium text-[#526477]">{new Date(record.updated_at).toLocaleString()}</dd></div></dl></section>
        </aside>
      </div>
    </div>
  );
}
