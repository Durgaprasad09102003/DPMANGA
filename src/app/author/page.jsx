import ContactLinks from "./ContactLinks";
import { Suspense } from "react";
import Works from "./Works";
export const dynamic = "force-dynamic";
import Image from "next/image";
import portrait from "../../../public/assets/img/authorImg.png";

export default function AuthorPage() {
  return (
    <main className="max-w-7xl mx-auto px-6 md:px-12 py-20">
      {/* HERO */}
      <section className="mb-24">
        <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter leading-none">
          RYUUGA
          <br />
          MASATO
        </h1>

        <p className="mt-6 max-w-xl text-sm font-bold uppercase tracking-[0.25em] opacity-70">
          Manga Author · Storyteller · Shadow Weaver
        </p>

        <div className="mt-10 border-t-4 border-black pt-6">
          <p className="italic text-xl md:text-2xl max-w-2xl">
            “Every shadow carries a dream.
            <br />
            Every dream leaves a scar.”
          </p>
        </div>
      </section>

      {/* PROFILE */}
      <section className="grid md:grid-cols-2 gap-16 mb-32 items-center">
        {/* IMAGE */}
        <div className="border-4 border-black p-4">
          <Image
            src={portrait}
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
            drawn to silence, loneliness, and unspoken dreams. My works explore
            the invisible bond between humans and their shadows.
          </p>

          <p className="text-lg leading-relaxed mb-6">
            Influenced by nature, night skies, broken thoughts, and quiet
            moments — my stories move slowly, letting emotions breathe.
          </p>

          <ul className="text-sm font-bold uppercase tracking-widest opacity-70 space-y-2">
            <li>Origin: India</li>
            <li>Genre: Psychological · Slice of Life · Fantasy</li>
            <li>Active Since: 2027</li>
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

        <Suspense fallback={<p>Loading works...</p>}>
          <Works />
        </Suspense>
      </section>

      {/* PHILOSOPHY */}
      <section className="mb-32 text-center">
        <div className="border-y-4 border-black py-12">
          <p className="italic text-2xl md:text-3xl max-w-3xl mx-auto">
            “I don’t write stories to explain life.
            <br />I write them so life feels less alone.”
          </p>
        </div>
      </section>

      {/* JOURNEY */}
      <section className="mb-32">
        <h3 className="text-4xl font-black uppercase italic mb-12">Journey</h3>

        <div className="space-y-8 text-lg">
          <div>2027 — Concepts and shadows were born</div>
        </div>
      </section>

      {/* CONTACT */}
      <section className="text-center">
        <h3 className="text-3xl font-black uppercase italic mb-6">Connect</h3>

        <ContactLinks />
      </section>
    </main>
  );
}
