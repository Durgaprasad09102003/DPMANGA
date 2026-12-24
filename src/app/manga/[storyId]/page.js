import { authorHref } from "@/lib/author.mjs";
import Link from "next/link";
import { connectDB } from "@/server/db/mongodb";
import { catalog } from "@/server/catalog/queries";
import Volumes from "./Volumes";
import { notFound } from "next/navigation";

export default async function StoryPage({ params, searchParams }) {
  const { storyId } = await params;
  const { volume } = await searchParams;
  await connectDB();
  const [story] = await catalog({ storyId });
  if (!story) notFound();
  const volumes = story.volumes.map((v) => ({
    _id: String(v._id),
    volumeId: v.volumeId,
    title: v.title,
    order: v.order,
    description: v.description,
    coverImage: v.coverImage,
    pdfUrl: v.pdfUrl ? "/api/volume/" + v._id + "/pdf" : null,
    release: v.createdAt?.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  }));
  return (
    <main className="mx-auto max-w-6xl px-5 sm:px-10 py-8 break-words">
      <Link
        href="/manga"
        className="font-bold text-sm underline underline-offset-4"
      >
        &larr; Manga library
      </Link>
      <header className="mt-7 pb-7 border-b-4 border-black">
        <h1 className="text-4xl sm:text-6xl uppercase italic font-black tracking-tight">
          {story.title}
        </h1>
        <p className="my-3 uppercase text-sm font-bold tracking-wide">
          By{" "}
          <Link
            className="underline underline-offset-4"
            href={authorHref(story)}
          >
            {story.author}
          </Link>{" "}
          &middot; {story.status}
        </p>
        <p className="max-w-3xl whitespace-pre-line leading-relaxed text-zinc-700">
          {story.description}
        </p>
      </header>
      <Volumes key={storyId} volumes={volumes} requested={volume} />
    </main>
  );
}
