// How the workspace file sheet previews a file. The kind comes from the file
// name: /workspace/read returns text (up to 2 MiB) with no type, and images are
// loaded from /workspace/download.

import { imagePreviewType } from "@/lib/image-preview";

export { IMAGE_PREVIEW_MAX_BYTES } from "@/lib/image-preview";

export type WorkspacePreviewKind = "image" | "markdown" | "json" | "markup" | "text";

const MARKDOWN_EXTENSIONS = new Set(["md", "markdown"]);
const JSON_EXTENSIONS = new Set(["json", "jsonl", "ndjson", "har"]);
const MARKUP_EXTENSIONS = new Set(["html", "htm", "xhtml", "xml", "svg"]);

// Above either limit, text is shown as one plain block: no line numbers, no
// highlighting and no rendered markdown. One element per line or per token
// for a file this size would stall the page.
export const HIGHLIGHT_MAX_CHARS = 200_000;
export const HIGHLIGHT_MAX_LINES = 5_000;

function extension(path: string): string {
  const name = path.slice(path.lastIndexOf("/") + 1);
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
}

/** The MIME type to preview path as an image with, or null when it is not a previewable image. */
export function workspaceImageType(path: string): string | null {
  return imagePreviewType(path);
}

export function workspacePreviewKind(path: string): WorkspacePreviewKind {
  const ext = extension(path);
  if (imagePreviewType(path)) return "image";
  if (MARKDOWN_EXTENSIONS.has(ext)) return "markdown";
  if (JSON_EXTENSIONS.has(ext)) return "json";
  if (MARKUP_EXTENSIONS.has(ext)) return "markup";
  return "text";
}

/** Whether text is small enough to show with line numbers, highlighting or rendered markdown. */
export function canHighlight(content: string): boolean {
  if (content.length > HIGHLIGHT_MAX_CHARS) return false;
  let lines = 1;
  for (let i = content.indexOf("\n"); i !== -1; i = content.indexOf("\n", i + 1)) {
    lines++;
    if (lines > HIGHLIGHT_MAX_LINES) return false;
  }
  return true;
}

/** How much of the end of a file over the server's 2 MiB read limit the sheet shows. */
export const TAIL_PREVIEW_BYTES = 256 * 1024;

/**
 * Decodes the end of a file for the tail view, dropping the first line
 * because the cut usually lands inside it. Returns null when the bytes look
 * binary: a NUL byte or invalid UTF-8, the same test /workspace/read uses. A
 * multi-byte character cut off at the very end (a log still being written)
 * is left out rather than counted as invalid.
 */
export function decodeTail(bytes: Uint8Array): string | null {
  if (bytes.includes(0)) return null;
  let start = bytes.indexOf(0x0a) + 1;
  if (start === 0) {
    // One long line: skip only the cut character's continuation bytes.
    while (start < bytes.length && (bytes[start] & 0xc0) === 0x80) start++;
  }
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(start), { stream: true });
  } catch {
    return null;
  }
}
