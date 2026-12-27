import type { VisionAnalysis } from '../types';

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

// Local browser HTML5 Canvas pixel analysis for genuine IMRAN Vision telemetry
export async function analyzeImageInBrowser(dataUrl: string, formatHint = 'IMAGE'): Promise<VisionAnalysis> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      const sampleW = 64;
      const sampleH = 64;
      const canvas = document.createElement('canvas');
      canvas.width = sampleW;
      canvas.height = sampleH;
      const ctx = canvas.getContext('2d');
      const colorCounts = new Map<string, number>();
      let lumSum = 0;
      let lumSqSum = 0;
      let pixels = 0;

      if (ctx) {
        ctx.drawImage(img, 0, 0, sampleW, sampleH);
        const { data } = ctx.getImageData(0, 0, sampleW, sampleH);
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          lumSum += lum;
          lumSqSum += lum * lum;
          pixels++;
          // Quantize into 32-step palette buckets
          const qr = Math.round(r / 32) * 32;
          const qg = Math.round(g / 32) * 32;
          const qb = Math.round(b / 32) * 32;
          const hex = `#${[qr, qg, qb].map((v) => Math.min(255, v).toString(16).padStart(2, '0')).join('')}`;
          colorCounts.set(hex, (colorCounts.get(hex) || 0) + 1);
        }
      }

      const avgLum = pixels ? lumSum / pixels : 120;
      const variance = pixels ? Math.max(0, lumSqSum / pixels - avgLum * avgLum) : 0;
      const stdDev = Math.sqrt(variance);
      const brightness = Math.round((avgLum / 255) * 100);
      const contrast = Math.min(100, Math.round((stdDev / 96) * 100));
      const dominantColors = Array.from(colorCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([hex]) => hex);

      const g = width > 0 && height > 0 ? gcd(width, height) : 1;
      const aspectRatio = width && height ? `${Math.round(width / g)}:${Math.round(height / g)}` : 'N/A';
      const orientation: VisionAnalysis['orientation'] =
        width === height ? 'square' : width > height ? 'landscape' : 'portrait';

      resolve({
        width,
        height,
        aspectRatio,
        orientation,
        format: formatHint.toUpperCase(),
        dominantColors: dominantColors.length ? dominantColors : ['#14121f', '#7c3aed'],
        brightness,
        contrast,
        summary: `Imej **${formatHint.toUpperCase()}** dianalisis secara tempatan: resolusi **${width}×${height} px** (${orientation}, nisbah ${aspectRatio}), kecerahan purata **${brightness}%**, kontras **${contrast}%**. Palet warna dominan: ${dominantColors.slice(0, 4).join(', ')}.`,
        engineNote: 'IMRAN Vision (lokal) menganalisis dimensi, pencahayaan, kontras dan palet warna sebenar tanpa menghantar gambar ke API AI luar.',
      });
    };
    img.onerror = () => {
      resolve({
        width: 0,
        height: 0,
        aspectRatio: 'N/A',
        orientation: 'square',
        format: formatHint.toUpperCase(),
        dominantColors: ['#14121f', '#7c3aed'],
        brightness: 0,
        contrast: 0,
        summary: `Lampiran imej **${formatHint.toUpperCase()}** diterima, tetapi piksel tidak dapat dibaca oleh kanvas pelayar.`,
        engineNote: 'IMRAN Vision lokal.',
      });
    };
    img.src = dataUrl;
  });
}
