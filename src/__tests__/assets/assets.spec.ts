import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { ICON_SIZE, PREVIEW_SIZE } from '#constants';
import { monogramDrawing } from '#drawings';

const read = (name: string): Buffer => readFileSync(new URL(`../../assets/${name}`, import.meta.url));

/** The chunks of a WebP: the picture, and whatever else the file carries. */
const webpChunks = (file: Buffer): Map<string, Buffer> => {
  const chunks = new Map<string, Buffer>();
  for (let at = 12; at < file.length;) {
    const size = file.readUInt32LE(at + 4);
    chunks.set(file.toString('latin1', at, at + 4), file.subarray(at + 8, at + 8 + size));
    at += 8 + size + (size % 2);
  }
  return chunks;
};

/** The chunks of a PNG: the picture, and whatever else the file carries. */
const pngChunks = (file: Buffer): Map<string, Buffer> => {
  const chunks = new Map<string, Buffer>();
  for (let at = 8; at < file.length;) {
    const size = file.readUInt32BE(at);
    chunks.set(file.toString('latin1', at + 4, at + 8), file.subarray(at + 8, at + 8 + size));
    // Between a chunk and the next there is the check of the first, four bytes long.
    at += 12 + size;
  }
  return chunks;
};

/** The segments of a JPEG up to the picture: the marker of each one, and what it holds. */
const jpegSegments = (file: Buffer): Map<number, Buffer> => {
  const segments = new Map<number, Buffer>();
  for (let at = 2; file[at + 1] !== 0xda; at += 2 + file.readUInt16BE(at + 2)) {
    segments.set(file[at + 1] ?? 0, file.subarray(at + 4, at + 2 + file.readUInt16BE(at + 2)));
  }
  return segments;
};

describe('Given the portrait', () => {
  const file = read('portrait.webp');
  const chunks = webpChunks(file);

  it('Then it is the size the page says, and clear around the person', () => {
    const canvas = chunks.get('VP8X');

    expect(file.toString('latin1', 0, 4) + file.toString('latin1', 8, 12)).toBe('RIFFWEBP');
    expect([canvas?.readUIntLE(4, 3), canvas?.readUIntLE(7, 3)]).toEqual([949, 1312]);
    expect(chunks.has('ALPH') || chunks.has('VP8L')).toBe(true);
  });

  it('Then it carries nothing but the picture and its colour profile: no place, no date, no camera', () => {
    expect([...chunks.keys()].filter(name => !['VP8X', 'ICCP', 'ALPH', 'VP8 ', 'VP8L'].includes(name))).toEqual([]);
  });
});

describe('Given the picture that a link to the page shows', () => {
  const file = read('preview.jpg');
  const segments = jpegSegments(file);

  it('Then it is the size the page says', () => {
    const frame = segments.get(0xc0) ?? segments.get(0xc2);

    expect({ width: frame?.readUInt16BE(3), height: frame?.readUInt16BE(1) }).toEqual(PREVIEW_SIZE);
  });

  it('Then it carries nothing but the picture and its colour profile', () => {
    const [app1, app13, comment] = [0xe1, 0xed, 0xfe];

    expect(segments.size).toBeGreaterThan(3);
    expect([...segments.keys()].filter(marker => [app1, app13, comment].includes(marker))).toEqual([]);
  });
});

describe('Given the icon', () => {
  it('Then it draws the same monogram as the page', () => {
    const [, monogram] = / d="([^"]+)"/.exec(monogramDrawing()) ?? [];

    expect(monogram).toBeDefined();
    expect(read('icon.svg').toString()).toContain(` d="${monogram}"`);
  });

  it('Then its picture is the size the page says, and has no clear corners, which a phone would paint black', () => {
    const header = pngChunks(read('icon.png')).get('IHDR');
    const trueColour = 2;

    expect({ width: header?.readUInt32BE(0), height: header?.readUInt32BE(4) }).toEqual(ICON_SIZE);
    expect(header?.readUInt8(9)).toBe(trueColour);
  });

  it('Then its picture carries nothing else', () => {
    const chunks = [...pngChunks(read('icon.png')).keys()];

    expect(chunks.filter(name => !['IHDR', 'sRGB', 'IDAT', 'IEND'].includes(name))).toEqual([]);
  });
});
