import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export default cloudinary;

export async function uploadCover(file, storyId, volumeId) {
  if (
    !/^ST[0-9]+$/.test(storyId) ||
    !/^V[0-9]+$/.test(volumeId) ||
    !file?.size ||
    !/^image\/(jpeg|png|webp|gif|avif)$/.test(file.type)
  )
    throw new TypeError("Invalid upload");
  const buffer = Buffer.from(await file.arrayBuffer());
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "manga/" + storyId + "/" + volumeId + "/covers",
          public_id: "cover-" + crypto.randomUUID(),
          resource_type: "image",
          overwrite: false,
        },
        (err, result) => (err ? reject(err) : resolve(result.secure_url)),
      )
      .end(buffer);
  });
}
export async function deleteFile(url) {
  if (!url) return;
  try {
    const parsed = new URL(url);
    const [, cloud, type, delivery, version, ...path] =
      parsed.pathname.split("/");
    const id = path.join("/");
    if (
      parsed.hostname !== "res.cloudinary.com" ||
      cloud !== process.env.CLOUDINARY_CLOUD_NAME ||
      !["image", "raw"].includes(type) ||
      delivery !== "upload" ||
      !/^v\d+$/.test(version) ||
      !/^manga\/ST\d+\/V\d+\/(?:covers\/)?(cover|pdf)-[\w-]+(\.\w+)?$/.test(id)
    )
      return;
    await cloudinary.uploader.destroy(
      type === "raw" ? id : id.replace(/\.\w+$/, ""),
      { resource_type: type },
    );
  } catch {
    console.error("Could not remove old media");
  }
}
