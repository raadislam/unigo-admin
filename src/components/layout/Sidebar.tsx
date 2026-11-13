"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Globe2, LayoutDashboard, PanelLeftClose, Plane, ShieldCheck } from "lucide-react";

const navigation = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Countries", href: "/countries", icon: Globe2 },
  { label: "Visa requirements", href: "/visa-requirements", icon: ShieldCheck },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  return (
    <aside className={`fixed inset-y-0 left-0 z-30 hidden border-r border-[#e6ebf1] bg-white transition-all duration-200 lg:flex lg:flex-col ${collapsed ? "w-[84px]" : "w-[260px]"}`}>
      <div className={`flex h-[76px] items-center border-b border-[#edf0f4] ${collapsed ? "justify-center px-3" : "gap-3 px-6"}`}><div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#082b4c] text-white"><Plane size={21} /></div>{!collapsed && <div className="min-w-0"><p className="text-lg font-bold tracking-wide text-[#082b4c]">UniGo</p><p className="text-[10px] font-semibold tracking-[0.18em] text-[#9aa8b6]">ADMIN PANEL</p></div>}</div>
      <div className="px-4 pt-7"><p className={`mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a0acb8] ${collapsed ? "text-center" : "px-3"}`}>{collapsed ? "•••" : "Workspace"}</p><nav className="space-y-1">{navigation.map(item=>{const active=pathname===item.href || (item.href!=="/dashboard" && pathname.startsWith(item.href)); const Icon=item.icon; return <Link key={item.href} href={item.href} title={collapsed?item.label:undefined} className={`flex h-11 items-center rounded-xl text-sm transition ${collapsed?"justify-center px-2":"gap-3 px-3"} ${active?"bg-[#edf3f8] font-semibold text-[#082b4c]":"text-[#6e7e8e] hover:bg-[#f7f9fb] hover:text-[#263d52]"}`}><Icon size={18} strokeWidth={active?2.2:1.8}/>{!collapsed&&item.label}</Link>})}</nav></div>
      <div className="mt-auto border-t border-[#edf0f4] p-4"><button onClick={()=>setCollapsed(v=>!v)} className="flex h-10 w-full items-center justify-center gap-2 rounded-xl text-xs font-medium text-[#8794a3] hover:bg-[#f4f7fa]">{collapsed?<ChevronRight size={16}/>:<><PanelLeftClose size={16}/> Collapse menu <ChevronLeft size={15}/></>}</button></div>
    </aside>
  );
}
