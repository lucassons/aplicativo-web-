/**
 * Detecta o tipo real de uma imagem pelos "magic bytes" (não confia na extensão
 * nem no Content-Type enviado) e lê largura/altura do cabeçalho.
 */
export type ImageMime = 'image/png' | 'image/jpeg' | 'image/webp';

export interface ImageInfo {
  mime: ImageMime;
  ext: 'png' | 'jpg' | 'webp';
  width: number | null;
  height: number | null;
}

export function detectImage(buf: Uint8Array): ImageInfo | null {
  if (buf.length < 16) return null;
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);

  // PNG: 89 50 4E 47 0D 0A 1A 0A, IHDR em 16..24
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    const ok = buf.length >= 24;
    return {
      mime: 'image/png',
      ext: 'png',
      width: ok ? view.getUint32(16) : null,
      height: ok ? view.getUint32(20) : null,
    };
  }

  // JPEG: FF D8 FF — procura o marcador SOFn
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    let offset = 2;
    let width: number | null = null;
    let height: number | null = null;
    while (offset + 9 < buf.length) {
      if (buf[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = buf[offset + 1]!;
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        offset += 2;
        continue;
      }
      const length = view.getUint16(offset + 2);
      const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isSof) {
        height = view.getUint16(offset + 5);
        width = view.getUint16(offset + 7);
        break;
      }
      if (length < 2) break;
      offset += 2 + length;
    }
    return { mime: 'image/jpeg', ext: 'jpg', width, height };
  }

  // WEBP: "RIFF" .... "WEBP"
  if (
    buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 &&
    buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50
  ) {
    let width: number | null = null;
    let height: number | null = null;
    const chunk = String.fromCharCode(buf[12]!, buf[13]!, buf[14]!, buf[15]!);
    if (chunk === 'VP8X' && buf.length >= 30) {
      width = 1 + (buf[24]! | (buf[25]! << 8) | (buf[26]! << 16));
      height = 1 + (buf[27]! | (buf[28]! << 8) | (buf[29]! << 16));
    } else if (chunk === 'VP8 ' && buf.length >= 30) {
      width = view.getUint16(26, true) & 0x3fff;
      height = view.getUint16(28, true) & 0x3fff;
    } else if (chunk === 'VP8L' && buf.length >= 25) {
      const b0 = buf[21]!, b1 = buf[22]!, b2 = buf[23]!, b3 = buf[24]!;
      width = 1 + (((b1 & 0x3f) << 8) | b0);
      height = 1 + (((b3 & 0xf) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
    }
    return { mime: 'image/webp', ext: 'webp', width, height };
  }

  return null;
}
