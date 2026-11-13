"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = sessionStorage.getItem("unigo_admin_session");
    if (!token) router.replace("/login");
    else setReady(true);
  }, [pathname, router]);

  if (!ready) return <div className="flex min-h-screen items-center justify-center text-sm text-[#718096]">Loading UniGo workspace...</div>;

  return <div className="min-h-screen bg-[#f5f7fb]"><Sidebar /><div className="min-h-screen lg:pl-[260px]"><Topbar /><main className="mx-auto w-full max-w-[1600px] p-5 sm:p-7 lg:p-9">{children}</main></div></div>;
}
