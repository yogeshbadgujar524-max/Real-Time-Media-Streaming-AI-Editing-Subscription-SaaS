import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().int().positive().default(5000),

  CLIENT_URL: z.string().url(),

  MONGODB_URI: z
    .string()
    .min(1, "MongoDB URI is required"),

  JWT_SECRET: z
    .string()
    .min(32, "JWT secret must contain at least 32 characters"),

  JWT_EXPIRES_IN: z.string().default("7d"),

  COOKIE_NAME: z.string().default("rf_token"),

  COOKIE_SECURE: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),

  COOKIE_SAME_SITE: z
    .enum(["strict", "lax", "none"])
    .default("lax"),

  MAX_FILE_SIZE: z.coerce
    .number()
    .int()
    .positive()
    .default(104857600),

  RAZORPAY_KEY_ID: z
    .string()
    .min(1, "Razorpay Key ID is required"),

  RAZORPAY_KEY_SECRET: z
    .string()
    .min(1, "Razorpay Key Secret is required"),

  RAZORPAY_WEBHOOK_SECRET: z
    .string()
    .min(1, "Razorpay webhook secret is required"),

    CORS_ORIGINS: z.string().default(""),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error(
    "Environment configuration error:",
    result.error.flatten().fieldErrors
  );

  process.exit(1);
}

export const env = result.data;