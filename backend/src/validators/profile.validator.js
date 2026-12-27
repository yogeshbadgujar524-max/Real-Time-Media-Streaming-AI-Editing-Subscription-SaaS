
import { z } from "zod";

export const updateProfileSchema = z.object({
    name: z.string().trim().min(2).max(60).optional(),

    username: z.string()
        .trim()
        .min(3)
        .max(30)
        .regex(
            /^[a-zA-Z0-9_]+$/,
            "Username can only contain letters, numbers and underscores"
        )
        .optional(),

    bio: z.string().trim().max(300).optional(),
}).strict().refine(
    (data) => Object.keys(data).length > 0,
    { message: "Provide at least one profile field to update" }
);

export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "New password must contain at least 8 characters").max(128),
});
