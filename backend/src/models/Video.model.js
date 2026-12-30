import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      default: "",
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    videoFileId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    youtubeUrl: {
      type: String,
      default: "",
    },

    thumbnailFileId: {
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

    // Multiple category songs can belong to one video/content.
    songs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Song",
      },
    ],
  },
  {
    timestamps: true,
  }
);

videoSchema.pre("validate", function () {
  if (!this.videoFileId && !this.youtubeUrl) {
    this.invalidate(
      "videoFileId",
      "A video file or YouTube URL is required"
    );
  }
});

videoSchema.index({ category: 1, isPublished: 1 });

export default mongoose.model("Video", videoSchema);