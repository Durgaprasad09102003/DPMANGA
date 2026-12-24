"use client";
import { Document, Page, pdfjs } from "react-pdf";
import { useEffect, useState } from "react";
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

// PDF.js loads the JPEG 2000 decoder separately from its worker.
const options = {
  wasmUrl: new URL("/pdfjs/wasm/", window.location.origin).href,
  rangeChunkSize: 512 * 1024,
};
export default function PdfPage({
  file,
  onDocumentLoadSuccess,
  pageNumber,
  scale,
  rotation,
}) {
  const [width, setWidth] = useState(window.innerWidth);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    function resize() {
      setWidth(window.innerWidth);
    }
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  const failure = (
    <div role="alert" className="p-5 text-center text-white">
      <p>Unable to display this PDF.</p>
      <button
        className="underline m-3"
        onClick={() => setAttempt((n) => n + 1)}
      >
        Try again
      </button>
    </div>
  );
  return (
    <Document
      key={attempt}
      options={options}
      file={file}
      onLoadSuccess={onDocumentLoadSuccess}
      loading={<p role="status">Loading PDF...</p>}
      error={failure}
    >
      <Page
        pageNumber={pageNumber}
        width={Math.min(width - 32, 900)}
        scale={scale}
        devicePixelRatio={Math.min(window.devicePixelRatio, 2)}
        rotate={rotation}
        renderTextLayer={false}
        renderAnnotationLayer={false}
        loading={<p>Loading page...</p>}
        error={failure}
      />
    </Document>
  );
}
