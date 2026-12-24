import { isAdmin, unauthorized } from "@/server/auth/session";
import { maxPdfSize, startUpload } from "@/server/storage/b2";

export async function POST(req) {
  if (!(await isAdmin())) return unauthorized();
  const data = await req.json().catch(() => null);
  if (
    !Number.isSafeInteger(data?.size) ||
    data.size <= 5 ||
    data.size > maxPdfSize
  )
    return Response.json(
      { error: "Choose a PDF up to 4 GiB." },
      { status: 400 },
    );
  try {
    return Response.json(await startUpload(data.size), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json(
      {
        error:
          "PDF uploads need Backblaze B2. Check the four B2 settings in .env.local and restart the server.",
      },
      { status: 503 },
    );
  }
}
