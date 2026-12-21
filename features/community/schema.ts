import { z } from "zod";
import { POST_TYPES, REPORT_REASONS } from "./community-store";

const postTypeIds = POST_TYPES.map((t) => t.id) as [string, ...string[]];
const reasonIds = REPORT_REASONS.map((r) => r.id) as [string, ...string[]];

export const postSchema = z
  .object({
    type: z.enum(postTypeIds, { error: "Choose a post type" }),
    title: z.string().trim().min(3, "Give it a title of at least 3 characters").max(120, "Keep the title under 120 characters"),
    body: z.string().trim().min(1, "Write something").max(2000, "Keep it under 2000 characters"),
    cityId: z.string().min(1, "Choose a city"),
    eventDate: z
      .string()
      .transform((v) => (v === "" ? undefined : v))
      .pipe(z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a valid date").optional())
      .optional(),
  })
  .refine((v) => v.type !== "event" || Boolean(v.eventDate), { path: ["eventDate"], message: "Events need a date" });

export const commentSchema = z.object({ text: z.string().trim().min(1, "Write a comment first").max(500, "Keep it under 500 characters") });
export const reportSchema = z.object({ reason: z.enum(reasonIds, { error: "Choose a reason" }) });
