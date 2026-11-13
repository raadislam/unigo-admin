"use client";

import { FormEvent, useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";

type Country = { id: number; name: string; iso2: string; iso3: string | null; flag_emoji: string | null };

export default function NewVisaRequirementPage() {
  const router = useRouter();
  const [countries, setCountries] = useState<Country[]>([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ country_id: "", passport_nationality_iso3: "BGD", passport_nationality_name: "Bangladesh", travel_purpose: "tourism" });

  useEffect(() => {
    adminFetch("/visa-requirements/countries").then(r=>r.json()).then(payload=>setCountries(payload.data ?? [])).catch(()=>toast.error("Unable to load country directory"));
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await adminFetch("/visa-requirements", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, country_id: Number(form.country_id) }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Could not create requirement");
      toast.success("Draft requirement created");
      router.push(`/visa-requirements/detail/?id=${payload.data.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create requirement");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div><Link href="/visa-requirements" className="inline-flex items-center gap-2 text-sm text-[#718096] hover:text-[#082b4c]"><ArrowLeft size={15}/> Back to requirements</Link><p className="mt-5 text-sm text-[#718096]">Visa data</p><h1 className="mt-1 text-2xl font-semibold text-[#10243a]">Create visa requirement</h1><p className="mt-1 text-sm text-[#718096]">Start with the destination, passport nationality and travel purpose.</p></div>
      <form onSubmit={submit} className="space-y-6 rounded-2xl border border-[#e5eaf0] bg-white p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2"><label className="text-sm font-medium text-[#344b60]" htmlFor="country">Destination country</label><select id="country" required value={form.country_id} onChange={e=>setForm(v=>({...v,country_id:e.target.value}))} className="h-11 w-full rounded-xl border border-[#dce3eb] bg-white px-3 text-sm outline-none focus:border-[#8ca8c1]"><option value="">Select destination</option>{countries.map(country=><option key={country.id} value={country.id}>{country.flag_emoji || ""} {country.name} ({country.iso2})</option>)}</select></div>
          <div className="space-y-2"><label htmlFor="passport" className="text-sm font-medium text-[#344b60]">Passport nationality ISO3</label><input id="passport" required maxLength={3} value={form.passport_nationality_iso3} onChange={e=>setForm(v=>({...v,passport_nationality_iso3:e.target.value.toUpperCase()}))} className="h-11 w-full rounded-xl border border-[#dce3eb] px-3 text-sm uppercase outline-none focus:border-[#8ca8c1]"/></div>
          <div className="space-y-2"><label htmlFor="nationality" className="text-sm font-medium text-[#344b60]">Passport nationality</label><input id="nationality" required value={form.passport_nationality_name} onChange={e=>setForm(v=>({...v,passport_nationality_name:e.target.value}))} className="h-11 w-full rounded-xl border border-[#dce3eb] px-3 text-sm outline-none focus:border-[#8ca8c1]"/></div>
          <div className="space-y-2 sm:col-span-2"><label htmlFor="purpose" className="text-sm font-medium text-[#344b60]">Travel purpose</label><select id="purpose" value={form.travel_purpose} onChange={e=>setForm(v=>({...v,travel_purpose:e.target.value}))} className="h-11 w-full rounded-xl border border-[#dce3eb] bg-white px-3 text-sm outline-none focus:border-[#8ca8c1]"><option value="tourism">Tourism</option><option value="business">Business</option><option value="study">Study</option><option value="transit">Transit</option><option value="work">Work</option></select></div>
        </div>
        <div className="flex items-start gap-3 rounded-xl border border-[#e9edf2] bg-[#f8fafc] p-4"><span className="mt-0.5 size-2 rounded-full bg-amber-500"/><p className="text-xs leading-5 text-[#718096]">The new record will be saved as an unpublished draft. It will not appear on the public website until it has been verified against a primary official source and explicitly published.</p></div>
        <div className="flex justify-end gap-3 border-t border-[#edf0f4] pt-5"><Link href="/visa-requirements" className="inline-flex h-10 items-center rounded-xl border border-[#dce3eb] px-4 text-sm font-medium text-[#526477]">Cancel</Link><button disabled={saving || !countries.length} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#082b4c] px-5 text-sm font-semibold text-white disabled:opacity-50"><Save size={15}/>{saving ? "Saving..." : "Create draft"}</button></div>
      </form>
    </div>
  );
}
