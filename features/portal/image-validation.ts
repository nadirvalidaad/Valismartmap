export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export type ImageCheck = { ok: true } | { ok: false; reason: string };

/** Validates by declared MIME type and size. The photo stays on the device; this protects the browser and future uploads. */
export function validateImage(file: { type: string; size: number }): ImageCheck {
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return { ok: false, reason: "Use a JPEG, PNG or WebP photo." };
  }
  if (file.size === 0) return { ok: false, reason: "That file is empty." };
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, reason: "That photo is larger than 8 MB. Try a smaller one." };
  return { ok: true };
}
