import mongoose from "mongoose";

const VolumeSchema = new mongoose.Schema(
  {
    storyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Story",
      required: true,
    },

    volumeId: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    
    title: {
      type: String,
      required: true,
    },

    coverImage: {
      type: String, // Cloudinary URL
      required: true,
    },

    pdfUrl: {
      type: String,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Volume ||
  mongoose.model("Volume", VolumeSchema);
