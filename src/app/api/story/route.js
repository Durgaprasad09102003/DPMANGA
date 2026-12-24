import { isAdmin, unauthorized } from "@/server/auth/session";
import { connectDB } from "@/server/db/mongodb";
import Story from "@/server/db/models/Story";
import Volume from "@/server/db/models/Volume";
import Page from "@/server/db/models/Page";
import { catalog, nextStoryId } from "@/server/catalog/queries";
import { storyFields } from "@/server/catalog/storyFields.mjs";
import { deleteVolumeFiles } from "@/server/storage/media";

function fail(error, status = 400) {
  return Response.json({ error }, { status });
}

export async function GET(req) {
  const query = new URL(req.url).searchParams;
  const storyId = query.get("storyId");
  try {
    await connectDB();
    if (query.get("next") === "true")
      return Response.json({ nextId: await nextStoryId() });
    if (storyId) {
      const story = await Story.findOne({ storyId }).lean();
      return story ? Response.json({ story }) : fail("Story not found", 404);
    }
    const stories = query.has("volumes")
      ? await catalog()
      : await Story.find().sort({ createdAt: -1 }).lean();
    return Response.json({ stories });
  } catch (error) {
    console.error("Catalog load failed", error.name);
    return fail("Failed to fetch stories", 500);
  }
}

async function saveStory(req) {
  if (!(await isAdmin())) return unauthorized();
  const editing = req.method === "PUT";
  const input = await req.json().catch(() => null);
  const { fields, error } = storyFields(input);
  if (error) return fail(error);
  if (editing && (typeof input.storyId !== "string" || !input.storyId.trim()))
    return fail("Story ID is required");
  try {
    await connectDB();
    const story = editing
      ? await Story.findOneAndUpdate({ storyId: input.storyId }, fields, {
          new: true,
          runValidators: true,
        })
      : await Story.create({ ...fields, storyId: await nextStoryId() });
    if (!story) return fail("Story not found", 404);
    return Response.json(
      { success: true, story },
      { status: editing ? 200 : 201 },
    );
  } catch (error) {
    if (error.code === 11000)
      return fail("Another story was just created. Please retry.", 409);
    console.error("Story save failed", error.name);
    return fail("Failed to save story", 500);
  }
}
export const POST = saveStory;
export const PUT = saveStory;

export async function DELETE(req) {
  if (!(await isAdmin())) return unauthorized();
  const storyId = new URL(req.url).searchParams.get("storyId");
  if (!storyId) return fail("Story ID is required");
  try {
    await connectDB();
    const story = await Story.findOne({ storyId }).select("_id");
    if (!story) return fail("Story not found", 404);
    // Capture file references before removing the records that own them.
    const volumes = await Volume.find({ storyId: story._id })
      .select("coverImage pdfUrl")
      .lean();
    const ids = volumes.map((v) => v._id);
    await Page.deleteMany({ volumeId: { $in: ids } });
    const result = await Volume.deleteMany({ _id: { $in: ids } });
    await Story.deleteOne({ _id: story._id });
    for (const volume of volumes) await deleteVolumeFiles(volume);
    return Response.json({
      success: true,
      message: "Story and all associated volumes deleted successfully",
      deletedVolumes: result.deletedCount,
    });
  } catch (error) {
    console.error("Story deletion failed", error.name);
    return fail("Failed to delete story", 500);
  }
}
