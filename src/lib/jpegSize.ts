/**
 * Width and height of a complete JPEG, or null for anything else (another
 * file type, a cut-off upload). Reads the header only; doesn't decode.
 */
export function jpegSize(bytes: Uint8Array): { width: number; height: number } | null {
  const n = bytes.length;
  if (n < 20 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return null;
  // Cameras may pad the end; the end marker has to be close to it.
  let end = n - 1;
  while (end > n - 64 && !(bytes[end - 1] === 0xff && bytes[end] === 0xd9)) end--;
  if (end <= n - 64 || end < 20) return null;

  let at = 2;
  while (at + 9 < n) {
    if (bytes[at] !== 0xff) return null;
    const marker = bytes[at + 1]!;
    if (marker === 0xff) {
      at++;
      continue;
    }
    const length = (bytes[at + 2]! << 8) | bytes[at + 3]!;
    if (length < 2) return null;
    // Start of frame: C0-CF except C4 (Huffman tables), C8 and CC.
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      const height = (bytes[at + 5]! << 8) | bytes[at + 6]!;
      const width = (bytes[at + 7]! << 8) | bytes[at + 8]!;
      return width > 0 && height > 0 ? { width, height } : null;
    }
    if (marker === 0xda) return null; // picture data before any size
    at += 2 + length;
  }
  return null;
}
