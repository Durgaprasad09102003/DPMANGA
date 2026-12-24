"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
  ZoomOut,
  RotateCw,
} from "lucide-react";
const PdfPage = dynamic(() => import("./PdfPage"), {
  ssr: false,
  loading: () => <p>Opening reader...</p>,
});
const button =
  "p-2 sm:p-3 hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed";
export default function PdfReader({
  selectedVolume,
  volumes,
  onClose,
  onSelect,
}) {
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const viewport = useRef(null);
  const dialog = useRef(null);
  const readable = volumes.filter((v) => v.pdfUrl);
  const key = "manga-page:" + selectedVolume._id;
  useEffect(() => {
    const element = dialog.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.showModal();
    return () => {
      element.close();
      document.body.style.overflow = previous;
    };
  }, []);
  function loaded({ numPages }) {
    let saved = 1;
    try {
      saved = Number(localStorage.getItem(key));
    } catch {}
    setPage(
      Number.isInteger(saved) && saved >= 1 && saved <= numPages ? saved : 1,
    );
    setTotal(numPages);
  }
  useEffect(() => {
    viewport.current?.scrollTo(0, 0);
    if (total) {
      try {
        localStorage.setItem(key, String(page));
      } catch {}
    }
  }, [total, page, key]);
  function turn(delta) {
    if (total) setPage((n) => Math.min(total, Math.max(1, n + delta)));
  }
  function handleKeys(e) {
    if (e.target.tagName === "SELECT") return;
    if (e.key === "ArrowLeft") turn(-1);
    if (e.key === "ArrowRight") turn(1);
  }
  return (
    <dialog
      ref={dialog}
      aria-label="Manga reader"
      onCancel={onClose}
      onKeyDown={handleKeys}
      className="fixed inset-0 w-screen h-dvh max-w-none max-h-none bg-black text-white open:flex flex-col"
    >
      <header className="flex items-center gap-2 px-2 py-1 sm:px-5">
        <button aria-label="Close reader" className={button} onClick={onClose}>
          <X />
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-black uppercase text-sm sm:text-lg">
            {selectedVolume.title}
          </h2>
          {readable.length > 1 ? (
            <select
              className="bg-black max-w-full text-sm"
              aria-label="Choose volume"
              value={selectedVolume._id}
              onChange={(e) =>
                onSelect(readable.find((v) => v._id === e.target.value))
              }
            >
              {readable.map((v) => (
                <option key={v._id} value={v._id}>
                  Volume {v.order || v.volumeId}
                </option>
              ))}
            </select>
          ) : (
            <p className="text-xs">
              Volume {selectedVolume.order || selectedVolume.volumeId}
            </p>
          )}
        </div>
        <div className="flex items-center">
          <button
            title="Zoom out"
            className={button}
            disabled={scale <= 0.5}
            onClick={() => setScale(scale - 0.25)}
          >
            <ZoomOut size={18} />
          </button>
          <button
            title="Reset zoom"
            className="text-xs w-10"
            onClick={() => setScale(1)}
          >
            {scale * 100}%
          </button>
          <button
            title="Zoom in"
            className={button}
            disabled={scale >= 2}
            onClick={() => setScale(scale + 0.25)}
          >
            <ZoomIn size={18} />
          </button>
          <button
            title="Rotate"
            className={button}
            onClick={() => setRotation((rotation + 90) % 360)}
          >
            <RotateCw size={18} />
          </button>
        </div>
      </header>
      <div
        ref={viewport}
        className="flex-1 min-h-0 overflow-auto bg-zinc-900 flex p-2"
      >
        <div className="m-auto shrink-0 max-w-max">
          <PdfPage
            file={"/api/volume/" + selectedVolume._id + "/pdf"}
            onDocumentLoadSuccess={loaded}
            pageNumber={page}
            scale={scale}
            rotation={rotation}
          />
        </div>
      </div>
      <footer className="flex justify-center items-center gap-2 sm:gap-8 p-2 text-sm font-bold">
        <button
          className={button + " flex items-center"}
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => turn(-1)}
        >
          <ChevronLeft size={18} />
          Previous
        </button>
        <span aria-live="polite">
          {page} / {total || "?"}
        </span>
        <button
          className={button + " flex items-center"}
          aria-label="Next page"
          disabled={!total || page >= total}
          onClick={() => turn(1)}
        >
          Next
          <ChevronRight size={18} />
        </button>
      </footer>
    </dialog>
  );
}
