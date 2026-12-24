"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import PdfReader from "@/components/reader/PdfReader";

export default function Volumes({ volumes, requested }) {
  const [reading, setReading] = useState(null);
  useEffect(() => {
    if (requested)
      document
        .getElementById("volume-" + requested)
        ?.scrollIntoView({ block: "center" });
  }, [requested]);
  return (
    <>
      <section inert={!!reading} className="py-8">
        <h2 className="text-3xl font-black uppercase italic mb-6">
          Volumes ({volumes.length})
        </h2>
        {!volumes.length && <p>The first volume has not been released yet.</p>}
        <div className="grid gap-7">
          {volumes.map((v) => (
            <article
              id={"volume-" + v.volumeId}
              key={v._id}
              className={
                "grid grid-cols-[88px_1fr] sm:grid-cols-[150px_1fr] gap-4 sm:gap-7 border-2 border-black p-4 sm:p-6 " +
                (requested === v.volumeId ? "manga-shadow" : "")
              }
            >
              <div className="relative aspect-[3/4] bg-zinc-100 border-2 border-black self-start">
                {v.coverImage && (
                  <Image
                    unoptimized
                    src={v.coverImage}
                    fill
                    alt={v.title + " cover"}
                    className="object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 self-center">
                <p className="font-bold uppercase text-xs tracking-wide">
                  Volume {v.order} &middot; {v.release}
                </p>
                <h3 className="font-black uppercase text-xl sm:text-3xl mt-2">
                  {v.title}
                </h3>
                {v.description && (
                  <p className="mt-3 whitespace-pre-line text-sm sm:text-base">
                    {v.description}
                  </p>
                )}
                {v.pdfUrl ? (
                  <button
                    onClick={() => setReading(v)}
                    className="flex items-center justify-center gap-2 mt-4 px-4 py-3 bg-black text-white text-sm font-black uppercase hover:bg-zinc-700"
                  >
                    <BookOpen size={18} />
                    Read Manga
                  </button>
                ) : (
                  <p className="mt-4 font-bold">PDF unavailable</p>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
      {reading && (
        <PdfReader
          key={reading._id}
          selectedVolume={reading}
          volumes={volumes}
          onSelect={setReading}
          onClose={() => setReading(null)}
        />
      )}
    </>
  );
}
