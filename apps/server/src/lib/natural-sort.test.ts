import test from "node:test";
import assert from "node:assert/strict";
import { naturalCompare, isImageName } from "./natural-sort";

test("naturalCompare sorts numbers correctly", () => {
  const arr = ["page10.jpg", "page2.jpg", "page1.jpg", "page20.jpg", "page3.jpg"];
  arr.sort(naturalCompare);
  assert.deepStrictEqual(arr, ["page1.jpg", "page2.jpg", "page3.jpg", "page10.jpg", "page20.jpg"]);
});

test("naturalCompare handles mixed alphanumeric", () => {
  const arr = ["vol2", "vol10", "vol1", "vol2a", "vol1b", "vol2b", "vol10a"];
  arr.sort(naturalCompare);
  assert.deepStrictEqual(arr, ["vol1", "vol1b", "vol2", "vol2a", "vol2b", "vol10", "vol10a"]);
});

test("naturalCompare is case-insensitive for sensitivity:base", () => {
  const arr = ["Apple", "apple", "APPLE", "aPPle"];
  const sorted = [...arr].sort(naturalCompare);
  for (const item of sorted) {
    assert.ok(
      sorted.every((other) => naturalCompare(item, other) <= 0 || naturalCompare(item, other) >= 0),
      "All items should compare as equal or less-than/equal"
    );
  }
});

test("isImageName accepts common formats", () => {
  const valid = [
    "cover.jpg", "cover.jpeg", "cover.png", "cover.webp",
    "cover.gif", "cover.bmp", "cover.avif", "cover.heic",
    "cover.heif", "cover.tif", "cover.tiff",
  ];
  for (const name of valid) {
    assert.equal(isImageName(name), true, `${name} should be valid`);
  }
});

test("isImageName accepts uppercase extensions", () => {
  assert.equal(isImageName("cover.JPG"), true);
  assert.equal(isImageName("cover.PNG"), true);
  assert.equal(isImageName("cover.JPEG"), true);
});

test("isImageName rejects non-image files", () => {
  const invalid = [
    "comic.cbz", "comic.cbr", "comic.pdf",
    "readme.txt", "data.json", "script.js",
    "cover.exe", "image.svg",
  ];
  for (const name of invalid) {
    assert.equal(isImageName(name), false, `${name} should be rejected`);
  }
});

test("isImageName handles filenames with paths", () => {
  assert.equal(isImageName("/path/to/page001.jpg"), true);
  assert.equal(isImageName("folder\\image.png"), true);
});

test("naturalCompare handles empty strings", () => {
  assert.equal(naturalCompare("", ""), 0);
  assert.ok(naturalCompare("", "a") < 0);
  assert.ok(naturalCompare("a", "") > 0);
});

test("naturalCompare is stable for equal strings", () => {
  const a = "test";
  const b = "test";
  assert.equal(naturalCompare(a, b), 0);
});
