import { isAdmin, unauthorized } from "@/server/auth/session";
import { connectDB } from "@/server/db/mongodb";
import Volume from "@/server/db/models/Volume";
import Story from "@/server/db/models/Story";
import { deleteVolumeFiles } from "@/server/storage/media";
import Page from "@/server/db/models/Page";
import { volumesFor, nextVolume } from "@/server/catalog/queries";
import { saveVolume } from "@/server/catalog/saveVolume";
export const POST = saveVolume;
export const PUT = saveVolume;
export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const storyIdentifier = searchParams.get("storyId");
    const next = searchParams.get("next");

    if (!storyIdentifier) {
      return Response.json({ error: "storyId is required" }, { status: 400 });
    }

    // Public links use ST codes. The admin dashboard also accepts MongoDB IDs.
    let storyObjectId = storyIdentifier;

    if (storyIdentifier.match(/^ST\d{3,}$/)) {
      const story = await Story.findOne({ storyId: storyIdentifier });
      if (!story) {
        return Response.json({ error: "Story not found" }, { status: 404 });
      }
      storyObjectId = story._id.toString();
    }

    if (!/^[a-f0-9]{24}$/i.test(storyObjectId))
      return Response.json({ error: "Invalid story ID" }, { status: 400 });
    if (next === "true")
      return Response.json({
        nextId: (await nextVolume(storyObjectId)).volumeId,
      });
    return Response.json({ volumes: await volumesFor(storyObjectId) });
  } catch (error) {
    console.error("Error fetching volumes:", error.name);
    return Response.json({ error: "Failed to fetch volumes" }, { status: 500 });
  }
}

export async function DELETE(req) {
  if (!(await isAdmin())) return unauthorized();
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!/^[a-f0-9]{24}$/i.test(id)) {
      return Response.json({ error: "Volume ID is required" }, { status: 400 });
    }

    const deleted = await Volume.findByIdAndDelete(id);

    if (!deleted) {
      return Response.json({ error: "Volume not found" }, { status: 404 });
    }

    await Page.deleteMany({ volumeId: id });
    await deleteVolumeFiles(deleted);
    return Response.json({
      success: true,
      message: "Volume deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting volume:", error.name);
    return Response.json({ error: "Failed to delete volume" }, { status: 500 });
  }
}
