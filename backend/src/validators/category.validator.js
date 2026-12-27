import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(60),

  description: z.string().trim().max(500).optional().default(""),

  displayOrder: z.coerce.number().int().min(0).optional().default(0),

  isPublished: z.coerce.boolean().optional().default(false),
});

export const updateCategorySchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),

  description: z.string().trim().max(500).optional(),

  displayOrder: z.coerce.number().int().min(0).optional(),

  isPublished: z.coerce.boolean().optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field is required",
});