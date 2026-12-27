import { z } from "zod";

const objectIdSchema = z.string().regex(
  /^[0-9a-fA-F]{24}$/,
  "Invalid MongoDB ObjectId"
);

export const createVideoSchema = z.object({
  title: z.string().trim().min(2).max(150),

  description: z.string().trim().max(1000).optional().default(""),

  category: objectIdSchema,

  videoFileId: objectIdSchema.optional(),

  youtubeUrl: z.string().trim().url().optional().default(""),

  thumbnailFileId: objectIdSchema.optional(),

  accessType: z.enum(["free", "premium"]).default("free"),

  isFeatured: z.boolean().default(false),

  isPublished: z.boolean().default(false),
}).refine(
  (data) => Boolean(data.videoFileId || data.youtubeUrl),
  {
    message: "Provide a video file or YouTube URL",
    path: ["videoFileId"],
  }
);

export const updateVideoSchema = createVideoSchema
//   .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });