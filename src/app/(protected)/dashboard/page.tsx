"use client";

import { CountryFlag } from "@/components/shared/country-flag";

import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-api";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpenCheck, CircleAlert, FileClock, Globe2, Plus, ShieldCheck } from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { VisaRequirement } from "@/types/visa";

export default function DashboardPage() {
  const [records, setRecords] = useState<VisaRequirement[]>([]);
  const [countryCount, setCountryCount] = useState<number | null>(null);
  const [totalRequirements, setTotalRequirements] = useState<number | null>(null);
  const [verifiedCount, setVerifiedCount] = useState<number | null>(null);
  const [pendingCount, setPendingCount] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const read = async (path: string) => {
      const response = await adminFetch(path);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Admin API request failed");
      return payload;
    };
    Promise.all([
      read("/visa-requirements?per_page=5"),
      read("/visa-requirements?per_page=1&status=verified"),
      read("/visa-requirements?per_page=1&status=pending_review"),
      read("/visa-requirements/countries"),
    ]).then(([requirements, verified, pending, countries]) => {
      if (!active) return;
      setRecords(requirements.data?.data ?? []);
      setTotalRequirements(Number(requirements.data?.total ?? 0));
      setVerifiedCount(Number(verified.data?.total ?? 0));
      setPendingCount(Number(pending.data?.total ?? 0));
      setCountryCount(Array.isArray(countries.data) ? countries.data.length : null);
      setError("");
    }).catch(() => { if (active) setError("The admin API could not be reached. Check server configuration."); });
    return () => { active = false; };
  }, []);

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm text-[#718096]">Overview</p><h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#10243a]">Dashboard</h1><p className="mt-1 text-sm text-[#718096]">Monitor destination data and visa requirement updates.</p></div><Link href="/visa-requirements/new" className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#082b4c] px-4 text-sm font-semibold text-white hover:bg-[#103d64]"><Plus size={16} /> Add requirement</Link></div>
      {error && <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Countries" value={countryCount === null ? "—" : countryCount.toLocaleString()} detail="Country directory" icon={Globe2} />
        <StatCard label="Visa requirements" value={totalRequirements === null ? "—" : totalRequirements.toLocaleString()} detail="Total records" icon={BookOpenCheck} />
        <StatCard label="Verified records" value={verifiedCount === null ? "—" : verifiedCount.toLocaleString()} detail="Verified status" icon={ShieldCheck} />
        <StatCard label="Needs review" value={pendingCount === null ? "—" : pendingCount.toLocaleString()} detail="Pending review" icon={CircleAlert} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.5fr_0.85fr]">
        <section className="overflow-hidden rounded-2xl border border-[#e5eaf0] bg-white">
          <div className="flex items-center justify-between border-b border-[#edf0f4] px-5 py-4"><div><h2 className="font-semibold text-[#10243a]">Recent visa requirements</h2><p className="mt-1 text-xs text-[#8794a3]">Latest records from your directory</p></div><Link href="/visa-requirements" className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d5c8d]">View all <ArrowUpRight size={14} /></Link></div>
          {records.length ? <div className="divide-y divide-[#edf0f4]">{records.slice(0,5).map(item => <div key={item.id} className="flex items-center justify-between gap-4 px-5 py-4"><div className="flex min-w-0 items-center gap-3"><CountryFlag iso2={item.country?.iso2} name={item.country?.name || "Destination"} className="size-7 rounded-sm" /><div className="min-w-0"><p className="truncate text-sm font-medium text-[#263d52]">{item.country?.name || "Destination"}</p><p className="mt-1 text-xs text-[#8794a3]">{item.passport_nationality_iso3} · {item.travel_purpose}</p></div></div><StatusBadge status={item.verification_status} /></div>)}</div> : <div className="px-5 py-12 text-center"><FileClock className="mx-auto mb-3 text-[#9aa8b6]" size={26} /><p className="text-sm font-medium text-[#344b60]">No visa requirements found</p><p className="mt-1 text-xs text-[#8794a3]">Create a draft to begin the verification process.</p><Link href="/visa-requirements" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#1d5c8d]">Open requirements <ArrowRight size={14} /></Link></div>}
        </section>
        <section className="rounded-2xl border border-[#e5eaf0] bg-white p-5"><h2 className="font-semibold text-[#10243a]">Quick access</h2><p className="mt-1 text-xs text-[#8794a3]">Common administration tasks</p><div className="mt-5 space-y-3">
          <Link href="/countries" className="flex items-center justify-between rounded-xl border border-[#edf0f4] p-4 transition hover:border-[#c7d7e5] hover:bg-[#f9fbfd]"><div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-lg bg-[#eaf1f7] text-[#184c75]"><Globe2 size={18} /></span><div><p className="text-sm font-semibold text-[#263d52]">Country directory</p><p className="mt-1 text-xs text-[#8794a3]">Manage destination records</p></div></div><ArrowUpRight size={16} className="text-[#91a0ae]" /></Link>
          <Link href="/visa-requirements" className="flex items-center justify-between rounded-xl border border-[#edf0f4] p-4 transition hover:border-[#c7d7e5] hover:bg-[#f9fbfd]"><div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-lg bg-[#fcebed] text-[#c51d32]"><ShieldCheck size={18} /></span><div><p className="text-sm font-semibold text-[#263d52]">Visa requirements</p><p className="mt-1 text-xs text-[#8794a3]">Review sources and status</p></div></div><ArrowUpRight size={16} className="text-[#91a0ae]" /></Link>
        </div></section>
      </div>
    </div>
  );
}
