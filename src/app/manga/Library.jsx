"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen } from "lucide-react";
export default function Library({ stories }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const results = stories.filter(
    (s) =>
      (!status || status === s.status) &&
      [s.title, s.author]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <section className="max-w-7xl mx-auto px-6 py-9">
      <div className="flex flex-wrap gap-3 mb-9">
        <input
          type="search"
          aria-label="Search by title or author"
          placeholder="Search by title or author"
          className="flex-1 min-w-0 basis-56 border-2 border-black px-4 py-3"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="border-2 border-black px-4 py-3 font-bold"
          aria-label="Story status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All stories</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
        </select>
      </div>
      {!results.length && (
        <p role="status">
          {stories.length
            ? "No matches. Try another title, author or status."
            : "No stories published yet."}
        </p>
      )}
      <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {results.map((s) => (
          <Link
            key={s.storyId}
            href={"/manga/" + s.storyId}
            className="group flex flex-col border-4 border-black transition hover:shadow-[8px_8px_0_black]"
          >
            <div className="relative aspect-[3/4] bg-zinc-100 grid place-items-center border-b-4 border-black">
              {s.cover ? (
                <Image
                  src={s.cover}
                  alt=""
                  unoptimized
                  fill
                  className="object-cover"
                />
              ) : (
                <BookOpen size={48} />
              )}
              <span className="absolute top-3 left-3 text-xs font-black uppercase bg-black text-white px-3 py-1">
                {s.status}
              </span>
            </div>
            <div className="flex flex-col flex-1 p-5 break-words">
              <h2 className="font-black uppercase text-xl leading-tight group-hover:underline">
                {s.title}
              </h2>
              <p className="text-sm my-2 font-bold">By {s.author}</p>
              <p className="line-clamp-2 text-sm text-zinc-600">
                {s.description}
              </p>
              <div className="mt-auto pt-5 font-black uppercase text-sm flex justify-between">
                {s.count
                  ? s.count + (s.count === 1 ? " volume" : " volumes")
                  : "Coming soon"}{" "}
                <ArrowRight size={18} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
