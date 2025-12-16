export default function Home() {
  return (
    <section className="max-w-4xl mx-auto text-center mt-20">
      <h1 className="text-4xl font-bold mb-6">
        A Shadow Full of Dreams
      </h1>

      <p className="text-zinc-400 text-lg mb-8">
        Monthly stories and manga inspired by dreams, shadows, and life.
      </p>

      <div className="flex justify-center gap-6">
        <a href="/stories" className="px-6 py-3 bg-white text-black rounded-lg">
          Read Stories
        </a>
        <a href="/manga" className="px-6 py-3 border rounded-lg">
          View Manga
        </a>
      </div>
    </section>
  );
}
