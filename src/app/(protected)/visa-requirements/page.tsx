"use client";

import { CountryFlag } from "@/components/shared/country-flag";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, Plus, Search, SlidersHorizontal } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { adminFetch } from "@/lib/admin-api";
import type { VisaRequirement } from "@/types/visa";

type Pagination = {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
};

export default function VisaRequirementsPage() {
  const [records, setRecords] = useState<VisaRequirement[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [passport, setPassport] = useState("BGD");
  const [purpose, setPurpose] = useState("");
  const [status, setStatus] = useState("");
  const [published, setPublished] = useState("");
  const [perPage, setPerPage] = useState("25");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput.trim()), 350);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      page: String(page),
      per_page: perPage
    });
    if (search) params.set("search", search);
    if (passport.trim()) params.set("passport", passport.trim().toUpperCase());
    if (purpose) params.set("purpose", purpose);
    if (status) params.set("status", status);
    if (published) params.set("published", published);

    adminFetch(`/visa-requirements?${params.toString()}`)
      .then(async response => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.message || "Unable to load visa requirements");
        return payload;
      })
      .then(payload => {
        if (!active) return;
        const result = payload.data;
        setRecords(Array.isArray(result?.data) ? result.data : []);
        setPagination({
          current_page: Number(result?.current_page || 1),
          last_page: Number(result?.last_page || 1),
          per_page: Number(result?.per_page || Number(perPage)),
          total: Number(result?.total || 0),
          from: result?.from ?? null,
          to: result?.to ?? null
        });
      })
      .catch(reason => {
        if (active) {
          setRecords([]);
          setPagination(null);
          setError(reason instanceof Error ? reason.message : "Unable to load visa requirements");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, passport, purpose, status, published, perPage, page]);

  const resetFilters = () => {
    setLoading(true);
    setError("");
    setSearchInput("");
    setSearch("");
    setPassport("");
    setPurpose("");
    setStatus("");
    setPublished("");
    setPerPage("25");
    setPage(1);
  };

  const updateFilter = (setter: (value: string) => void) => (value: string) => {
    setLoading(true);
    setError("");
    setter(value);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-[#718096]">Visa data workspace</p>
          <h1 className="mt-1 text-2xl font-semibold text-[#10243a]">Visa requirements</h1>
          <p className="mt-1 text-sm text-[#718096]">Review destination rules, source evidence, verification and publication status.</p>
        </div>
        <Link href="/visa-requirements/new" className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#082b4c] px-4 text-sm font-semibold text-white hover:bg-[#103d64]">
          <Plus size={16} /> Add requirement
        </Link>
      </div>

      <section className="rounded-2xl border border-[#e5eaf0] bg-white p-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1.4fr)_130px_150px_160px_160px]">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#91a0ae]" />
            <input value={searchInput} onChange={event => { setLoading(true); setError(""); setSearchInput(event.target.value); setPage(1); }} placeholder="Search destination or ISO code" className="h-10 w-full rounded-xl border border-[#e1e7ee] pl-9 pr-3 text-sm outline-none focus:border-[#8ca8c1]" />
          </div>
          <input value={passport} onChange={event => updateFilter(setPassport)(event.target.value.replace(/[^a-z]/gi, "").slice(0, 3).toUpperCase())} placeholder="Passport ISO3" maxLength={3} aria-label="Passport nationality ISO3" className="h-10 rounded-xl border border-[#e1e7ee] px-3 text-sm uppercase outline-none focus:border-[#8ca8c1]" />
          <select value={purpose} onChange={event => updateFilter(setPurpose)(event.target.value)} aria-label="Travel purpose" className="h-10 rounded-xl border border-[#e1e7ee] bg-white px-3 text-sm text-[#526477] outline-none">
            <option value="">All purposes</option>
            <option value="tourism">Tourism</option>
            <option value="business">Business</option>
            <option value="study">Study</option>
            <option value="transit">Transit</option>
            <option value="work">Work</option>
          </select>
          <select value={status} onChange={event => updateFilter(setStatus)(event.target.value)} aria-label="Verification status" className="h-10 rounded-xl border border-[#e1e7ee] bg-white px-3 text-sm text-[#526477] outline-none">
            <option value="">All verification</option>
            <option value="not_verified">Not verified</option>
            <option value="pending_review">Pending review</option>
            <option value="verified">Verified</option>
          </select>
          <select value={published} onChange={event => updateFilter(setPublished)(event.target.value)} aria-label="Publication status" className="h-10 rounded-xl border border-[#e1e7ee] bg-white px-3 text-sm text-[#526477] outline-none">
            <option value="">All publication</option>
            <option value="true">Published</option>
            <option value="false">Unpublished</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <button onClick={resetFilters} className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748b] hover:text-[#082b4c]">
            <SlidersHorizontal size={14} /> Clear filters
          </button>
          <label className="flex items-center gap-2 text-xs text-[#718096]">
            Rows per page
            <select value={perPage} onChange={event => updateFilter(setPerPage)(event.target.value)} className="h-8 rounded-lg border border-[#e1e7ee] bg-white px-2 text-xs text-[#344b60]">
              <option value="25">25</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </label>
        </div>

        {error && <div role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-y border-[#edf0f4] text-xs uppercase tracking-wide text-[#8794a3]">
                <th className="px-3 py-3 font-medium">Destination</th>
                <th className="px-3 py-3 font-medium">Passport</th>
                <th className="px-3 py-3 font-medium">Purpose</th>
                <th className="px-3 py-3 font-medium">Verification</th>
                <th className="px-3 py-3 font-medium">Publication</th>
                <th className="px-3 py-3 font-medium">Sources</th>
                <th className="px-3 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf0f4]">
              {loading ? (
                <tr><td colSpan={7} className="px-3 py-12 text-center text-[#8794a3]">Loading visa requirements...</td></tr>
              ) : records.map(record => (
                <tr key={record.id} className="hover:bg-[#fafbfd]">
                  <td className="px-3 py-3">
                    <CountryFlag iso2={record.country?.iso2} name={record.country?.name || "Unknown"} className="mr-2 inline-block size-6 align-middle rounded-sm" />
                    <span className="font-medium text-[#263d52]">{record.country?.name || "Unknown"}</span>
                    <span className="ml-2 text-xs text-[#94a3b8]">{record.country?.iso2 || ""}</span>
                  </td>
                  <td className="px-3 py-3 text-[#64748b]">{record.passport_nationality_iso3}</td>
                  <td className="px-3 py-3 capitalize text-[#64748b]">{record.travel_purpose}</td>
                  <td className="px-3 py-3"><StatusBadge status={record.verification_status} /></td>
                  <td className="px-3 py-3">
                    <span className={record.is_published ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700" : "rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600"}>{record.is_published ? "Published" : "Unpublished"}</span>
                  </td>
                  <td className="px-3 py-3 text-xs text-[#64748b]">{record.sources?.length ?? 0}</td>
                  <td className="px-3 py-3 text-right">
                    <Link href={`/visa-requirements/detail/?id=${record.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d5c8d]">Review <ArrowUpRight size={14} /></Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!loading && records.length === 0 && !error && (
          <div className="py-14 text-center">
            <SlidersHorizontal className="mx-auto mb-3 text-[#a0acb8]" size={25} />
            <p className="text-sm font-medium text-[#344b60]">No visa requirements found</p>
            <p className="mt-1 text-xs text-[#8794a3]">Try changing the filters or create a new draft requirement.</p>
          </div>
        )}

        <div className="mt-4 flex flex-col justify-between gap-3 border-t border-[#edf0f4] pt-4 sm:flex-row sm:items-center">
          <p className="text-xs text-[#8794a3]">
            {pagination?.total ? `Showing ${pagination.from ?? 0}–${pagination.to ?? 0} of ${pagination.total} requirements` : "No records"}
          </p>
          <div className="flex items-center justify-end gap-2">
            <span className="mr-2 text-xs text-[#8794a3]">Page {pagination?.current_page ?? page} of {pagination?.last_page ?? 1}</span>
            <button disabled={loading || page <= 1} onClick={() => setPage(value => Math.max(1, value - 1))} aria-label="Previous page" className="inline-flex size-9 items-center justify-center rounded-lg border border-[#dce3eb] text-[#526477] disabled:opacity-40"><ChevronLeft size={16} /></button>
            <button disabled={loading || !pagination || page >= pagination.last_page} onClick={() => setPage(value => value + 1)} aria-label="Next page" className="inline-flex size-9 items-center justify-center rounded-lg border border-[#dce3eb] text-[#526477] disabled:opacity-40"><ChevronRight size={16} /></button>
          </div>
        </div>
      </section>
      <Link href="/countries" className="inline-flex items-center gap-2 text-xs font-medium text-[#64748b] hover:text-[#082b4c]"><ArrowLeft size={13} /> Country directory</Link>
    </div>
  );
}
