
import { z } from "zod";

const objectIdSchema = z.string().regex(
  /^[0-9a-fA-F]{24}$/,
  "Invalid MongoDB ObjectId"
);

const songFields = {
  title: z.string().trim().min(2).max(150),
  artist: z.string().trim().min(2).max(100),
  description: z.string().trim().max(1000).optional().default(""),
  audioFileId: objectIdSchema,
  coverFileId: objectIdSchema.optional(),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(false),
  duration: z.coerce.number().min(0).optional().default(0),
};

// Songs that belong to a category.
// They do not have a Free/Premium selection.
export const createCategorySongSchema = z.object({
  ...songFields,
  category: objectIdSchema,
});

// Standalone songs shown on the public /songs page.
export const createStandaloneSongSchema = z.object({
  ...songFields,
  accessType: z.enum(["free", "premium"]).default("free"),
});

// Keep the existing schema export for compatibility
// with any existing imports.
export const createSongSchema = z.object({
  ...songFields,
  category: objectIdSchema.optional(),
  accessType: z.enum(["free", "premium"]).default("free"),
});

export const updateSongSchema = z.object({
  title: songFields.title.optional(),
  artist: songFields.artist.optional(),
  description: songFields.description.optional(),
  audioFileId: songFields.audioFileId.optional(),
  coverFileId: songFields.coverFileId.nullable().optional(),
  isFeatured: songFields.isFeatured.optional(),
  isPublished: songFields.isPublished.optional(),
  duration: songFields.duration.optional(),
  accessType: z.enum(["free", "premium"]).optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field is required",
});
