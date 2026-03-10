import cloudinary from "@/lib/cloudinary";

// Generate unique ID for filenames
function generateUniqueId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const publicId = formData.get("publicId"); // Get the publicId from frontend

    if (!file) {
      return Response.json({ error: "No file uploaded" }, { status: 400 });
    }

    if (!publicId) {
      return Response.json({ error: "No publicId provided" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Detect file type
    const isPDF = file.type === "application/pdf";

    // Upload to Cloudinary with unique publicId
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          public_id: publicId, // Use the unique publicId from frontend
          folder: "manga",
          resource_type: isPDF ? "raw" : "image",
          unique_filename: false, // We're providing unique public_id
          overwrite: false, // Prevent overwriting existing files
        },
        (error, res) => {
          if (error) reject(error);
          else resolve(res);
        }
      ).end(buffer);
    });
    
    return Response.json({ 
      success: true,
      url: result.secure_url,
      publicId: result.public_id 
    });
    
  } catch (err) {
    console.error("Cloudinary upload error:", err);
    return Response.json(
      { error: err.message || "Upload failed" },
      { status: 500 }
    );
  }
}