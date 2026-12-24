import Link from "next/link";
export default function MissingStory() {
  return (
    <main className="p-16 text-center">
      <h1 className="font-black text-2xl">Story not found</h1>
      <Link href="/manga" className="underline">
        Return to the manga library
      </Link>
    </main>
  );
}
