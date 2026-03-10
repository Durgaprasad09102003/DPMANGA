import mongoose from "mongoose";

const StorySchema = new mongoose.Schema(
  { storyId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
    },
    author: String,
    description: String,
    status: {
      type: String,
      enum: ["ongoing", "completed"],
      default: "ongoing",
    },
  },
  { timestamps: true }
);

export default mongoose.models.Story ||
  mongoose.model("Story", StorySchema);
