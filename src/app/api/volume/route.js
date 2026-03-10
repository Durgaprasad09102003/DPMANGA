import { connectDB } from "@/lib/mongodb";
import Volume from "@/models/Volume";
import Story from "@/models/Story";
import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Helper function to upload file to Cloudinary
async function uploadFile(file, storyId, volumeId, fileType) {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  
  // Generate unique ID
  const uniqueId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const publicId = `${storyId}/${volumeId}/${fileType}-${uniqueId}`;

  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      {
        public_id: publicId,
        folder: "manga",
        resource_type: fileType === 'pdf' ? "raw" : "image",
        unique_filename: false,
        overwrite: false,
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result.secure_url);
      }
    ).end(buffer);
  });
}

// Helper function to delete file from Cloudinary
async function deleteFile(url) {
  if (!url) return;
  
  try {
    // Extract public_id from URL
    const parts = url.split('/');
    const filename = parts[parts.length - 1];
    const publicId = `manga/${filename.split('.')[0]}`;
    
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Error deleting file:", error);
  }
}

// ==============================
// CREATE VOLUME
// ==============================
export async function POST(req) {
  try {
    await connectDB();

    const body = await req.json();

    // Validate required fields
    if (!body.storyObjectId || !body.title) {
      return Response.json(
        { error: "storyObjectId and title are required" },
        { status: 400 }
      );
    }

    if (!body.coverImage) {
      return Response.json(
        { error: "coverImage is required" },
        { status: 400 }
      );
    }

    // Verify that the story exists
    const story = await Story.findById(body.storyObjectId);
    if (!story) {
      return Response.json(
        { error: "Story not found" },
        { status: 404 }
      );
    }

    // GET LAST VOLUME FOR THIS SPECIFIC STORY USING OBJECTID
    const lastVolume = await Volume.findOne({ storyId: body.storyObjectId }).sort({
      order: -1,
    });

    // Generate volume ID based on existing volumes for this story
    let volumeId = "V01";
    let order = 1;

    if (lastVolume) {
      const lastNumber = parseInt(lastVolume.volumeId.replace("V", ""));
      if (!isNaN(lastNumber)) {
        const nextNumber = lastNumber + 1;
        volumeId = `V${String(nextNumber).padStart(2, "0")}`;
        order = lastVolume.order + 1;
      }
    }

    // Create the volume with story ObjectId
    const volume = await Volume.create({
      storyId: body.storyObjectId,
      volumeId,
      title: body.title,
      coverImage: body.coverImage,
      pdfUrl: body.pdfUrl || "",
      order,
    });

    return Response.json({ 
      success: true,
      volume 
    }, { status: 201 });

  } catch (error) {
    console.error("Error creating volume:", error);
    return Response.json(
      { error: "Failed to create volume" },
      { status: 500 }
    );
  }
}

// ==============================
// GET VOLUMES / NEXT ID
// ==============================
export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const storyIdentifier = searchParams.get("storyId");
    const next = searchParams.get("next");

    if (!storyIdentifier) {
      return Response.json(
        { error: "storyId is required" },
        { status: 400 }
      );
    }

    // First, find the story to get its ObjectId
    let storyObjectId = storyIdentifier;
    
    if (storyIdentifier.match(/^ST\d{3}$/)) {
      const story = await Story.findOne({ storyId: storyIdentifier });
      if (!story) {
        return Response.json(
          { error: "Story not found" },
          { status: 404 }
        );
      }
      storyObjectId = story._id.toString();
    }

    // GET NEXT VOLUME ID
    if (next === "true") {
      const lastVolume = await Volume.findOne({ storyId: storyObjectId }).sort({
        order: -1,
      });

      let nextId = "V01";

      if (lastVolume && lastVolume.volumeId) {
        const lastNumber = parseInt(lastVolume.volumeId.replace("V", ""));
        if (!isNaN(lastNumber)) {
          const nextNumber = lastNumber + 1;
          nextId = `V${String(nextNumber).padStart(2, "0")}`;
        }
      }

      return Response.json({ nextId });
    }

    // GET ALL VOLUMES
    const volumes = await Volume.find({ storyId: storyObjectId }).sort({ order: 1 });

    return Response.json({ volumes });

  } catch (error) {
    console.error("Error fetching volumes:", error);
    return Response.json(
      { error: "Failed to fetch volumes" },
      { status: 500 }
    );
  }
}

// ==============================
// UPDATE VOLUME (with file support)
// ==============================
export async function PUT(req) {
  try {
    await connectDB();

    const body = await req.json();

    if (!body._id) {
      return Response.json(
        { error: "Volume ID is required" },
        { status: 400 }
      );
    }

    if (!body.title) {
      return Response.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    // Get the existing volume
    const existingVolume = await Volume.findById(body._id);
    if (!existingVolume) {
      return Response.json(
        { error: "Volume not found" },
        { status: 404 }
      );
    }

    // Get the story to get storyId
    const story = await Story.findById(existingVolume.storyId);
    if (!story) {
      return Response.json(
        { error: "Associated story not found" },
        { status: 404 }
      );
    }

    let updateData = {
      title: body.title,
    };

    // Handle cover image update
    if (body.coverFile) {
      // Upload new cover
      const coverUrl = await uploadFile(
        body.coverFile,
        story.storyId,
        existingVolume.volumeId,
        'cover'
      );
      updateData.coverImage = coverUrl;
      
      // Delete old cover
      await deleteFile(existingVolume.coverImage);
    }

    // Handle PDF update
    if (body.removePdf) {
      // Remove PDF
      updateData.pdfUrl = "";
      await deleteFile(existingVolume.pdfUrl);
    } else if (body.pdfFile) {
      // Upload new PDF
      const pdfUrl = await uploadFile(
        body.pdfFile,
        story.storyId,
        existingVolume.volumeId,
        'pdf'
      );
      updateData.pdfUrl = pdfUrl;
      
      // Delete old PDF
      await deleteFile(existingVolume.pdfUrl);
    }

    // Update the volume
    const updated = await Volume.findByIdAndUpdate(
      body._id,
      updateData,
      { new: true, runValidators: true }
    );

    return Response.json({ 
      success: true,
      volume: updated 
    });

  } catch (error) {
    console.error("Error updating volume:", error);
    return Response.json(
      { error: "Failed to update volume" },
      { status: 500 }
    );
  }
}

// ==============================
// DELETE VOLUME
// ==============================
export async function DELETE(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return Response.json(
        { error: "Volume ID is required" },
        { status: 400 }
      );
    }

    // Get the volume to delete its files
    const volume = await Volume.findById(id);
    if (volume) {
      // Delete cover image from Cloudinary
      await deleteFile(volume.coverImage);
      
      // Delete PDF from Cloudinary if exists
      if (volume.pdfUrl) {
        await deleteFile(volume.pdfUrl);
      }
    }

    const deleted = await Volume.findByIdAndDelete(id);

    if (!deleted) {
      return Response.json(
        { error: "Volume not found" },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Volume deleted successfully"
    });

  } catch (error) {
    console.error("Error deleting volume:", error);
    return Response.json(
      { error: "Failed to delete volume" },
      { status: 500 }
    );
  }
}