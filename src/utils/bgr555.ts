// Precomputed lookup table converting GBA 15-bit BGR555 pixels into little-endian RGBA8888 (0xAABBGGRR).
const BGR555_TO_RGBA32 = new Uint32Array(32768);

for (let c = 0; c < 32768; c++) {
  const r5 = c & 0x1f;
  const g5 = (c >> 5) & 0x1f;
  const b5 = (c >> 10) & 0x1f;
  const r8 = (r5 << 3) | (r5 >> 2);
  const g8 = (g5 << 3) | (g5 >> 2);
  const b8 = (b5 << 3) | (b5 >> 2);
  BGR555_TO_RGBA32[c] = (0xff << 24) | (b8 << 16) | (g8 << 8) | r8;
}

export function blitBgr555ToImageData(src: Uint16Array, imageData: ImageData): void {
  const dst32 = new Uint32Array(imageData.data.buffer, imageData.data.byteOffset, src.length);
  for (let i = 0; i < src.length; i++) {
    dst32[i] = BGR555_TO_RGBA32[src[i] & 0x7fff];
  }
}
