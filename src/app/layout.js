import "./globals.css";
import ToastProvider from "@/components/ToastProvider";

import Link from "next/link";
import Navigation from "@/components/Navigation";

export const metadata = {
 title: "DP MANGA | Beyond Imagination, Into Stories",
description: "An independent storytelling platform dedicated to original manga and web novels, bringing imagination, emotions, and the realities of life together through unforgettable stories.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-white text-black antialiased selection:bg-black selection:text-white">
        <ToastProvider />

        {/* Decorative Manga Border (Desktop Only) */}
        <div className="fixed inset-0 border-[10px] border-black pointer-events-none z-[100] hidden md:block" />

        <header className="border-b-4 border-black sticky top-0 bg-white z-[90]">
          <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col gap-3 sm:flex-row justify-between items-center">
            <Link
              href="/"
              aria-label="DP Manga home"
              className="text-4xl font-black italic tracking-tighter"
            >
              DP
              <span
                className="text-white"
                style={{ WebkitTextStroke: "1px black" }}
              >
                MAN
              </span>
              GA
            </Link>

            <Navigation />
          </div>
        </header>

        {children}

        <footer className="border-t-4 border-black bg-white p-12 mt-20">
          <div className="max-w-7xl mx-auto text-center">
            <h2 className="text-2xl font-black uppercase italic mb-4">
              Manga Archive Collective By RYUUGA MASATO
            </h2>
            <p className="text-xs font-bold opacity-50 uppercase tracking-widest">
              © 2027 All Rights Reserved
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
