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

    order: { type: Number, min: 1 },
    title: {
      type: String,
      required: true,
    },

    description: { type: String, trim: true, default: "" },

    coverImage: {
      type: String, // Cloudinary URL
      required: true,
    },

    pdfUrl: {
      type: String,
      trim: true,
      required: true,
    },
  },
  { timestamps: true },
);

export default mongoose.models.Volume || mongoose.model("Volume", VolumeSchema);
