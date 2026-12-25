// Builds small JPEG files for the tests: the right structure, without a real picture.

const segment = (marker: number, content: Uint8Array) => Buffer.concat([Buffer.from([0xff, marker, (content.length + 2) >> 8, (content.length + 2) & 255]), content]);

export function jpeg({ width = 800, height = 600, extra = [] as [number, string][], after = "" } = {}) {
  const frame = Buffer.from([8, height >> 8, height & 255, width >> 8, width & 255, 1, 1, 0x11, 0]);
  return new Uint8Array(
    Buffer.concat([
      Buffer.from([0xff, 0xd8]),
      ...extra.map(([marker, content]) => segment(marker, Buffer.from(content, "latin1"))),
      segment(0xc0, frame),
      segment(0xda, Buffer.from([1, 1, 0, 0, 63, 0])),
      Buffer.from([1, 2, 0xff, 0, 3, 0xff, 0xd9]),
      Buffer.from(after),
    ]),
  );
}
