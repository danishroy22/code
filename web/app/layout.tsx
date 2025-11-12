import "./globals.css";
import { Figtree } from "next/font/google";
import type { Metadata } from "next";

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
      <body className="antialiased font-sans bg-white text-[#0F172A]">
        {children}
      </body>
    </html>
  );
}
