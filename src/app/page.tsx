"use client";

import { useEffect } from "react";

export default function HomePage() {
  useEffect(() => {
    window.location.replace("/dashboard/");
  }, []);

  return <div className="flex min-h-screen items-center justify-center text-sm text-[#718096]">Opening UniGo Admin...</div>;
}
