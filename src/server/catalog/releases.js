import Volume from "@/server/db/models/Volume";
import Story from "@/server/db/models/Story";

// Join before limiting so an orphaned volume cannot displace a published release.
export async function latestReleases() {
  const volumes = await Volume.aggregate([
    { $sort: { createdAt: -1, _id: -1 } },
    {
      $lookup: {
        from: Story.collection.name,
        localField: "storyId",
        foreignField: "_id",
        as: "story",
      },
    },
    { $unwind: "$story" },
    { $limit: 3 },
    {
      $project: {
        title: 1,
        description: 1,
        coverImage: 1,
        createdAt: 1,
        volumeId: 1,
        author: "$story.author",
        authorUrl: "$story.authorUrl",
        storyTitle: "$story.title",
        storyDescription: "$story.description",
        storyId: "$story.storyId",
        hasPdf: { $ne: [{ $ifNull: ["$pdfUrl", ""] }, ""] },
      },
    },
  ]);
  return volumes.map((v) => ({
    ...v,
    _id: String(v._id),
    volumeNumber: Number(v.volumeId.slice(1)),
    release: new Intl.DateTimeFormat("en-US", {
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }).format(v.createdAt),
  }));
}
