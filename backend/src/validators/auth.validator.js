import { z } from "zod";

export const registerSchema = z
  .object({
    name: z.string().trim().min(2).max(60),

    username: z
      .string()
      .trim()
      .min(3)
      .max(30)
      .regex(/^[a-zA-Z0-9_]+$/),

    email: z.string().trim().email().toLowerCase(),

    password: z.string().min(8).max(72),

    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1),
});