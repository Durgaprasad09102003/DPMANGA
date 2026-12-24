import { connectDB } from "@/server/db/mongodb";
import { catalog } from "@/server/catalog/queries";
import Library from "./Library";

export const dynamic = "force-dynamic";

export default async function MangaPage() {
  await connectDB();
  const stories = (await catalog())
    .map((story) => {
      const latest = story.volumes.at(-1);
      return {
        storyId: story.storyId,
        title: story.title,
        author: story.author,
        status: story.status,
        description: story.description,
        cover: latest?.coverImage,
        count: story.volumes.length,
        release: latest?.createdAt?.getTime() || 0,
      };
    })
    .sort((a, b) => b.release - a.release);
  const total = stories.reduce((n, s) => n + s.count, 0);
  return (
    <main className="min-h-[60vh]">
      <header className="bg-black text-white">
        <div className="max-w-7xl mx-auto px-6 py-10 sm:py-14">
          <h1 className="font-black italic uppercase tracking-tighter text-5xl sm:text-7xl">
            Manga Library
          </h1>
          <p className="mt-4 text-sm font-bold tracking-widest uppercase">
            {stories.length} {stories.length === 1 ? "story" : "stories"}{" "}
            &middot; {total} {total === 1 ? "volume" : "volumes"}
          </p>
        </div>
      </header>
      <Library stories={stories} />
    </main>
  );
}
