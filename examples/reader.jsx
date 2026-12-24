"use client";

import { Document, Page, pdfjs } from "react-pdf";
import { useState } from "react";

pdfjs.GlobalWorkerOptions.workerSrc =
  `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

export default function Reader() {
  const [numPages, setNumPages] = useState(null);

  const pdfUrl =
    "https://res.cloudinary.com/dpmanga/raw/upload/v1773322779/manga/ST001/V01/pdf-1773322776966-ch90twxjy.pdf";

  function onLoadSuccess({ numPages }) {
    setNumPages(numPages);
  }

  return (
    <Document file={pdfUrl} onLoadSuccess={onLoadSuccess}>
      {Array.from(new Array(numPages), (el, index) => (
        <Page key={index} pageNumber={index + 1} />
      ))}
    </Document>
  );
}