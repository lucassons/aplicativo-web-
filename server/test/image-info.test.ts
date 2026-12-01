import { describe, expect, it } from 'vitest';
import { detectImage } from '../src/lib/image-info';
import { PNG_1PX } from './helpers';

describe('detecção de imagens', () => {
  it('reconhece PNG e lê as dimensões', () => {
    expect(detectImage(PNG_1PX)).toEqual({ mimeType: 'image/png', extension: 'png', width: 1, height: 1 });
  });

  it('reconhece JPEG com dimensões do segmento SOF', () => {
    const jpeg = Buffer.from([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x02, 0x58, 0x03, 0x20, 0x03, 0x01,
      0x22, 0x00, 0x02, 0x11, 0x01, 0x03, 0x11, 0x01, 0xff, 0xd9,
    ]);
    expect(detectImage(jpeg)).toEqual({ mimeType: 'image/jpeg', extension: 'jpg', width: 800, height: 600 });
  });

  it('reconhece WEBP (VP8X)', () => {
    const buf = Buffer.alloc(30);
    buf.write('RIFF', 0, 'ascii');
    buf.write('WEBP', 8, 'ascii');
    buf.write('VP8X', 12, 'ascii');
    buf.writeUIntLE(1023, 24, 3);
    buf.writeUIntLE(767, 27, 3);
    expect(detectImage(buf)).toEqual({ mimeType: 'image/webp', extension: 'webp', width: 1024, height: 768 });
  });

  it('rejeita arquivos que não são imagens', () => {
    expect(detectImage(Buffer.from('GIF89a................'))).toBeNull();
    expect(detectImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'))).toBeNull();
  });
});
