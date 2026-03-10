import mongoose from "mongoose";

const PageSchema = new mongoose.Schema(
  {
    volumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Volume",
      required: true,
    },
    pageNumber: {
      type: Number,
      required: true,
    },
    imageUrl: {
      type: String, // Cloudinary URL
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Page ||
  mongoose.model("Page", PageSchema);
