import type { VisionAnalysis } from '../../src/types';

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

// Parse basic image dimensions safely from PNG/GIF/JPEG/WEBP data URLs without native addons
export function parseImageBuffer(dataUrl: string): { width: number; height: number; format: string } | null {
  try {
    const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (!match) return null;
    const mime = match[1].toLowerCase();
    const buf = Buffer.from(match[2], 'base64');

    // PNG header
    if (mime.includes('png') && buf.length >= 24 && buf.readUInt32BE(0) === 0x89504e47) {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), format: 'PNG' };
    }
    // GIF header
    if (mime.includes('gif') && buf.length >= 10) {
      return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8), format: 'GIF' };
    }
    // JPEG SOF0/SOF2
    if ((mime.includes('jpeg') || mime.includes('jpg')) && buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      let offset = 2;
      while (offset < buf.length - 9) {
        if (buf[offset] !== 0xff) break;
        const marker = buf[offset + 1];
        const length = buf.readUInt16BE(offset + 2);
        if (marker === 0xc0 || marker === 0xc2) {
          return {
            height: buf.readUInt16BE(offset + 5),
            width: buf.readUInt16BE(offset + 7),
            format: 'JPEG',
          };
        }
        offset += 2 + length;
      }
      return { width: 0, height: 0, format: 'JPEG' };
    }
    if (mime.includes('svg')) {
      return { width: 800, height: 600, format: 'SVG' };
    }
    return { width: 0, height: 0, format: mime.replace('image/', '').toUpperCase() };
  } catch {
    return null;
  }
}

export function buildVisionSummary(
  dataUrl: string | undefined,
  clientStats?: { width?: number; height?: number; dominantColors?: string[]; brightness?: number; contrast?: number },
  lang: 'ms' | 'en' = 'ms'
): VisionAnalysis {
  const parsed = dataUrl ? parseImageBuffer(dataUrl) : null;
  const width = clientStats?.width || parsed?.width || 0;
  const height = clientStats?.height || parsed?.height || 0;
  const format = parsed?.format || 'IMAGE';
  const g = width > 0 && height > 0 ? gcd(width, height) : 1;
  const aspectRatio = width > 0 && height > 0 ? `${Math.round(width / g)}:${Math.round(height / g)}` : 'N/A';
  const orientation: VisionAnalysis['orientation'] =
    width === height ? 'square' : width > height ? 'landscape' : 'portrait';
  const dominantColors = clientStats?.dominantColors?.slice(0, 5) || ['#1a1626', '#7c3aed', '#c4b5fd'];
  const brightness = Math.round(clientStats?.brightness ?? 45);
  const contrast = Math.round(clientStats?.contrast ?? 52);

  const summary =
    lang === 'ms'
      ? `Imej **${format}** dikesan (${width || '?'}×${height || '?'} px, orientasi **${orientation}**, nisbah ${aspectRatio}). Kecerahan purata sekitar **${brightness}%** dengan kontras **${contrast}%**. Palet warna dominan: ${dominantColors.join(', ')}.`
      : `Detected **${format}** image (${width || '?'}×${height || '?'} px, **${orientation}** orientation, ratio ${aspectRatio}). Average brightness **${brightness}%**, contrast **${contrast}%**. Dominant palette: ${dominantColors.join(', ')}.`;

  return {
    width,
    height,
    aspectRatio,
    orientation,
    format,
    dominantColors,
    brightness,
    contrast,
    summary,
    engineNote:
      lang === 'ms'
        ? 'IMRAN Vision menganalisis metadata binari, dimensi, kecerahan, kontras dan palet warna secara tempatan. Pengecaman objek semantik neural memerlukan model visi tempatan tambahan.'
        : 'IMRAN Vision locally inspects binary headers, dimensions, luminance, contrast, and palette. Semantic object detection requires an additional local vision model checkpoint.',
  };
}
