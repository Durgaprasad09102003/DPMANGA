"use client";
export default function LibraryError({ reset }) {
  return (
    <main className="text-center py-20">
      <p className="font-bold">Could not load the manga library.</p>
      <button onClick={reset} className="mt-4 bg-black text-white px-5 py-3">
        Try again
      </button>
    </main>
  );
}
