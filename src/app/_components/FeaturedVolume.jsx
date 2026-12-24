import {authorHref} from "@/lib/author.mjs";
import Image from "next/image";
import Link from "next/link";
import ReadLatest from "./ReadLatest";
import { FileText } from "lucide-react";
export default function FeaturedVolume({ latestVolume }) {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 border-b-4 border-black min-h-[80vh]">
      <div className="min-w-0 p-8 md:p-16 flex flex-col justify-center border-b-4 lg:border-b-0 lg:border-r-4 border-black">
        <span className="bg-black text-white self-start px-3 py-1 text-xs font-bold uppercase mb-6">
          Latest Edition: {latestVolume.storyTitle} - Vol.{" "}
          {latestVolume.volumeNumber}
        </span>

        <h1 className="break-words text-5xl sm:text-6xl md:text-8xl font-black uppercase leading-none tracking-tighter mb-6">
          {latestVolume.storyTitle}
        </h1>

        <h2 className="text-2xl font-black italic mb-4">
          {latestVolume.title}
        </h2>
        <p className="text-xl font-medium mb-10 max-w-md leading-relaxed">
          {latestVolume.description ||
            latestVolume.storyDescription ||
            "Experience amazing manga stories with deep world-building and artistic storytelling."}
        </p>

        <div className="flex flex-col sm:flex-row gap-4">
          {latestVolume.hasPdf && (
            <ReadLatest key={latestVolume._id} volume={latestVolume} />
          )}

          <Link
            href={authorHref(latestVolume)}
            className="border-4 border-black px-8 py-4 font-black uppercase flex items-center justify-center gap-2 hover:bg-black hover:text-white transition"
          >
            <FileText size={20} /> Author Blog
          </Link>
        </div>
      </div>

      <div className="bg-zinc-100 py-10 flex items-center justify-center relative overflow-hidden group">
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="z-10 text-center group-hover:scale-110 transition-transform duration-500">
          {latestVolume.coverImage ? (
            <Image
              unoptimized
              width={600}
              height={800}
              src={latestVolume.coverImage}
              alt={latestVolume.title}
              className="w-64 h-80 object-cover border-4 border-black shadow-[15px_15px_0px_0px_rgba(0,0,0,1)]"
            />
          ) : (
            <div className="w-64 h-80 bg-white border-4 border-black shadow-[15px_15px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center">
              <span className="font-black text-8xl italic">巻</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
