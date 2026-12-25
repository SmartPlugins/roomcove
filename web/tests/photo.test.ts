import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanJpeg, detectPhotoType } from "../lib/photo.ts";
import { jpeg } from "./jpeg.ts";

const bytes = (text: string) => new Uint8Array(Buffer.from(text, "latin1"));
const contains = (data: Uint8Array, text: string) => Buffer.from(data).includes(text);

test("the file type comes from its bytes", () => {
  assert.equal(detectPhotoType(jpeg()), "jpeg");
  assert.equal(detectPhotoType(bytes("\x89PNG\r\n\x1a\n....")), "png");
  assert.equal(detectPhotoType(bytes("RIFF....WEBPVP8 ")), "webp");
  assert.equal(detectPhotoType(bytes("\0\0\0\x1cftypheic\0\0\0\0mif1heic")), "heic");
  assert.equal(detectPhotoType(bytes("<html><script>")), null);
  assert.equal(detectPhotoType(bytes("")), null);
});

test("metadata, comments and hidden trailing data are removed", () => {
  const photo = cleanJpeg(jpeg({
    extra: [[0xe0, "JFIF\0keep"], [0xe1, "Exif\0\0GPS-secret"], [0xe2, "ICC_PROFILE\0colour"], [0xe2, "MPF\0secret"], [0xed, "Photoshop secret"], [0xfe, "comment secret"]],
    after: "trailing secret",
  }));
  assert.ok(photo);
  assert.deepEqual([photo.width, photo.height], [800, 600]);
  assert.ok(contains(photo.bytes, "JFIF"));
  assert.ok(contains(photo.bytes, "ICC_PROFILE"));
  assert.ok(!contains(photo.bytes, "secret"));
  assert.ok(cleanJpeg(photo.bytes), "the result is still a usable JPEG");
});

test("files that are not usable JPEGs are refused", () => {
  assert.equal(cleanJpeg(bytes("<html><script>alert(1)</script></html>")), null);
  assert.equal(cleanJpeg(bytes("\xff\xd8\xff<script>alert(1)</script>")), null);
  assert.equal(cleanJpeg(jpeg().subarray(0, 25)), null, "cut short");
  assert.equal(cleanJpeg(jpeg({ width: 1601 })), null, "too large");
  assert.equal(cleanJpeg(jpeg({ height: 0 })), null, "no height");
});
