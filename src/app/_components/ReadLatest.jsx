"use client";

import { useState } from "react";
import { Book } from "lucide-react";
import PdfReader from "@/components/reader/PdfReader";

export default function ReadLatest({ volume }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="bg-black text-white px-8 py-4 font-black uppercase flex items-center justify-center gap-2 hover:bg-gray-800 transition shadow-[8px_8px_0px_0px_rgba(0,0,0,0.2)]"
      >
        <Book size={20} /> Read Latest
      </button>
      {open && (
        <PdfReader
          selectedVolume={volume}
          volumes={[]}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
