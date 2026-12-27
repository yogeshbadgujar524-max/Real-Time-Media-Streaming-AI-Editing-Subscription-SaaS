
import { z } from "zod";

export const createContactSchema = z.object({
  name: z.string().trim().min(2, "Name must contain at least 2 characters").max(60),

  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),

  subject: z.string().trim().min(3, "Subject is required").max(120),

  message: z.string().trim().min(10, "Message must contain at least 10 characters").max(2000),
});
