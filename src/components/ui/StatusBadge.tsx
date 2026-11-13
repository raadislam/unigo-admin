const styles: Record<string,string> = { verified: "bg-emerald-50 text-emerald-700", pending_review: "bg-amber-50 text-amber-700", not_verified: "bg-slate-100 text-slate-600" };
const labels: Record<string,string> = { verified: "Verified", pending_review: "Pending review", not_verified: "Not verified" };

export function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium ${styles[status] || styles.not_verified}`}>{labels[status] || status.replaceAll("_"," ")}</span>;
}
