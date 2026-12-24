import Link from "next/link";
import { connectDB } from "@/server/db/mongodb";
import { latestReleases } from "@/server/catalog/releases";
import Archive from "./_components/Archive";
import FeaturedVolume from "./_components/FeaturedVolume";

export const dynamic = "force-dynamic";
export default async function Home() {
  await connectDB();
  const releases = await latestReleases();
  if (!releases.length)
    return (
      <main className="min-h-[50vh] grid place-items-center p-6">
        <div className="border-4 border-black text-center p-8">
          <h1 className="text-2xl font-black mb-4">No volumes yet</h1>
          <Link className="font-bold underline" href="/manga">
            Explore the manga library
          </Link>
        </div>
      </main>
    );
  return (
    <main>
      <FeaturedVolume latestVolume={releases[0]} />
      <Archive releases={releases} />
    </main>
  );
}
