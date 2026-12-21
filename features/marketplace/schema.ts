import { z } from "zod";

export const quoteSchema = z.object({
  title: z.string().trim().min(3, "Give the request a title of at least 3 characters").max(120, "Keep the title under 120 characters"),
  details: z.string().trim().min(10, "Describe what you need in at least 10 characters").max(2000, "Keep it under 2000 characters"),
  budget: z.string().trim().max(60, "Keep the budget note short").optional(),
});
