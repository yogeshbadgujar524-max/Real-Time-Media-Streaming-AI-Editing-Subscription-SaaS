
import mongoose from "mongoose";

const gallerySchema = new mongoose.Schema(
    {
        imageFileId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Media",
            required: true,
            unique: true,
        },

        isPublished: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

gallerySchema.index({ isPublished: 1, createdAt: -1 });

export default mongoose.model("Gallery", gallerySchema);
