// Lightweight dependency-free animated GIF89a encoder with Bayer 4x4 ordered dithering

const BAYER_4X4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

let cachedPalette: Uint8Array | null = null;
let cachedRgb555Lut: Uint8Array | null = null;

function ensureStudioPalette(): { palette: Uint8Array; lut: Uint8Array } {
  if (cachedPalette && cachedRgb555Lut) {
    return { palette: cachedPalette, lut: cachedRgb555Lut };
  }

  const palette = new Uint8Array(256 * 3);
  const levels = [0, 51, 102, 153, 204, 255];
  let idx = 0;

  // 216-color 6x6x6 RGB cube
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        palette[idx * 3] = levels[r];
        palette[idx * 3 + 1] = levels[g];
        palette[idx * 3 + 2] = levels[b];
        idx++;
      }
    }
  }

  // 40-step smooth grayscale ramp for cinema gradients & shadows
  for (let i = 0; i < 40; i++) {
    const v = Math.round((i * 255) / 39);
    palette[idx * 3] = v;
    palette[idx * 3 + 1] = v;
    palette[idx * 3 + 2] = v;
    idx++;
  }

  // Build RGB555 -> closest palette index lookup table (32,768 entries)
  const lut = new Uint8Array(32768);
  for (let r5 = 0; r5 < 32; r5++) {
    const r = (r5 << 3) | (r5 >> 2);
    for (let g5 = 0; g5 < 32; g5++) {
      const g = (g5 << 3) | (g5 >> 2);
      for (let b5 = 0; b5 < 32; b5++) {
        const b = (b5 << 3) | (b5 >> 2);
        let bestIdx = 0;
        let bestDist = Infinity;
        for (let p = 0; p < 256; p++) {
          const dr = r - palette[p * 3];
          const dg = g - palette[p * 3 + 1];
          const db = b - palette[p * 3 + 2];
          const dist = dr * dr + dg * dg + db * db;
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = p;
          }
        }
        lut[(r5 << 10) | (g5 << 5) | b5] = bestIdx;
      }
    }
  }

  cachedPalette = palette;
  cachedRgb555Lut = lut;
  return { palette, lut };
}

function quantizeFrame(rgba: Uint8ClampedArray, width: number, height: number): Uint8Array {
  const { lut } = ensureStudioPalette();
  const out = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    const rowOff = y * width;
    const bayerRow = (y & 3) * 4;
    for (let x = 0; x < width; x++) {
      const p = (rowOff + x) * 4;
      const d = (BAYER_4X4[bayerRow + (x & 3)] - 7.5) * 1.8;
      const r = Math.max(0, Math.min(255, rgba[p] + d)) >> 3;
      const g = Math.max(0, Math.min(255, rgba[p + 1] + d)) >> 3;
      const b = Math.max(0, Math.min(255, rgba[p + 2] + d)) >> 3;
      out[rowOff + x] = lut[(r << 10) | (g << 5) | b];
    }
  }
  return out;
}

class ByteWriter {
  private buf: number[] = [];

  writeByte(b: number) {
    this.buf.push(b & 0xff);
  }

  writeBytes(bytes: ArrayLike<number>) {
    for (let i = 0; i < bytes.length; i++) {
      this.buf.push(bytes[i] & 0xff);
    }
  }

  writeAscii(str: string) {
    for (let i = 0; i < str.length; i++) {
      this.buf.push(str.charCodeAt(i) & 0xff);
    }
  }

  writeUint16(val: number) {
    this.buf.push(val & 0xff, (val >> 8) & 0xff);
  }

  toUint8Array(): Uint8Array {
    return new Uint8Array(this.buf);
  }
}

function writeLzwImageData(writer: ByteWriter, indices: Uint8Array) {
  const minCodeSize = 8;
  writer.writeByte(minCodeSize);

  const clearCode = 1 << minCodeSize; // 256
  const eoiCode = clearCode + 1; // 257

  const subBlock = new Uint8Array(255);
  let subLen = 0;
  let bitAcc = 0;
  let bitCount = 0;

  const flushSubBlock = () => {
    if (subLen > 0) {
      writer.writeByte(subLen);
      for (let i = 0; i < subLen; i++) {
        writer.writeByte(subBlock[i]);
      }
      subLen = 0;
    }
  };

  const emitCode = (code: number, size: number) => {
    bitAcc |= code << bitCount;
    bitCount += size;
    while (bitCount >= 8) {
      subBlock[subLen++] = bitAcc & 0xff;
      if (subLen === 255) flushSubBlock();
      bitAcc >>= 8;
      bitCount -= 8;
    }
  };

  let codeSize = minCodeSize + 1; // 9
  let nextCode = eoiCode + 1; // 258
  // Int32 hash table: 4096 entries max, key = (prefix << 8) | suffix
  const tableKeys = new Int32Array(8192);
  const tableCodes = new Int16Array(8192);
  tableKeys.fill(-1);

  const resetDictionary = () => {
    tableKeys.fill(-1);
    codeSize = minCodeSize + 1;
    nextCode = eoiCode + 1;
  };

  emitCode(clearCode, codeSize);

  let prefix = indices[0] ?? 0;
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = (prefix << 8) | k;
    let slot = ((prefix << 4) ^ k) & 8191;
    let found = -1;
    while (tableKeys[slot] !== -1) {
      if (tableKeys[slot] === key) {
        found = tableCodes[slot];
        break;
      }
      slot = (slot + 1) & 8191;
    }

    if (found !== -1) {
      prefix = found;
    } else {
      emitCode(prefix, codeSize);
      if (nextCode < 4096) {
        tableKeys[slot] = key;
        tableCodes[slot] = nextCode;
        if (nextCode === 1 << codeSize && codeSize < 12) {
          codeSize++;
        }
        nextCode++;
      } else {
        emitCode(clearCode, codeSize);
        resetDictionary();
      }
      prefix = k;
    }
  }

  emitCode(prefix, codeSize);
  emitCode(eoiCode, codeSize);

  if (bitCount > 0) {
    subBlock[subLen++] = bitAcc & 0xff;
  }
  flushSubBlock();
  writer.writeByte(0); // block terminator
}

export function encodeFramesToGifBlob(
  frames: ImageData[],
  width: number,
  height: number,
  fps = 12
): Blob {
  if (!frames.length) {
    throw new Error('No frames captured for GIF export.');
  }
  const { palette } = ensureStudioPalette();
  const writer = new ByteWriter();
  const delayCs = Math.max(2, Math.round(100 / Math.max(1, fps)));

  // GIF89a Header
  writer.writeAscii('GIF89a');

  // Logical Screen Descriptor
  writer.writeUint16(width);
  writer.writeUint16(height);
  writer.writeByte(0xf7); // Global color table, 8-bit res, 256 colors
  writer.writeByte(0); // Background index
  writer.writeByte(0); // Aspect ratio

  // Global Color Table (256 * 3)
  writer.writeBytes(palette);

  // Netscape 2.0 Application Extension (infinite loop)
  writer.writeBytes([0x21, 0xff, 0x0b]);
  writer.writeAscii('NETSCAPE2.0');
  writer.writeBytes([0x03, 0x01, 0x00, 0x00, 0x00]);

  for (const frame of frames) {
    // Graphic Control Extension
    writer.writeBytes([0x21, 0xf9, 0x04, 0x04]);
    writer.writeUint16(delayCs);
    writer.writeBytes([0x00, 0x00]);

    // Image Descriptor
    writer.writeByte(0x2c);
    writer.writeUint16(0);
    writer.writeUint16(0);
    writer.writeUint16(width);
    writer.writeUint16(height);
    writer.writeByte(0x00);

    const indexed = quantizeFrame(frame.data, width, height);
    writeLzwImageData(writer, indexed);
  }

  // GIF Trailer
  writer.writeByte(0x3b);
  return new Blob([writer.toUint8Array()], { type: 'image/gif' });
}
