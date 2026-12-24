"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/", "Index"],
  ["/manga", "Manga"],
  ["/author", "Author"],
  ["/upload", "Upload"],
];

export default function Navigation() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main navigation"
      className="flex flex-wrap justify-center gap-1 sm:gap-3 font-bold uppercase text-xs tracking-widest"
    >
      {links.map(([href, label]) => {
        const current = pathname === href;
        const active =
          current || (href !== "/" && pathname.startsWith(href + "/"));
        return (
          <Link
            key={href}
            href={href}
            aria-current={current ? "page" : active ? "location" : undefined}
            className={
              "px-2 sm:px-3 py-2 transition-colors " +
              (active
                ? "bg-black text-white"
                : "hover:underline underline-offset-4")
            }
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
