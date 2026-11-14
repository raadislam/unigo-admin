"use client";

import { CountryFlag } from "@/components/shared/country-flag";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, FileClock, Globe2, Plus, Save, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { adminFetch } from "@/lib/admin-api";
import type { VisaRequirement, VisaRequirementSource } from "@/types/visa";

type FormState = {
  requirement_type: string;
  visa_required: string;
  visa_free_available: string;
  visa_on_arrival_available: string;
  evisa_available: string;
  maximum_permitted_stay: string;
  entry_count: string;
  application_fee: string;
  processing_time: string;
  application_channel: string;
  passport_validity_rule: string;
  blank_passport_pages_rule: string;
  return_ticket_rule: string;
  proof_of_funds_rule: string;
  accommodation_rule: string;
  travel_insurance_rule: string;
  health_requirements: string;
  transit_requirements: string;
  effective_from: string;
  effective_until: string;
  required_documents: string;
  photo_specifications: string;
  applicant_checklists: string;
};

const textFields: { key: keyof FormState; label: string; multiline?: boolean }[] = [
  { key: "requirement_type", label: "Requirement type" },
  { key: "maximum_permitted_stay", label: "Maximum permitted stay" },
  { key: "entry_count", label: "Entry count" },
  { key: "application_fee", label: "Application fee" },
  { key: "processing_time", label: "Processing time" },
  { key: "application_channel", label: "Application channel", multiline: true },
  { key: "passport_validity_rule", label: "Passport validity rule", multiline: true },
  { key: "blank_passport_pages_rule", label: "Blank passport pages", multiline: true },
  { key: "return_ticket_rule", label: "Return ticket rule", multiline: true },
  { key: "proof_of_funds_rule", label: "Proof of funds", multiline: true },
  { key: "accommodation_rule", label: "Accommodation rule", multiline: true },
  { key: "travel_insurance_rule", label: "Travel insurance", multiline: true },
  { key: "health_requirements", label: "Health requirements", multiline: true },
  { key: "transit_requirements", label: "Transit requirements", multiline: true }
];

function toDateInput(value: string | null | undefined) {
  return value ? value.slice(0, 10) : "";
}

function toForm(record: VisaRequirement): FormState {
  return {
    requirement_type: record.requirement_type || "",
    visa_required: record.visa_required === null ? "" : String(record.visa_required),
    visa_free_available: record.visa_free_available === null ? "" : String(record.visa_free_available),
    visa_on_arrival_available: record.visa_on_arrival_available === null ? "" : String(record.visa_on_arrival_available),
    evisa_available: record.evisa_available === null ? "" : String(record.evisa_available),
    maximum_permitted_stay: record.maximum_permitted_stay || "",
    entry_count: record.entry_count || "",
    application_fee: record.application_fee || "",
    processing_time: record.processing_time || "",
    application_channel: record.application_channel || "",
    passport_validity_rule: record.passport_validity_rule || "",
    blank_passport_pages_rule: record.blank_passport_pages_rule || "",
    return_ticket_rule: record.return_ticket_rule || "",
    proof_of_funds_rule: record.proof_of_funds_rule || "",
    accommodation_rule: record.accommodation_rule || "",
    travel_insurance_rule: record.travel_insurance_rule || "",
    health_requirements: record.health_requirements || "",
    transit_requirements: record.transit_requirements || "",
    effective_from: toDateInput(record.effective_from),
    effective_until: toDateInput(record.effective_until),
    required_documents: (record.required_documents || []).join("\n"),
    photo_specifications: JSON.stringify(record.photo_specifications || {}, null, 2),
    applicant_checklists: JSON.stringify(record.applicant_checklists || [], null, 2)
  };
}

function nullableBoolean(value: string) {
  return value === "" ? null : value === "true";
}

export default function VisaRequirementDetailPage() {
  const [recordId, setRecordId] = useState("");
  const [record, setRecord] = useState<VisaRequirement | null>(null);
  const [form, setForm] = useState<FormState | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState("");
  const [verification, setVerification] = useState("verified");
  const [sourceForm, setSourceForm] = useState({
    source_type: "official",
    source_name: "",
    source_url: "",
    provider_name: "",
    provider_record_id: "",
    source_last_checked_at: new Date().toISOString().slice(0, 10),
    is_primary: true,
    verification_notes: ""
  });

  const load = useCallback(async (id: string) => {
    if (!id) throw new Error("Requirement ID is missing from the page URL.");
    const response = await adminFetch(`/visa-requirements/${id}`);
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message || "Unable to load requirement");
    setRecord(payload.data);
    setForm(toForm(payload.data));
    setVerification(payload.data.verification_status);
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

  const action = async (path: string, body?: object, method = "POST") => {
    setBusy(true);
    try {
      const response = await adminFetch(`/visa-requirements/${recordId}/${path}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined
      });
      const payload = response.status === 204 ? {} : await response.json();
      if (!response.ok) throw new Error(payload.message || "Action failed");
      toast.success("Requirement updated");
      await load(recordId);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

  const saveRequirement = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form) return;
    let photoSpecifications: unknown;
    let applicantChecklists: unknown;
    try {
      photoSpecifications = JSON.parse(form.photo_specifications || "{}");
      applicantChecklists = JSON.parse(form.applicant_checklists || "[]");
      if (!photoSpecifications || typeof photoSpecifications !== "object") {
        throw new Error("Photo specifications must be a JSON object or array.");
      }
      if (!Array.isArray(applicantChecklists)) {
        throw new Error("Applicant checklists must be a JSON array.");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Invalid structured data");
      return;
    }

    const body = {
      requirement_type: form.requirement_type || null,
      visa_required: nullableBoolean(form.visa_required),
      visa_free_available: nullableBoolean(form.visa_free_available),
      visa_on_arrival_available: nullableBoolean(form.visa_on_arrival_available),
      evisa_available: nullableBoolean(form.evisa_available),
      maximum_permitted_stay: form.maximum_permitted_stay || null,
      entry_count: form.entry_count || null,
      application_fee: form.application_fee || null,
      processing_time: form.processing_time || null,
      application_channel: form.application_channel || null,
      passport_validity_rule: form.passport_validity_rule || null,
      blank_passport_pages_rule: form.blank_passport_pages_rule || null,
      return_ticket_rule: form.return_ticket_rule || null,
      proof_of_funds_rule: form.proof_of_funds_rule || null,
      accommodation_rule: form.accommodation_rule || null,
      travel_insurance_rule: form.travel_insurance_rule || null,
      health_requirements: form.health_requirements || null,
      transit_requirements: form.transit_requirements || null,
      effective_from: form.effective_from || null,
      effective_until: form.effective_until || null,
      required_documents: form.required_documents.split("\n").map(value => value.trim()).filter(Boolean),
      photo_specifications: photoSpecifications,
      applicant_checklists: applicantChecklists
    };

    setBusy(true);
    try {
      const response = await adminFetch(`/visa-requirements/${recordId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Unable to save requirement");
      toast.success("Requirement saved. Verification and publication have been reset for review.");
      await load(recordId);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save requirement");
    } finally {
      setBusy(false);
    }
  };

  const addSource = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await adminFetch(`/visa-requirements/${recordId}/sources`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...sourceForm,
          provider_name: sourceForm.provider_name || null,
          provider_record_id: sourceForm.provider_record_id || null,
          source_last_checked_at: sourceForm.source_last_checked_at || null,
          verification_notes: sourceForm.verification_notes || null
        })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Unable to add source");
      toast.success("Source added. The requirement is now unpublished pending review.");
      setSourceForm(value => ({ ...value, source_name: "", source_url: "", provider_name: "", provider_record_id: "", verification_notes: "" }));
      await load(recordId);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to add source");
    } finally {
      setBusy(false);
    }
  };

  const deleteSource = async (source: VisaRequirementSource) => {
    if (!window.confirm(`Remove source "${source.source_name || source.source_url}"?`)) return;
    setBusy(true);
    try {
      const response = await adminFetch(`/visa-requirements/${recordId}/sources/${source.id}`, { method: "DELETE" });
      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.message || "Unable to remove source");
      }
      toast.success("Source removed");
      await load(recordId);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to remove source");
    } finally {
      setBusy(false);
    }
  };

  const updateForm = (key: keyof FormState, value: string) => {
    setForm(current => current ? { ...current, [key]: value } : current);
  };

  if (loading) return <div className="py-24 text-center text-sm text-[#718096]">Loading requirement...</div>;
  if (!record || !form) return <div className="rounded-xl border border-[#e5eaf0] bg-white p-10 text-center text-sm text-[#718096]">Requirement not found.</div>;

  const primaryOfficial = record.sources?.some(source => source.source_type === "official" && source.is_primary);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/visa-requirements" className="inline-flex items-center gap-2 text-sm text-[#718096] hover:text-[#082b4c]"><ArrowLeft size={15}/> Back to requirements</Link>
        <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm text-[#718096]">Requirement #{record.id}</p>
            <h1 className="mt-1 text-2xl font-semibold text-[#10243a]"><CountryFlag iso2={record.country?.iso2} name={record.country?.name || "Destination"} className="mr-2 inline-block size-7 align-middle rounded-sm" /> {record.country?.name || "Destination"}</h1>
            <p className="mt-1 text-sm text-[#718096]">{record.passport_nationality_name} passport · {record.travel_purpose}</p>
          </div>
          <div className="flex items-center gap-2"><StatusBadge status={record.verification_status}/><span className={record.is_published ? "rounded-full bg-emerald-50 px-3 py-1 text-xs text-emerald-700" : "rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600"}>{record.is_published ? "Published" : "Unpublished"}</span></div>
        </div>
      </div>

      <form onSubmit={saveRequirement} className="space-y-5">
        <section className="rounded-2xl border border-[#e5eaf0] bg-white p-5">
          <div className="flex items-center gap-2"><Globe2 size={17} className="text-[#1d5c8d]"/><h2 className="font-semibold text-[#263d52]">Visa requirement details</h2></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {textFields.map(field => (
              <label key={field.key} className={field.multiline ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}>
                <span className="text-xs font-medium text-[#526477]">{field.label}</span>
                {field.multiline ? (
                  <textarea rows={3} value={form[field.key]} onChange={event => updateForm(field.key, event.target.value)} className="w-full rounded-xl border border-[#dce3eb] p-3 text-sm outline-none focus:border-[#8ca8c1]"/>
                ) : (
                  <input value={form[field.key]} onChange={event => updateForm(field.key, event.target.value)} className="h-10 w-full rounded-xl border border-[#dce3eb] px-3 text-sm outline-none focus:border-[#8ca8c1]"/>
                )}
              </label>
            ))}
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {([
              ["visa_required", "Visa required"],
              ["visa_free_available", "Visa-free entry"],
              ["visa_on_arrival_available", "Visa on arrival"],
              ["evisa_available", "eVisa available"]
            ] as [keyof FormState, string][]).map(([key, label]) => (
              <label key={key} className="space-y-1.5"><span className="text-xs font-medium text-[#526477]">{label}</span><select value={form[key]} onChange={event => updateForm(key, event.target.value)} className="h-10 w-full rounded-xl border border-[#dce3eb] bg-white px-3 text-sm"><option value="">Unknown / not confirmed</option><option value="true">Yes</option><option value="false">No</option></select></label>
            ))}
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5"><span className="text-xs font-medium text-[#526477]">Effective from</span><input type="date" value={form.effective_from} onChange={event => updateForm("effective_from", event.target.value)} className="h-10 w-full rounded-xl border border-[#dce3eb] px-3 text-sm"/></label>
            <label className="space-y-1.5"><span className="text-xs font-medium text-[#526477]">Effective until</span><input type="date" value={form.effective_until} onChange={event => updateForm("effective_until", event.target.value)} min={form.effective_from || undefined} className="h-10 w-full rounded-xl border border-[#dce3eb] px-3 text-sm"/></label>
          </div>
        </section>

        <section className="rounded-2xl border border-[#e5eaf0] bg-white p-5">
          <div className="flex items-center gap-2"><FileClock size={17} className="text-[#1d5c8d]"/><h2 className="font-semibold text-[#263d52]">Applicant documents and photo specifications</h2></div>
          <div className="mt-5 grid gap-5 xl:grid-cols-2">
            <label className="space-y-1.5"><span className="text-xs font-medium text-[#526477]">Required documents</span><textarea rows={10} value={form.required_documents} onChange={event => updateForm("required_documents", event.target.value)} placeholder={"Passport bio page\nRecent photograph\nProof of accommodation"} className="w-full rounded-xl border border-[#dce3eb] p-3 text-sm outline-none focus:border-[#8ca8c1]"/><span className="text-[11px] text-[#94a3b8]">Enter one document per line.</span></label>
            <label className="space-y-1.5"><span className="text-xs font-medium text-[#526477]">Photo specifications (JSON)</span><textarea rows={10} value={form.photo_specifications} onChange={event => updateForm("photo_specifications", event.target.value)} spellCheck={false} className="w-full rounded-xl border border-[#dce3eb] p-3 font-mono text-xs outline-none focus:border-[#8ca8c1]"/></label>
            <label className="space-y-1.5 xl:col-span-2"><span className="text-xs font-medium text-[#526477]">Applicant-specific checklists (JSON)</span><textarea rows={12} value={form.applicant_checklists} onChange={event => updateForm("applicant_checklists", event.target.value)} spellCheck={false} className="w-full rounded-xl border border-[#dce3eb] p-3 font-mono text-xs outline-none focus:border-[#8ca8c1]"/><span className="text-[11px] text-[#94a3b8]">Use an array of applicant types, each with documents and status values: required, conditional or if_applicable.</span></label>
          </div>
          <div className="mt-5 flex flex-col justify-between gap-3 border-t border-[#edf0f4] pt-5 sm:flex-row sm:items-center">
            <p className="max-w-2xl text-xs leading-5 text-amber-700">Saving any requirement detail automatically unpublishes the record and returns a previously verified record to pending review. It must be verified and published again.</p>
            <button disabled={busy} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#082b4c] px-5 text-sm font-semibold text-white disabled:opacity-50"><Save size={15}/>{busy ? "Saving..." : "Save requirement"}</button>
          </div>
        </section>
      </form>

      <section className="rounded-2xl border border-[#e5eaf0] bg-white p-5">
        <div className="flex items-center justify-between gap-3"><div><h2 className="font-semibold text-[#263d52]">Official and provider sources</h2><p className="mt-1 text-xs text-[#8794a3]">Keep the primary official government source clearly identified.</p></div><span className="rounded-full bg-[#edf3f8] px-2.5 py-1 text-xs text-[#285779]">{record.sources?.length || 0} sources</span></div>
        {record.sources?.length ? (
          <div className="mt-4 space-y-3">
            {record.sources.map(source => (
              <div key={source.id} className="flex flex-col justify-between gap-3 rounded-xl border border-[#edf0f4] p-4 sm:flex-row sm:items-start">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><p className="text-sm font-semibold text-[#344b60]">{source.source_name || source.source_type}</p>{source.is_primary && <span className="rounded-full bg-[#edf3f8] px-2 py-1 text-[10px] font-medium text-[#285779]">Primary</span>}<span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] text-slate-600">{source.source_type}</span></div>
                  <a href={source.source_url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 break-all text-xs text-[#1d5c8d] hover:underline">{source.source_url}<ExternalLink size={12}/></a>
                  {source.verification_notes && <p className="mt-2 text-xs leading-5 text-[#718096]">{source.verification_notes}</p>}
                  <p className="mt-1 text-[11px] text-[#94a3b8]">Last checked: {source.source_last_checked_at ? new Date(source.source_last_checked_at).toLocaleDateString() : "Not recorded"}</p>
                </div>
                <button type="button" disabled={busy} onClick={() => void deleteSource(source)} aria-label="Remove source" className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-rose-100 px-3 text-xs font-medium text-rose-700 disabled:opacity-40"><Trash2 size={13}/> Remove</button>
              </div>
            ))}
          </div>
        ) : <div className="mt-4 rounded-xl bg-[#f8fafc] p-7 text-center text-sm text-[#8794a3]">No source records attached yet.</div>}
        <form onSubmit={addSource} className="mt-5 space-y-4 border-t border-[#edf0f4] pt-5">
          <div className="flex items-center gap-2"><Plus size={16} className="text-[#1d5c8d]"/><h3 className="text-sm font-semibold text-[#344b60]">Add source evidence</h3></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1"><span className="text-xs text-[#64748b]">Source type</span><select value={sourceForm.source_type} onChange={event => setSourceForm(value => ({ ...value, source_type: event.target.value, is_primary: event.target.value === "official" ? value.is_primary : false }))} className="h-10 w-full rounded-xl border border-[#dce3eb] bg-white px-3 text-sm"><option value="official">Official government</option><option value="provider">Visa application provider</option><option value="secondary">Secondary reference</option></select></label>
            <label className="space-y-1"><span className="text-xs text-[#64748b]">Source name</span><input required value={sourceForm.source_name} onChange={event => setSourceForm(value => ({ ...value, source_name: event.target.value }))} placeholder="Immigration authority" className="h-10 w-full rounded-xl border border-[#dce3eb] px-3 text-sm"/></label>
            <label className="space-y-1 sm:col-span-2"><span className="text-xs text-[#64748b]">Source URL</span><input required type="url" value={sourceForm.source_url} onChange={event => setSourceForm(value => ({ ...value, source_url: event.target.value }))} placeholder="https://" className="h-10 w-full rounded-xl border border-[#dce3eb] px-3 text-sm"/></label>
            <label className="space-y-1"><span className="text-xs text-[#64748b]">Provider name (if applicable)</span><input value={sourceForm.provider_name} onChange={event => setSourceForm(value => ({ ...value, provider_name: event.target.value }))} className="h-10 w-full rounded-xl border border-[#dce3eb] px-3 text-sm"/></label>
            <label className="space-y-1"><span className="text-xs text-[#64748b]">Provider record ID (if applicable)</span><input value={sourceForm.provider_record_id} onChange={event => setSourceForm(value => ({ ...value, provider_record_id: event.target.value }))} className="h-10 w-full rounded-xl border border-[#dce3eb] px-3 text-sm"/></label>
            <label className="space-y-1"><span className="text-xs text-[#64748b]">Last checked</span><input type="date" value={sourceForm.source_last_checked_at} onChange={event => setSourceForm(value => ({ ...value, source_last_checked_at: event.target.value }))} className="h-10 w-full rounded-xl border border-[#dce3eb] px-3 text-sm"/></label>
            <label className="flex items-center gap-2 self-end pb-3 text-xs text-[#526477]"><input type="checkbox" checked={sourceForm.is_primary} onChange={event => setSourceForm(value => ({ ...value, is_primary: event.target.checked }))} disabled={sourceForm.source_type !== "official"}/> Primary official source</label>
            <label className="space-y-1 sm:col-span-2"><span className="text-xs text-[#64748b]">Verification notes</span><textarea rows={2} value={sourceForm.verification_notes} onChange={event => setSourceForm(value => ({ ...value, verification_notes: event.target.value }))} className="w-full rounded-xl border border-[#dce3eb] p-3 text-sm"/></label>
          </div>
          <div className="flex justify-end"><button disabled={busy} className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#dce3eb] px-4 text-sm font-semibold text-[#344b60] disabled:opacity-50"><Plus size={15}/> Add source</button></div>
        </form>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1fr_1.1fr]">
        <section className="rounded-2xl border border-[#e5eaf0] bg-white p-5">
          <div className="flex items-center gap-2"><ShieldCheck size={17} className="text-[#1d5c8d]"/><h2 className="font-semibold text-[#263d52]">Verification and publication</h2></div>
          <p className="mt-2 text-xs leading-5 text-[#8794a3]">A primary official source is mandatory before a record can be verified or published.</p>
          <div className="mt-4 space-y-2">
            <label className="text-xs font-medium text-[#526477]">Verification status</label>
            <select value={verification} onChange={event => setVerification(event.target.value)} className="h-10 w-full rounded-xl border border-[#dce3eb] bg-white px-3 text-sm"><option value="pending_review">Pending review</option><option value="verified">Verified</option><option value="not_verified">Not verified</option></select>
            <label className="block pt-2 text-xs font-medium text-[#526477]">Verification summary</label>
            <textarea value={summary} onChange={event => setSummary(event.target.value)} rows={3} placeholder="Record what was checked and which official information supports this decision..." className="w-full rounded-xl border border-[#dce3eb] p-3 text-sm outline-none focus:border-[#8ca8c1]"/>
          </div>
          <button disabled={busy || !summary.trim() || (verification === "verified" && !primaryOfficial)} onClick={() => void action("verification", { verification_status: verification, change_summary: summary })} className="mt-3 h-10 w-full rounded-xl bg-[#082b4c] px-3 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Saving..." : "Save verification"}</button>
          <div className="mt-4 border-t border-[#edf0f4] pt-4">
            <p className="text-xs text-[#718096]">Primary official source {primaryOfficial ? <span className="font-semibold text-emerald-700">attached</span> : <span className="font-semibold text-rose-700">missing</span>}</p>
            <button disabled={busy || record.is_published || record.verification_status !== "verified" || !primaryOfficial} onClick={() => void action("publish")} className="mt-3 h-10 w-full rounded-xl border border-emerald-200 bg-emerald-50 text-sm font-semibold text-emerald-800 disabled:opacity-40">Publish requirement</button>
            <button disabled={busy || !record.is_published} onClick={() => void action("unpublish")} className="mt-2 h-10 w-full rounded-xl border border-[#dce3eb] bg-white text-sm font-medium text-[#526477] disabled:opacity-40">Unpublish</button>
          </div>
        </section>

        <section className="rounded-2xl border border-[#e5eaf0] bg-white p-5">
          <div className="flex items-center justify-between"><h2 className="font-semibold text-[#263d52]">Change history</h2><span className="text-xs text-[#8794a3]">{record.histories?.length || 0} events</span></div>
          {record.histories?.length ? <div className="mt-4 space-y-4">{record.histories.map(history => <div key={history.id} className="border-l-2 border-[#dce7f0] pl-4"><p className="text-sm font-medium text-[#344b60]">{history.change_summary}</p><p className="mt-1 text-xs text-[#8794a3]">{history.changed_by || "System"} · {history.change_source} · {history.recorded_at ? new Date(history.recorded_at).toLocaleString() : "Date not recorded"}</p></div>)}</div> : <p className="mt-4 rounded-xl bg-[#f8fafc] p-5 text-center text-sm text-[#8794a3]">No history available.</p>}
        </section>
      </div>
    </div>
  );
}
