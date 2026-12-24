"use client";
export default function PageError({ reset }) {
  return (
    <main className="px-5 py-24 text-center">
      <h1 className="text-2xl font-black">Unable to load this page</h1>
      <button
        className="mt-4 bg-black text-white px-6 py-3 font-bold"
        onClick={reset}
      >
        Try again
      </button>
    </main>
  );
}
