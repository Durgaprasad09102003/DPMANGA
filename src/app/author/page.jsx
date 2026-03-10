import { IMAGES } from "../../../public/assets//assets";

export default function AuthorPage() {
    return (
      <main className="max-w-7xl mx-auto px-6 md:px-12 py-20">
  
        {/* HERO */}
        <section className="mb-24">
          <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter leading-none">
            RYUUGA<br />MASATO
          </h1>
  
          <p className="mt-6 max-w-xl text-sm font-bold uppercase tracking-[0.25em] opacity-70">
            Manga Author · Storyteller · Shadow Weaver
          </p>
  
          <div className="mt-10 border-t-4 border-black pt-6">
            <p className="italic text-xl md:text-2xl max-w-2xl">
              “Every shadow carries a dream.
              <br />Every dream leaves a scar.”
            </p>
          </div>
        </section>
  
        {/* PROFILE */}
        <section className="grid md:grid-cols-2 gap-16 mb-32 items-center">
          {/* IMAGE */}
          <div className="border-4 border-black p-4">
            <img
              src={IMAGES.author_img}
              alt="Ryuuga Masato Pencil Sketch"
              className="w-full object-cover grayscale"
            />
            <p className="text-xs font-bold uppercase tracking-widest mt-4 opacity-60">
              Pencil Sketch · Manga Style
            </p>
          </div>
  
          {/* TEXT */}
          <div>
            <h2 className="text-4xl font-black uppercase italic mb-6">
              About the Author
            </h2>
  
            <p className="text-lg leading-relaxed mb-6">
              I am <span className="font-bold">Ryuuga Masato</span>, a storyteller
              drawn to silence, loneliness, and unspoken dreams.
              My works explore the invisible bond between humans and
              their shadows.
            </p>
  
            <p className="text-lg leading-relaxed mb-6">
              Influenced by nature, night skies, broken thoughts,
              and quiet moments — my stories move slowly,
              letting emotions breathe.
            </p>
  
            <ul className="text-sm font-bold uppercase tracking-widest opacity-70 space-y-2">
              <li>Origin: India</li>
              <li>Genre: Psychological · Slice of Life · Fantasy</li>
              <li>Active Since: 2026</li>
            </ul>
          </div>
        </section>
  
        {/* WORKS */}
        <section className="mb-32">
          <div className="flex items-center mb-12">
            <h3 className="text-4xl font-black uppercase italic shrink-0">
              Works
            </h3>
            <div className="h-1 bg-black w-full ml-6" />
          </div>
  
          <div className="border-4 border-black p-8">
            <h4 className="text-3xl font-black italic mb-4">
              A Shadow Full of Dreams
            </h4>
  
            <p className="text-lg mb-4">
              A quiet psychological manga where a boy’s shadow
              remembers what he tries to forget.
            </p>
  
            <p className="text-sm font-bold uppercase tracking-widest opacity-70">
              Status: Ongoing · Monthly Editions
            </p>
          </div>
        </section>
  
        {/* PHILOSOPHY */}
        <section className="mb-32 text-center">
          <div className="border-y-4 border-black py-12">
            <p className="italic text-2xl md:text-3xl max-w-3xl mx-auto">
              “I don’t write stories to explain life.
              <br />
              I write them so life feels less alone.”
            </p>
          </div>
        </section>
  
        {/* JOURNEY */}
        <section className="mb-32">
          <h3 className="text-4xl font-black uppercase italic mb-12">
            Journey
          </h3>
  
          <div className="space-y-8 text-lg">
            <div>2025 — Concepts and shadows were born</div>
            <div>2026 — Manga universe created</div>
            <div>2026 — Monthly editions released</div>
          </div>
        </section>
  
        {/* CONTACT */}
        <section className="text-center">
          <h3 className="text-3xl font-black uppercase italic mb-6">
            Connect
          </h3>
  
          <div className="flex justify-center gap-6 text-sm font-bold uppercase tracking-widest">
            <a className="border-2 border-black px-6 py-3 hover:bg-black hover:text-white transition">
              Instagram
            </a>
            <a className="border-2 border-black px-6 py-3 hover:bg-black hover:text-white transition">
              YouTube
            </a>
            <a className="border-2 border-black px-6 py-3 hover:bg-black hover:text-white transition">
              Email
            </a>
          </div>
        </section>
  
      </main>
    );
  }
  