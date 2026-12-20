/**
 * OCR provider interface for VALI PORTAL.
 *
 * No OCR provider is connected yet. The app must never pretend otherwise, so
 * the only implementation below reports `connected: false` and returns no
 * text; the user types what the sign says. A real provider (server-side, with
 * explicit user consent before an image leaves the device) can implement this
 * interface later without UI changes.
 */
export interface OcrResult {
  /** Text read from the image, or undefined when nothing was extracted. */
  text?: string;
  /** Provider-reported confidence in [0, 1], if available. */
  confidence?: number;
}

export interface OcrProvider {
  id: string;
  name: string;
  connected: boolean;
  extractText(image: Blob): Promise<OcrResult>;
}

export const manualEntryProvider: OcrProvider = {
  id: "manual",
  name: "Manual entry (no OCR connected)",
  connected: false,
  async extractText() {
    return {};
  },
};
