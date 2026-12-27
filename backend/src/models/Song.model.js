
import mongoose from "mongoose";

const songSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    artist: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    // Separates category songs from the public songs library.
    songType: {
      type: String,
      enum: ["category", "library"],
      default: "category",
      required: true,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
      validate: {
        validator(value) {
          if (this.songType === "category") {
            return Boolean(value);
          }

          return value === null || value === undefined;
        },
        message: "Category songs require a category; library songs cannot have one.",
      },
    },

    audioFileId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    coverFileId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    accessType: {
      type: String,
      enum: ["free", "premium"],
      default: "free",
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },

    isPublished: {
      type: Boolean,
      default: false,
    },

    duration: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

songSchema.index({ songType: 1, category: 1, isPublished: 1 });
songSchema.index({ songType: 1, accessType: 1, isPublished: 1 });
songSchema.index({ isFeatured: 1, isPublished: 1 });

export default mongoose.model("Song", songSchema);
