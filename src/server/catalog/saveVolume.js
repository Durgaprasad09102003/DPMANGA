import { isAdmin, unauthorized } from "@/server/auth/session";
import { connectDB } from "@/server/db/mongodb";
import { nextVolume } from "@/server/catalog/queries";
import { uploadCover } from "@/server/storage/cloudinary";
import { deleteFile } from "@/server/storage/media";
import { publishPdf, removeObject } from "@/server/storage/b2";
import Story from "@/server/db/models/Story";
import Volume from "@/server/db/models/Volume";

function fail(error, status = 400) {
  return Response.json({ error }, { status });
}

export async function saveVolume(req) {
  if (!(await isAdmin())) return unauthorized();
  const editing = req.method === "PUT";
  // Roll back only the new files if the database write fails.
  const uploaded = [];
  let pending;
  try {
    const data = await req.formData().catch(() => null);
    const id = data?.get(editing ? "_id" : "storyObjectId");
    const title = data?.get("title");
    const cover = data?.get("coverFile");
    pending = data?.get("pendingPdf");
    if (
      pending &&
      (typeof pending !== "string" ||
        !/^pending\/[a-f0-9-]{36}\.pdf$/.test(pending))
    )
      return fail("Invalid PDF reference");
    if (typeof id !== "string" || !/^[a-f0-9]{24}$/i.test(id))
      return fail("Invalid record ID");
    if (typeof title !== "string" || !title.trim())
      return fail("Enter a volume title");
    if (!editing && !cover?.size) return fail("Choose a cover image");
    if (cover?.size && !/^image\/(jpeg|png|webp|gif|avif)$/.test(cover.type))
      return fail("Choose a supported cover image");
    const description = data.get("description");
    if (description !== null && typeof description !== "string")
      return fail("Invalid description");
    if (!pending && (!editing || data.get("removePdf") === "true"))
      return fail("A PDF is required");
    await connectDB();
    const previous = editing ? await Volume.findById(id) : null;
    if (editing && !previous) return fail("Volume not found", 404);
    if (!pending && !previous?.pdfUrl?.trim()) return fail("A PDF is required");
    const story = await Story.findById(editing ? previous.storyId : id);
    if (!story) return fail("Story not found", 404);
    const number = previous || (await nextVolume(story._id));
    const fields = { title: title.trim() };
    if (description !== null) fields.description = description.trim();
    if (pending) {
      fields.pdfUrl = await publishPdf(pending, story.storyId, number.volumeId);
      uploaded.push(fields.pdfUrl);
    }
    if (cover?.size) {
      fields.coverImage = await uploadCover(
        cover,
        story.storyId,
        number.volumeId,
      );
      uploaded.push(fields.coverImage);
    }
    const volume = editing
      ? await Volume.findByIdAndUpdate(id, fields, {
          new: true,
          runValidators: true,
        })
      : await Volume.create({ ...fields, ...number, storyId: story._id });
    if (!volume) throw new Error("Volume missing");
    // The new files are now in use. Old files can safely be removed.
    uploaded.length = 0;
    if (previous && fields.coverImage) await deleteFile(previous.coverImage);
    if (previous && "pdfUrl" in fields) await deleteFile(previous.pdfUrl);
    return Response.json(
      { success: true, volume },
      { status: editing ? 200 : 201 },
    );
  } catch (error) {
    await Promise.all(uploaded.map(deleteFile));
    if (error instanceof TypeError)
      return fail("Invalid PDF or cover. Please check the files.");
    console.error("Volume save failed", error.name);
    return fail("Could not save volume. Check the files and try again.", 500);
  } finally {
    if (typeof pending === "string" && pending.startsWith("pending/"))
      await removeObject(pending);
  }
}
