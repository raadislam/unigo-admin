"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { adminSession } from "@/lib/admin-api";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    adminSession().then(() => {
      if (active) setReady(true);
    }).catch(() => {
      if (active) router.replace("/login/");
    });
    return () => { active = false; };
  }, [pathname, router]);

  if (!ready) return <div className="flex min-h-screen items-center justify-center text-sm text-[#718096]">Checking secure session...</div>;

  return <div className="min-h-screen bg-[#f5f7fb]"><Sidebar /><div className="min-h-screen lg:pl-[260px]"><Topbar /><main className="mx-auto w-full max-w-[1600px] p-5 sm:p-7 lg:p-9">{children}</main></div></div>;
}
