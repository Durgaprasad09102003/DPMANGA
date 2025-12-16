import "./globals.css";
import Link from "next/link";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-zinc-950 text-white">
        <nav className="flex justify-between px-8 py-4 border-b border-zinc-800">
          <h1 className="text-xl font-bold">A Shadow Full of Dreams</h1>
          <div className="space-x-6">
            <Link href="/">Home</Link>
            <Link href="/stories">Stories</Link>
            <Link href="/manga">Manga</Link>
            <Link href="/about">About</Link>
          </div>
        </nav>

        <main className="px-8 py-6">{children}</main>
      </body>
    </html>
  );
}
