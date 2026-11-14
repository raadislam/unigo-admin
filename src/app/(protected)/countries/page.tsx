"use client";

import { CountryFlag } from "@/components/shared/country-flag";

import { useEffect, useMemo, useState } from "react";
import { adminFetch } from "@/lib/admin-api";
import { Globe2, RefreshCw, Search } from "lucide-react";

type Country = { id: number; name: string; iso2: string; iso3: string | null };

export default function CountriesPage() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await adminFetch("/visa-requirements/countries");
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Unable to load countries");
      setCountries(payload.data ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load countries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  const filtered = useMemo(() => countries.filter(country => [country.name, country.iso2, country.iso3 ?? ""].join(" ").toLowerCase().includes(search.toLowerCase())), [countries, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm text-[#718096]">Directory</p><h1 className="mt-1 text-2xl font-semibold text-[#10243a]">Countries</h1><p className="mt-1 text-sm text-[#718096]">Browse the destination records available in UniGo.</p></div><button onClick={load} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#dce3eb] bg-white px-4 text-sm font-medium text-[#344b60] hover:bg-[#f8fafc]"><RefreshCw size={15} /> Refresh</button></div>
      <div className="rounded-2xl border border-[#e5eaf0] bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="relative w-full sm:max-w-sm"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#91a0ae]" /><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search country or ISO code" className="h-10 w-full rounded-xl border border-[#e1e7ee] pl-9 pr-3 text-sm outline-none focus:border-[#8ca8c1]" /></div><p className="text-xs text-[#8794a3]">{filtered.length} of {countries.length} countries</p></div>
        {error && <div className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
        <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead><tr className="border-y border-[#edf0f4] text-xs uppercase tracking-wide text-[#8794a3]"><th className="px-3 py-3 font-medium">Country</th><th className="px-3 py-3 font-medium">ISO 2</th><th className="px-3 py-3 font-medium">ISO 3</th><th className="px-3 py-3 font-medium">Record</th></tr></thead><tbody className="divide-y divide-[#edf0f4]">{loading ? <tr><td colSpan={4} className="px-3 py-12 text-center text-[#8794a3]">Loading countries...</td></tr> : filtered.map(country=><tr key={country.id} className="hover:bg-[#fafbfd]"><td className="px-3 py-3"><CountryFlag iso2={country.iso2} name={country.name} className="mr-3 inline-block size-7 align-middle rounded-sm" /><span className="font-medium text-[#263d52]">{country.name}</span></td><td className="px-3 py-3 text-[#64748b]">{country.iso2}</td><td className="px-3 py-3 text-[#64748b]">{country.iso3 || "—"}</td><td className="px-3 py-3"><span className="rounded-full bg-[#f1f4f8] px-2.5 py-1 text-xs text-[#64748b]">Directory record</span></td></tr>)}</tbody></table></div>
        {!loading && filtered.length===0 && <div className="py-12 text-center"><Globe2 className="mx-auto mb-2 text-[#a0acb8]" /><p className="text-sm text-[#718096]">No matching countries.</p></div>}
      </div>
    </div>
  );
}
