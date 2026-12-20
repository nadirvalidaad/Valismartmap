import { z } from "zod";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters`)
    .transform((v) => (v === "" ? undefined : v))
    .optional();

/** Validation for business details a user can submit or edit. */
export const businessDetailsSchema = z.object({
  phone: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .pipe(z.string().regex(/^\+?[0-9][0-9\s-]{5,18}[0-9]$/, "Enter a valid phone number, e.g. +91 98xxxxxx").optional())
    .optional(),
  website: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .pipe(
      z
        .string()
        .max(300)
        .refine((v) => /^https?:\/\//i.test(v) && URL.canParse(v), "Enter a full web address starting with http:// or https://")
        .optional(),
    )
    .optional(),
  openingHours: optionalText(200),
  description: optionalText(1000),
});

export const newBusinessSchema = businessDetailsSchema.extend({
  name: z.string().trim().min(1, "Business name is required").max(200, "Keep the name under 200 characters"),
  categorySlug: z.string().min(1, "Choose a category"),
  cityId: z.string().min(1, "Choose a city"),
  locality: optionalText(120),
});

export const claimSchema = z.object({
  claimantName: z.string().trim().min(2, "Enter your name").max(120),
  contact: z.string().trim().min(5, "Enter a phone number or email").max(160),
  note: optionalText(500),
});

export type NewBusinessInput = z.infer<typeof newBusinessSchema>;
export type BusinessDetailsInput = z.infer<typeof businessDetailsSchema>;
export type ClaimInput = z.infer<typeof claimSchema>;

/** Flatten zod issues to { field: message } for form display. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}

export const leadSchema = z.object({
  name: z.string().trim().min(1, "Enter a name").max(120),
  businessName: optionalText(160),
  contact: optionalText(160),
  source: optionalText(80),
});

export const noteSchema = z.object({ text: z.string().trim().min(1, "Write a note first").max(2000) });

export const taskSchema = z.object({
  title: z.string().trim().min(1, "Describe the task").max(160),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a due date"),
});
