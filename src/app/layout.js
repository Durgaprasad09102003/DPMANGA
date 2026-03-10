import "./globals.css";
import ToastProvider from "@/components/ToastProvider";

import Link from "next/link";

export const metadata = {
  title: "MANGA ZINE | Monthly Stories",
  description: "A professional portal for manga and web novels",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-white text-black antialiased selection:bg-black selection:text-white">
        {/* Toast Notifications */}
        <ToastProvider />

        {/* Decorative Manga Border (Desktop Only) */}
        <div className="fixed inset-0 border-[10px] border-black pointer-events-none z-[100] hidden md:block" />

        <header className="border-b-4 border-black sticky top-0 bg-white z-[90]">
          <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
            <h1 className="text-4xl font-black italic tracking-tighter">
              DP
              <span
                className="text-white"
                style={{ WebkitTextStroke: "1px black" }}
              >
                MAN
              </span>
              GA
            </h1>

            <nav className="flex gap-6 font-bold uppercase text-xs tracking-[0.2em]">
              <Link href="/" className="hover:underline underline-offset-4">
                Index
              </Link>

              <Link href="/manga" className="hover:underline underline-offset-4">
                Manga
              </Link>

              <Link href="/author" className="hover:underline underline-offset-4">
                Author
              </Link>

              <Link href="/upload" className="hover:underline underline-offset-4">
                Upload
              </Link>`
            </nav>
          </div>
        </header>

        {children}

        <footer className="border-t-4 border-black bg-white p-12 mt-20">
          <div className="max-w-7xl mx-auto text-center">
            <h2 className="text-2xl font-black uppercase italic mb-4">
              Manga Archive Collective By RYUUGA MASATO
            </h2>
            <p className="text-xs font-bold opacity-50 uppercase tracking-widest">
              © 2025 All Rights Reserved
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
