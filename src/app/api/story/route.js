import { connectDB } from "@/lib/mongodb";
import Story from "@/models/Story";
import Volume from "@/models/Volume";

// ==============================
// CREATE STORY
// ==============================
export async function POST(req) {
  try {
    await connectDB();

    const body = await req.json();

    // Validate required fields
    if (!body.title || !body.author) {
      return Response.json(
        { error: "Title and author are required" },
        { status: 400 }
      );
    }

    // Get the last story to generate next ID
    const lastStory = await Story.findOne().sort({ createdAt: -1 });

    let newStoryId = "ST001";

    if (lastStory && lastStory.storyId) {
      const lastNumber = parseInt(lastStory.storyId.replace("ST", ""));
      if (!isNaN(lastNumber)) {
        const nextNumber = lastNumber + 1;
        newStoryId = `ST${String(nextNumber).padStart(3, "0")}`;
      }
    }

    // Create the story
    const story = await Story.create({
      storyId: newStoryId,
      title: body.title,
      author: body.author,
      description: body.description || "",
      status: body.status || "ongoing",
    });

    return Response.json({ 
      success: true,
      story 
    }, { status: 201 });

  } catch (error) {
    console.error("Error creating story:", error);
    return Response.json(
      { error: "Failed to create story" },
      { status: 500 }
    );
  }
}

// ==============================
// GET STORY / STORIES / NEXT ID
// ==============================
export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const storyId = searchParams.get("storyId");
    const next = searchParams.get("next");

    // GET NEXT STORY ID
    if (next === "true") {
      const lastStory = await Story.findOne().sort({ createdAt: -1 });

      let nextId = "ST001";

      if (lastStory && lastStory.storyId) {
        const lastNumber = parseInt(lastStory.storyId.replace("ST", ""));
        if (!isNaN(lastNumber)) {
          const nextNumber = lastNumber + 1;
          nextId = `ST${String(nextNumber).padStart(3, "0")}`;
        }
      }

      return Response.json({ nextId });
    }

    // GET SINGLE STORY
    if (storyId) {
      const story = await Story.findOne({ storyId });

      if (!story) {
        return Response.json(
          { error: "Story not found" },
          { status: 404 }
        );
      }

      return Response.json({ story });
    }

    // GET ALL STORIES
    const stories = await Story.find().sort({ createdAt: -1 });

    return Response.json({ stories });

  } catch (error) {
    console.error("Error fetching stories:", error);
    return Response.json(
      { error: "Failed to fetch stories" },
      { status: 500 }
    );
  }
}

// ==============================
// UPDATE STORY
// ==============================
export async function PUT(req) {
  try {
    await connectDB();

    const body = await req.json();

    // Validate required fields
    if (!body.storyId) {
      return Response.json(
        { error: "Story ID is required" },
        { status: 400 }
      );
    }

    if (!body.title || !body.author) {
      return Response.json(
        { error: "Title and author are required" },
        { status: 400 }
      );
    }

    const updated = await Story.findOneAndUpdate(
      { storyId: body.storyId },
      {
        title: body.title,
        author: body.author,
        description: body.description || "",
        status: body.status || "ongoing",
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return Response.json(
        { error: "Story not found" },
        { status: 404 }
      );
    }

    return Response.json({ 
      success: true,
      story: updated 
    });

  } catch (error) {
    console.error("Error updating story:", error);
    return Response.json(
      { error: "Failed to update story" },
      { status: 500 }
    );
  }
}

// ==============================
// DELETE STORY (WITH CASCADE DELETE)
// ==============================
export async function DELETE(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const storyId = searchParams.get("storyId");

    if (!storyId) {
      return Response.json(
        { error: "storyId is required" },
        { status: 400 }
      );
    }

    // First, find the story to get its ObjectId
    const story = await Story.findOne({ storyId });
    
    if (!story) {
      return Response.json(
        { error: "Story not found" },
        { status: 404 }
      );
    }

    // Delete all volumes associated with this story (using ObjectId)
    const volumeDeleteResult = await Volume.deleteMany({ storyId: story._id });
    
    console.log(`Deleted ${volumeDeleteResult.deletedCount} volumes for story ${storyId}`);

    // Then delete the story
    const deletedStory = await Story.findOneAndDelete({ storyId });

    return Response.json({
      success: true,
      message: "Story and all associated volumes deleted successfully",
      deletedVolumes: volumeDeleteResult.deletedCount
    });

  } catch (error) {
    console.error("Error deleting story:", error);
    return Response.json(
      { error: "Failed to delete story" },
      { status: 500 }
    );
  }
}