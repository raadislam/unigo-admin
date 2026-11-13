"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Globe2, LockKeyhole, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("/api/admin/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Unable to sign in");
      sessionStorage.setItem("unigo_admin_session", payload.token);
      router.replace("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f7fb] p-5">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[#e5eaf0] bg-white shadow-[0_24px_80px_rgba(8,43,76,0.10)] lg:grid-cols-[1fr_0.92fr]">
        <section className="relative hidden min-h-[650px] flex-col justify-between overflow-hidden bg-[#082b4c] p-12 text-white lg:flex">
          <div className="absolute -right-28 -top-24 h-96 w-96 rounded-full border border-white/10" />
          <div className="absolute -right-12 -top-8 h-64 w-64 rounded-full border border-white/10" />
          <div className="relative flex items-center gap-3"><div className="flex size-11 items-center justify-center rounded-xl bg-white text-[#082b4c]"><Globe2 size={23} /></div><div><p className="text-xl font-bold tracking-wide">UniGo</p><p className="text-xs text-white/60">ADMINISTRATION</p></div></div>
          <div className="relative max-w-md"><p className="mb-4 text-xs font-semibold uppercase tracking-[0.24em] text-[#f08a96]">Global mobility, managed clearly</p><h1 className="text-4xl font-semibold leading-tight">One workspace for every destination.</h1><p className="mt-5 text-sm leading-7 text-white/65">Manage country information, review visa requirements and keep trusted sources at the centre of every update.</p></div>
          <div className="relative flex items-center gap-2 text-xs text-white/55"><ShieldCheck size={16} /> Secure administration workspace</div>
        </section>
        <section className="flex min-h-[650px] flex-col justify-center px-7 py-12 sm:px-12 lg:px-14">
          <div className="mb-10 flex items-center gap-3 lg:hidden"><div className="flex size-10 items-center justify-center rounded-xl bg-[#082b4c] text-white"><Globe2 /></div><span className="text-xl font-bold text-[#082b4c]">UniGo</span></div>
          <div className="mb-8"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#d7192d]">Welcome back</p><h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#10243a]">Sign in to UniGo</h2><p className="mt-2 text-sm text-[#718096]">Enter your administrator credentials to continue.</p></div>
          <form onSubmit={submit} className="space-y-5">
            <div className="space-y-2"><label htmlFor="email" className="text-sm font-medium text-[#263d52]">Email address</label><input id="email" type="email" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@unigo-bd.com" className="h-12 w-full rounded-xl border border-[#dce3eb] bg-white px-4 text-sm outline-none transition focus:border-[#7898b5] focus:ring-4 focus:ring-[#082b4c]/5" /></div>
            <div className="space-y-2"><label htmlFor="password" className="text-sm font-medium text-[#263d52]">Password</label><div className="relative"><LockKeyhole size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9aa8b6]" /><input id="password" type={visible ? "text" : "password"} required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" className="h-12 w-full rounded-xl border border-[#dce3eb] bg-white pl-11 pr-12 text-sm outline-none transition focus:border-[#7898b5] focus:ring-4 focus:ring-[#082b4c]/5" /><button type="button" onClick={() => setVisible(v => !v)} aria-label={visible ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#718096] hover:bg-[#f1f4f8]">{visible ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></div>
            <button disabled={loading} className="flex h-12 w-full items-center justify-center rounded-xl bg-[#082b4c] text-sm font-semibold text-white shadow-sm transition hover:bg-[#103d64] disabled:opacity-60">{loading ? "Signing in..." : "Sign in"}</button>
          </form>
          <p className="mt-8 text-center text-xs text-[#9aa8b6]">Authorised personnel only · UniGo Bangladesh</p>
        </section>
      </div>
    </main>
  );
}
