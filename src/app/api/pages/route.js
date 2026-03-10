import { connectDB } from "@/lib/mongodb";
import Page from "@/models/Page";

export async function POST(req) {
  await connectDB();
  const pages = await req.json();

  const saved = await Page.insertMany(pages);
  return Response.json({ pages: saved });
}

export async function GET(req) {
  await connectDB();

  const { searchParams } = new URL(req.url);
  const volumeId = searchParams.get("volumeId");

  const pages = await Page.find({ volumeId }).sort({ pageNumber: 1 });
  return Response.json({ pages });
}
