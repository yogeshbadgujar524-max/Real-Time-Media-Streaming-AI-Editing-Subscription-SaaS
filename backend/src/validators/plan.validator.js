import { z } from "zod";

export const createPlanSchema = z.object({
  name: z.enum(["monthly", "yearly"]),
  price: z.coerce.number().min(0),
  durationDays: z.coerce.number().int().positive(),
  description: z.string().trim().max(500).optional().default(""),
  features: z.array(z.string().trim().min(1)).default([]),
  isActive: z.coerce.boolean().optional().default(true),
});

export const updatePlanSchema = createPlanSchema.partial();