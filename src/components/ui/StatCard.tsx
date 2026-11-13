import type { LucideIcon } from "lucide-react";

export function StatCard({ label, value, detail, icon: Icon }: { label: string; value: string; detail: string; icon: LucideIcon }) {
  return <div className="rounded-2xl border border-[#e5eaf0] bg-white p-5"><div className="flex items-start justify-between"><p className="text-sm font-medium text-[#718096]">{label}</p><span className="flex size-9 items-center justify-center rounded-xl bg-[#edf3f8] text-[#174d78]"><Icon size={18}/></span></div><p className="mt-5 text-2xl font-semibold tracking-tight text-[#10243a]">{value}</p><p className="mt-1 text-xs text-[#9aa8b6]">{detail}</p></div>;
}
