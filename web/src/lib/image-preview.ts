// Shared rules for showing raster images inline. A preview picks the MIME type
// from the file name and uses a fixed raster allow-list; SVG is left out because
// it can carry script and is offered as source text in the workspace instead.

const IMAGE_TYPES = new Map([
  ["png", "image/png"],
  ["jpg", "image/jpeg"],
  ["jpeg", "image/jpeg"],
  ["gif", "image/gif"],
  ["webp", "image/webp"],
  ["bmp", "image/bmp"],
  ["ico", "image/x-icon"],
  ["avif", "image/avif"],
]);

/** Largest image loaded inline; a bigger file stays a plain file card. */
export const IMAGE_PREVIEW_MAX_BYTES = 10 * 1024 * 1024;

function extension(path: string): string {
  const name = path.slice(path.lastIndexOf("/") + 1);
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
}

/** Fixed MIME type for a previewable raster image path, or null when it is not one. */
export function imagePreviewType(path: string): string | null {
  return IMAGE_TYPES.get(extension(path)) ?? null;
}

/**
 * Resolves a transcript attachment's `path` (relative to the agent's working
 * directory, e.g. "uploads/shot.png") against that directory's workspace-relative
 * `base`, ready for the workspace download API. Returns null when either side is
 * not a plain relative path, so a malformed descriptor cannot leave the base.
 */
export function workspaceAttachmentPath(base: string | undefined, path: string): string | null {
  if (!base || !path || path.includes("\\")) return null;
  const segments = [...base.split("/"), ...path.split("/")];
  if (segments.some((part) => part === "" || part === "." || part === "..")) return null;
  return segments.join("/");
}
