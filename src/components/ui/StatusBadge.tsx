const styles: Record<string, string> = {
  verified: "bg-emerald-50 text-emerald-700",
  pending_review: "bg-amber-50 text-amber-700",
  not_verified: "bg-slate-100 text-slate-600",
  unknown: "bg-slate-100 text-slate-500"
};

const labels: Record<string, string> = {
  verified: "Verified",
  pending_review: "Pending review",
  not_verified: "Not verified",
  unknown: "Not available"
};

export function StatusBadge({ status }: { status?: string | null }) {
  const value = typeof status === "string" && status.trim() ? status.trim() : "unknown";
  const label = labels[value] || value.replace(/_/g, " ");

  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium ${styles[value] || styles.unknown}`}>
      {label}
    </span>
  );
}
