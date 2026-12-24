import { readPdf } from "@/server/storage/b2";
import cloudinary from "@/server/storage/cloudinary";
import { connectDB } from "@/server/db/mongodb";
import Volume from "@/server/db/models/Volume";

export async function GET(request, { params }) {
  const { id } = await params;
  const missing = () => new Response("PDF not found", { status: 404 });
  if (!/^[a-f0-9]{24}$/i.test(id)) return missing();
  try {
    await connectDB();
    const volume = await Volume.findById(id).select("pdfUrl").lean();
    if (!volume?.pdfUrl) return missing();
    let signed;
    if (volume.pdfUrl.startsWith("b2://"))
      signed = await readPdf(volume.pdfUrl);
    else {
      const url = new URL(volume.pdfUrl);
      const [, cloud, type, delivery, version, ...parts] =
        url.pathname.split("/");
      const path = parts.join("/");
      // Only sign stored manga PDFs belonging to this account.
      if (
        url.origin !== "https://res.cloudinary.com" ||
        cloud !== process.env.CLOUDINARY_CLOUD_NAME ||
        delivery !== "upload" ||
        !["image", "raw"].includes(type) ||
        !/^v\d+$/.test(version) ||
        !/^manga\/ST\d+\/V\d+\/pdf-[\w-]+(\.pdf)?$/i.test(path)
      )
        return missing();
      const raw = type === "raw";
      signed = cloudinary.utils.private_download_url(
        raw ? path : path.replace(/\.pdf$/i, ""),
        raw ? undefined : "pdf",
        {
          resource_type: type,
          type: "upload",
          expires_at: Math.floor(Date.now() / 1000) + 120,
        },
      );
    }
    // Forward byte requests so PDF.js can seek without buffering the whole file.
    const range = request.headers.get("range");
    const headers = { "Accept-Encoding": "identity" };
    if (range && /^bytes=\d+-\d*$/.test(range)) headers.Range = range;
    const result = await fetch(signed, {
      headers,
      cache: "no-store",
      signal: request.signal,
      redirect: "error",
    });
    if (!result.ok) {
      await result.body?.cancel();
      return new Response("PDF unavailable", {
        status: result.status === 416 ? 416 : 502,
      });
    }
    const responseHeaders = new Headers({
      "Content-Type": "application/pdf",
      "Content-Disposition": 'inline; filename="volume-' + id + '.pdf"',
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=60",
    });
    for (const name of ["content-range", "accept-ranges", "content-length"]) {
      if (result.headers.has(name) && !result.headers.has("content-encoding"))
        responseHeaders.set(name, result.headers.get(name));
    }
    return new Response(result.body, {
      status: result.status,
      headers: responseHeaders,
    });
  } catch {
    return new Response("PDF unavailable", { status: 502 });
  }
}
