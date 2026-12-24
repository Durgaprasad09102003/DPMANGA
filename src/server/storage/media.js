import { deleteFile as deleteCloudinary } from "./cloudinary";
import { removeObject } from "./b2";
export function deleteFile(location) {
  return location?.startsWith("b2://")
    ? removeObject(location.slice(5))
    : deleteCloudinary(location);
}

export function deleteVolumeFiles({ coverImage, pdfUrl }) {
  return Promise.all([deleteFile(coverImage), deleteFile(pdfUrl)]);
}
