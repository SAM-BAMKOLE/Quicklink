import { z } from "zod";
import { RESERVED_SLUGS } from "@/lib/reserved-slugs";

export const createLinkSchema = z.object({
  originalUrl: z.string().url("Enter a valid URL, including https://"),
  password: z.string().min(4, "At least 4 characters").optional().or(z.literal("")),
  shortCode: z
    .string()
    .trim()
    .min(3, "At least 3 characters")
    .max(30, "30 characters max")
    .regex(/^[a-zA-Z0-9-_]+$/, "Only letters, numbers, hyphens, and underscores")
    .refine((val) => !RESERVED_SLUGS.includes(val.toLowerCase()), {
      message: "That code is reserved, try another",
    })
    .optional()
    .or(z.literal("")),
  expiresAt: z.string().datetime().optional().or(z.literal("")),
  title: z.string().max(100).optional(),
});

export const updateLinkSchema = z.object({
  isActive: z.boolean().optional(),
  originalUrl: z.string().url("Enter a valid URL, including https://").optional(),
  title: z.string().max(100).optional().nullable(),
  expiresAt: z.string().datetime().optional().nullable(), // ISO string, or null to clear
  password: z.string().min(4, "At least 4 characters").optional(),
  removePassword: z.boolean().optional(),
});
export type UpdateLinkValues = z.infer<typeof updateLinkSchema>;

export type CreateLinkValues = z.infer<typeof createLinkSchema>;