import { isAdmin, unauthorized } from "@/server/auth/session";
import { connectDB } from "@/server/db/mongodb";
import Page from "@/server/db/models/Page";
import Volume from "@/server/db/models/Volume";

function fail(error, status = 400) {
  return Response.json({ error }, { status });
}
function validId(id) {
  return typeof id === "string" && /^[a-f0-9]{24}$/i.test(id);
}

// Legacy image pages are separate from the PDF reader.
export async function POST(req) {
  if (!(await isAdmin())) return unauthorized();
  const body = await req.json().catch(() => null);
  const pages = Array.isArray(body) ? body : [body];
  if (
    !pages.length ||
    pages.some(
      (p) =>
        !validId(p?.volumeId) ||
        !Number.isSafeInteger(p.pageNumber) ||
        p.pageNumber < 1 ||
        typeof p.imageUrl !== "string" ||
        !p.imageUrl.trim(),
    )
  )
    return fail(
      "Each page needs a volume ID, a positive page number and an image URL",
    );
  try {
    await connectDB();
    const ids = [...new Set(pages.map((p) => p.volumeId.toLowerCase()))];
    if ((await Volume.countDocuments({ _id: { $in: ids } })) !== ids.length)
      return fail("Volume not found", 404);
    const saved = await Page.insertMany(
      pages.map(({ volumeId, pageNumber, imageUrl }) => ({
        volumeId,
        pageNumber,
        imageUrl,
      })),
    );
    return Response.json({ pages: saved });
  } catch {
    return fail("Unable to save pages", 500);
  }
}
export async function GET(req) {
  const volumeId = new URL(req.url).searchParams.get("volumeId");
  if (!validId(volumeId)) return fail("A valid volume ID is required");
  try {
    await connectDB();
    const pages = await Page.find({ volumeId }).sort({ pageNumber: 1 }).lean();
    return Response.json({ pages });
  } catch {
    return fail("Unable to load pages", 500);
  }
}
