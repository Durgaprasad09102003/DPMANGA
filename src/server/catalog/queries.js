import Volume from "@/server/db/models/Volume";
import Story from "@/server/db/models/Story";
export async function nextStoryId() {
  const last = await Story.findOne({ storyId: /^ST[0-9]+$/ })
    .collation({ locale: "en", numericOrdering: true })
    .sort({ storyId: -1 });
  return (
    "ST" + String(Number(last?.storyId.slice(2) || 0) + 1).padStart(3, "0")
  );
}
// Earlier volumes stored the sequence only in their V01-style code.
export async function volumesFor(storyId) {
  const volumes = await Volume.find({ storyId }).lean();
  for (const v of volumes)
    v.order = Number(v.volumeId.slice(1)) || v.order || 1;
  return volumes.sort((a, b) => a.order - b.order);
}
export async function nextVolume(storyId) {
  const last = await Volume.findOne({ storyId, volumeId: /^V[0-9]+$/ })
    .collation({ locale: "en", numericOrdering: true })
    .sort({ volumeId: -1 });
  const order = Number(last?.volumeId.slice(1) || 0) + 1;
  return { order, volumeId: "V" + String(order).padStart(2, "0") };
}
export async function catalog(filter = {}) {
  const stories = await Story.find(filter).sort({ createdAt: -1 }).lean();
  if (!stories.length) return [];
  const volumes = await volumesFor({ $in: stories.map((s) => s._id) });
  // Group a single volume query by the parent ObjectId, preserving numeric order.
  const groups = new Map();
  for (const v of volumes) {
    const key = String(v.storyId);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(v);
  }
  return stories.map((s) => ({
    ...s,
    volumes: groups.get(String(s._id)) || [],
  }));
}
