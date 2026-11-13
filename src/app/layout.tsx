import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

export const metadata: Metadata = { title: { default: "UniGo Admin", template: "%s | UniGo Admin" }, description: "UniGo visa information and destination management" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body className={`${geist.variable} min-h-screen antialiased`}>{children}<Toaster position="top-right" richColors /></body></html>;
}
