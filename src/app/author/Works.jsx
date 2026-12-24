import {profileAuthor} from "@/lib/author.mjs";
import Image from "next/image";
import Link from "next/link";
import { catalog } from "@/server/catalog/queries";
import { connectDB } from "@/server/db/mongodb";

export default async function Works() {
  let stories;
  try {
    await connectDB();
    stories = await catalog({ author: profileAuthor });
  } catch {
    return (
      <p role="alert">
        Works are unavailable right now. Please try again later.
      </p>
    );
  }

  if (!stories.length) return <p>No stories published yet.</p>;

  return (
    <div className="space-y-8">
      {stories.map((story) => {
        const href = "/manga/" + encodeURIComponent(story.storyId);
        const latest = story.volumes.at(-1);
        const count = story.volumes.length;
        return (
          <article
            key={String(story._id)}
            className="border-4 border-black p-5 md:p-8 flex flex-col sm:flex-row gap-6"
          >
            {latest?.coverImage && (
              <Image
                unoptimized
                width={144}
                height={192}
                src={latest.coverImage}
                alt={latest.title + " cover"}
                className="w-36 h-48 object-cover border-2 border-black"
              />
            )}
            <div className="min-w-0 flex-1 break-words">
              <h4 className="text-3xl font-black italic mb-2">
                <Link href={href} className="hover:underline">
                  {story.title}
                </Link>
              </h4>
              <p className="text-sm font-bold uppercase tracking-wider opacity-70">
                {story.author} &middot; {story.status} &middot; {count}{" "}
                {count === 1 ? "volume" : "volumes"}
              </p>
              {story.description && (
                <p className="mt-4 text-lg whitespace-pre-line">
                  {story.description}
                </p>
              )}
              {count > 0 ? (
                <ul className="flex flex-wrap gap-2 mt-5">
                  {story.volumes.map((volume) => (
                    <li key={String(volume._id)}>
                      <Link
                        href={
                          href +
                          "?volume=" +
                          encodeURIComponent(volume.volumeId)
                        }
                        className="block border-2 border-black px-3 py-2 font-bold text-sm hover:bg-black hover:text-white"
                      >
                        {volume.volumeId} &middot; {volume.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 italic">No volumes released yet.</p>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
