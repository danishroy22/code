import "./globals.css";
import { Figtree } from "next/font/google";
import type { Metadata } from "next";
import Sidebar from "@/components/Sidebar";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-figtree",
});

export const metadata: Metadata = {
  title: "MauGuard",
  description: "Citizen reporting app for local infrastructure",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={figtree.variable}>
      <body className="antialiased font-sans bg-[#0D1117] text-white m-0 p-0">
        <div className="flex h-screen">
          <Sidebar />
          <div className="flex-1 overflow-hidden">
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
