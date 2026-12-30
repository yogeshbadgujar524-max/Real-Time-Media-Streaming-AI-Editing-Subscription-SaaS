import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");

const categorySongSchema = z.object({
  title: z.string().trim().min(2).max(150),

  artist: z.string().trim().min(2).max(100),

  description: z.string().trim().max(1000).optional().default(""),

  audioFileId: objectIdSchema,

  coverFileId: objectIdSchema.nullable().optional().default(null),

  duration: z.coerce.number().min(0).optional().default(0),

  isFeatured: z.boolean().optional().default(false),

  isPublished: z.boolean().optional().default(false),
});

const videoFields = {
  title: z.string().trim().min(2).max(150),

  description: z.string().trim().max(1000).optional().default(""),

  category: objectIdSchema,

  videoFileId: objectIdSchema.nullable().optional().default(null),

  youtubeUrl: z.string().trim().url().optional().default(""),

  thumbnailFileId: objectIdSchema.nullable().optional().default(null),

  accessType: z.enum(["free", "premium"]).default("free"),

  isFeatured: z.boolean().default(false),

  isPublished: z.boolean().default(false),

  // Multiple songs can be submitted with one video.
  songs: z.array(categorySongSchema).optional().default([]),
};

export const createVideoSchema = z
  .object(videoFields)
  .refine(
    (data) => Boolean(data.videoFileId || data.youtubeUrl),
    {
      message: "Provide a video file or YouTube URL",
      path: ["videoFileId"],
    }
  );

export const updateVideoSchema = z
  .object({
    title: videoFields.title.optional(),
    description: videoFields.description.optional(),
    category: videoFields.category.optional(),
    videoFileId: videoFields.videoFileId.optional(),
    youtubeUrl: videoFields.youtubeUrl.optional(),
    thumbnailFileId: videoFields.thumbnailFileId.optional(),
    accessType: videoFields.accessType.optional(),
    isFeatured: videoFields.isFeatured.optional(),
    isPublished: videoFields.isPublished.optional(),

    // On update, these songs are added to the existing video.
    songs: z.array(categorySongSchema).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });