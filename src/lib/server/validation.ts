import { z } from "zod";
import { POST_VISIBILITIES } from "@/lib/cms";

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const coverImageSchema = z
  .string()
  .trim()
  .max(500, "Cover image URL is too long.")
  .refine(
    (value) => value === "" || /^https?:\/\//i.test(value) || /^\/(?!\/)/.test(value),
    "Use a full https:// image URL or a path starting with /.",
  );

const basePostSchema = z.object({
  title: z.string().max(180, "Title must be 180 characters or fewer.").optional(),
  slug: z.string().max(140, "Slug must be 140 characters or fewer.").optional(),
  description: z.string().max(500, "Excerpt must be 500 characters or fewer.").optional(),
  content: z.string().max(250_000, "This post is too long to save.").optional(),
  category: z.string().max(60, "Category must be 60 characters or fewer.").optional(),
  tags: z
    .array(z.string().max(64, "Each tag must be 64 characters or fewer."))
    .max(24, "Use 24 tags or fewer.")
    .optional(),
  date: z
    .string()
    .refine(isValidDate, "Use a valid publication date (YYYY-MM-DD).")
    .optional(),
  coverImage: coverImageSchema.optional(),
  visibility: z.enum(POST_VISIBILITIES, { message: "Choose draft, public, or private." }).optional(),
  password: z.string().max(200, "Password is too long.").optional(),
});

export const postCreateSchema = basePostSchema.strict();
export type PostCreatePayload = z.infer<typeof postCreateSchema>;

export const postUpdateSchema = basePostSchema.strict();
export type PostUpdatePayload = z.infer<typeof postUpdateSchema>;
