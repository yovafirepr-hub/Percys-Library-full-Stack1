import test from "node:test";
import assert from "node:assert/strict";
import { detectMime } from "./image-utils";

test("detectMime identifies JPEG", () => {
  const buf = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00]);
  assert.equal(detectMime(buf), "image/jpeg");
});

test("detectMime identifies PNG", () => {
  const buf = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
  assert.equal(detectMime(buf), "image/png");
});

test("detectMime identifies WebP", () => {
  const buf = Buffer.from([0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50]);
  assert.equal(detectMime(buf), "image/webp");
});

test("detectMime identifies GIF", () => {
  const buf = Buffer.from([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]);
  assert.equal(detectMime(buf), "image/gif");
});

test("detectMime returns octet-stream for unknown", () => {
  const buf = Buffer.from([0x00, 0x01, 0x02, 0x03, 0x04, 0x05]);
  assert.equal(detectMime(buf), "application/octet-stream");
});

test("detectMime handles empty buffer", () => {
  assert.equal(detectMime(Buffer.alloc(0)), "application/octet-stream");
});

test("detectMime handles short buffer", () => {
  assert.equal(detectMime(Buffer.from([0xff, 0xd8])), "application/octet-stream");
});

test("detectMime handles exact minimum JPEG length", () => {
  const buf = Buffer.from([0xff, 0xd8, 0xff]);
  assert.equal(detectMime(buf), "image/jpeg");
});

test("detectMime handles exact minimum PNG length", () => {
  const buf = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(detectMime(buf), "image/png");
});

test("detectMime handles exact minimum WebP length", () => {
  const buf = Buffer.from([0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50]);
  assert.equal(detectMime(buf), "image/webp");
});
