/** File name for a recording, e.g. "paws-and-think-the-silent-group-member-q1.mp4". */
export function videoFileName(title: string, question: number, mimeType: string) {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  const ext = mimeType.includes("webm") ? "webm" : "mp4";
  return `paws-and-think-${slug}-q${question + 1}.${ext}`;
}

/**
 * Saves a recording outside the app. On phones this opens the share sheet
 * (iPhone: "Save Video" puts it in Photos). Elsewhere it downloads the file.
 * Returns false if the person cancelled.
 */
export async function shareVideo(blob: Blob, name: string): Promise<boolean> {
  const file = new File([blob], name, { type: blob.type || "video/mp4" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return true;
    } catch (e) {
      if ((e as DOMException)?.name === "AbortError") return false;
      // Fall through to a download if sharing fails for another reason.
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return true;
}
