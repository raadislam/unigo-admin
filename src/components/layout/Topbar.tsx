"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Bell, ChevronDown, LogOut, Menu, Search, UserCircle2 } from "lucide-react";
import { adminLogout } from "@/lib/admin-api";

const titles: Record<string,string> = { "/dashboard":"Overview", "/countries":"Country directory", "/visa-requirements":"Visa requirements" };

export function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open,setOpen]=useState(false);
  const title = titles[pathname] || (pathname.startsWith("/visa-requirements/") ? "Requirement details" : "UniGo Admin");
  const logout = async () => { try { await adminLogout(); } finally { router.replace("/login/"); } };

  return (
    <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-[#e6ebf1] bg-white/95 px-5 backdrop-blur sm:px-8">
      <div className="flex items-center gap-3"><button className="rounded-lg p-2 text-[#718096] hover:bg-[#f3f6f9] lg:hidden" aria-label="Open menu"><Menu size={20}/></button><div><p className="text-[11px] font-medium text-[#9aa8b6]">UniGo workspace</p><h1 className="text-sm font-semibold text-[#263d52]">{title}</h1></div></div>
      <div className="flex items-center gap-2 sm:gap-4"><div className="hidden size-9 items-center justify-center rounded-full bg-[#f3f6f9] text-[#718096] sm:flex"><Search size={16}/></div><button className="relative flex size-9 items-center justify-center rounded-full text-[#718096] hover:bg-[#f3f6f9]" aria-label="Notifications"><Bell size={18}/><span className="absolute right-2 top-2 size-1.5 rounded-full bg-[#d7192d]"/></button><div className="relative"><button onClick={()=>setOpen(v=>!v)} className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-[#f6f8fa]"><span className="flex size-8 items-center justify-center rounded-full bg-[#eaf1f7] text-[#184c75]"><UserCircle2 size={19}/></span><span className="hidden text-left sm:block"><span className="block text-xs font-semibold text-[#344b60]">Administrator</span><span className="block text-[10px] text-[#9aa8b6]">UniGo Admin</span></span><ChevronDown size={14} className="hidden text-[#9aa8b6] sm:block"/></button>{open&&<div className="absolute right-0 top-12 w-44 rounded-xl border border-[#e5eaf0] bg-white p-1.5 shadow-lg"><button onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-medium text-[#526477] hover:bg-[#f4f7fa]"><LogOut size={15}/> Sign out</button></div>}</div></div>
    </header>
  );
}
