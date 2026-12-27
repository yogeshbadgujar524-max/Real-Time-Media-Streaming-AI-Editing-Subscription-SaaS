import { z } from "zod";

export const createMockOrderSchema = z.object({
  planId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid plan ID"),
});