"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { adminSession } from "@/lib/admin-api";

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    adminSession()
      .then(() => {
        if (active) {
          setReady(true);
          setError("");
        }
      })
      .catch(reason => {
        if (!active) return;

        if (reason instanceof Error && reason.message === "Unauthenticated") {
          router.replace("/login/");
          return;
        }

        setError(reason instanceof Error ? reason.message : "Unable to verify your secure session.");
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [attempt, router]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f7fb] px-5">
        <div className="w-full max-w-md rounded-2xl border border-[#e5eaf0] bg-white p-8 text-center shadow-sm">
          <p className="text-sm font-semibold text-[#10243a]">{error ? "Unable to connect securely" : "Checking secure session..."}</p>
          {error && <p className="mt-2 text-sm leading-6 text-[#718096]">{error}</p>}
          {checking && <div className="mx-auto mt-5 h-1.5 w-32 overflow-hidden rounded-full bg-[#e8edf3]"><div className="h-full w-1/2 animate-pulse rounded-full bg-[#1d5c8d]" /></div>}
          {!checking && error && <button type="button" onClick={() => { setError(""); setChecking(true); setAttempt(value => value + 1); }} className="mt-5 h-10 rounded-xl bg-[#082b4c] px-5 text-sm font-semibold text-white">Try again</button>}
        </div>
      </div>
    );
  }

  return <div className="min-h-screen bg-[#f5f7fb]"><Sidebar /><div className="min-h-screen lg:pl-[260px]"><Topbar /><main className="mx-auto w-full max-w-[1600px] p-5 sm:p-7 lg:p-9">{children}</main></div></div>;
}
