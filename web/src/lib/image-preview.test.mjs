import { IMAGE_PREVIEW_MAX_BYTES, imagePreviewType, workspaceAttachmentPath } from "./image-preview.ts";
import assert from "node:assert/strict";
import test from "node:test";

test("imagePreviewType picks a fixed raster MIME type from the file extension", () => {
  assert.equal(imagePreviewType("uploads/shot.PNG"), "image/png");
  assert.equal(imagePreviewType("uploads/photo.jpeg"), "image/jpeg");
  assert.equal(imagePreviewType("uploads/photo.jpg"), "image/jpeg");
  assert.equal(imagePreviewType("uploads/anim.gif"), "image/gif");
  assert.equal(imagePreviewType("uploads/shot.webp"), "image/webp");
  assert.equal(imagePreviewType("uploads/shot.avif"), "image/avif");
  assert.equal(imagePreviewType("uploads/report.pdf"), null);
  assert.equal(imagePreviewType("uploads/report.txt"), null);
  assert.equal(imagePreviewType("uploads/.png"), null);
  assert.equal(imagePreviewType("uploads/a.constructor"), null);
  assert.equal(imagePreviewType("uploads/a.__proto__"), null);
});

test("SVG never becomes an inline image attachment", () => {
  assert.equal(imagePreviewType("uploads/logo.svg"), null);
});

test("workspaceAttachmentPath joins the agent working directory and attachment path", () => {
  assert.equal(workspaceAttachmentPath("tasks/7", "uploads/ask-operator-1.png"), "tasks/7/uploads/ask-operator-1.png");
  assert.equal(workspaceAttachmentPath("tasks/7/main", "uploads/shot.png"), "tasks/7/main/uploads/shot.png");
  assert.equal(workspaceAttachmentPath("sessions/conv-12", "uploads/截 图.png"), "sessions/conv-12/uploads/截 图.png");
  assert.equal(workspaceAttachmentPath("tasks/7", "uploads/a..png"), "tasks/7/uploads/a..png");
  assert.equal(IMAGE_PREVIEW_MAX_BYTES, 10 * 1024 * 1024);
});

test("workspaceAttachmentPath refuses paths that could leave the working directory", () => {
  for (const [base, path] of [
    [undefined, "uploads/a.png"],
    ["", "uploads/a.png"],
    ["tasks/7", ""],
    ["tasks/7/", "uploads/a.png"],
    ["tasks//7", "uploads/a.png"],
    ["tasks/../7", "uploads/a.png"],
    [".", "uploads/a.png"],
    ["tasks/7", "/uploads/a.png"],
    ["tasks/7", "uploads/../secret.png"],
    ["tasks/7", "uploads/./a.png"],
    ["tasks/7", "uploads//a.png"],
    ["tasks/7", "uploads\\a.png"],
  ]) {
    assert.equal(workspaceAttachmentPath(base, path), null, `${base} + ${path}`);
  }
});
