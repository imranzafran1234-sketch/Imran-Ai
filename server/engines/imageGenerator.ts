import crypto from 'crypto';
import type { GeneratedImageItem, ImageStyle } from '../../src/types';

// Deterministic seeded PRNG (Mulberry32)
function seededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function detectPalette(prompt: string, rand: () => number): { bg1: string; bg2: string; accent: string; accent2: string; fg: string } {
  const lower = prompt.toLowerCase();
  if (/(biru|laut|ocean|blue|langit|sky|cyber)/.test(lower)) {
    return { bg1: '#070b18', bg2: '#111d3a', accent: '#38bdf8', accent2: '#818cf8', fg: '#e0f2fe' };
  }
  if (/(hijau|hutan|forest|green|alam|nature)/.test(lower)) {
    return { bg1: '#06130e', bg2: '#0f2920', accent: '#34d399', accent2: '#a78bfa', fg: '#ecfdf5' };
  }
  if (/(merah|api|fire|red|senja|sunset|oren|orange)/.test(lower)) {
    return { bg1: '#16080b', bg2: '#2d111a', accent: '#fb7185', accent2: '#f59e0b', fg: '#fff1f2' };
  }
  if (/(emas|gold|mewah|luxury|hitam)/.test(lower)) {
    return { bg1: '#0b0a09', bg2: '#1b1710', accent: '#d9a441', accent2: '#f5e1a4', fg: '#faf7ef' };
  }
  if (/(pink|pastel|comel|cute|anime)/.test(lower)) {
    return { bg1: '#130b1c', bg2: '#251436', accent: '#f472b6', accent2: '#a78bfa', fg: '#fdf2f8' };
  }
  const purples = [
    { bg1: '#09090d', bg2: '#1b1230', accent: '#8b5cf6', accent2: '#c4b5fd', fg: '#f5f3ff' },
    { bg1: '#0a0814', bg2: '#21133b', accent: '#7c3aed', accent2: '#e879f9', fg: '#f3e8ff' },
    { bg1: '#07070c', bg2: '#161124', accent: '#a78bfa', accent2: '#6366f1', fg: '#ede9fe' },
  ];
  return purples[Math.floor(rand() * purples.length)];
}

export function detectImageStyle(prompt: string): ImageStyle {
  const l = prompt.toLowerCase();
  if (/logo|ikon|icon|emblem|jenama|brand/.test(l)) return 'logo';
  if (/anime|manga|chibi|waifu/.test(l)) return 'anime';
  if (/karakter|character|avatar|robot|wira|hero/.test(l)) return 'karakter';
  if (/poster|banner|cover|kulit|flyer/.test(l)) return 'poster';
  if (/produk|product|botol|telefon|gadget|mockup/.test(l)) return 'produk';
  if (/realistik|realistic|foto|photo|gunung|pantai|bandar|landskap|landscape/.test(l)) return 'realistik';
  return 'ilustrasi';
}

// Local Procedural Vector Artwork Engine — zero external image APIs
export function generateProceduralImage(
  prompt: string,
  requestedStyle?: ImageStyle,
  variationIndex = 0,
  chatId?: string
): GeneratedImageItem {
  const style = requestedStyle || detectImageStyle(prompt);
  const hashSeed = crypto
    .createHash('sha256')
    .update(`${prompt}:${style}:${variationIndex}:${Date.now()}`)
    .digest()
    .readUInt32BE(0);
  const rand = seededRandom(hashSeed);
  const p = detectPalette(prompt, rand);
  const width = style === 'poster' ? 600 : 800;
  const height = style === 'poster' ? 800 : 600;
  const titleText = escapeXml(prompt.replace(/^(lukis|jana|buat|cipta|draw|generate|create)\s+(gambar|imej|logo|poster|image)?\s*/i, '').trim().slice(0, 34) || 'IMRAN ART');
  const cx = width / 2;
  const cy = height / 2;

  let artwork = '';

  if (style === 'logo') {
    const rOuter = 135 + rand() * 35;
    const rInner = 65 + rand() * 20;
    const sides = [3, 4, 6, 8][Math.floor(rand() * 4)];
    const pts = Array.from({ length: sides }, (_, i) => {
      const ang = (Math.PI * 2 * i) / sides - Math.PI / 2;
      return `${(cx + Math.cos(ang) * rOuter).toFixed(1)},${(cy - 20 + Math.sin(ang) * rOuter).toFixed(1)}`;
    }).join(' ');
    const initial = escapeXml((titleText[0] || 'I').toUpperCase());
    artwork = `
      <circle cx="${cx}" cy="${cy - 20}" r="${rOuter + 28}" fill="none" stroke="${p.accent2}" stroke-opacity="0.2" stroke-width="1.5"/>
      <polygon points="${pts}" fill="url(#g2)" fill-opacity="0.18" stroke="url(#g2)" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="${cx}" cy="${cy - 20}" r="${rInner}" fill="url(#g2)"/>
      <text x="${cx}" y="${cy + 6}" text-anchor="middle" fill="#09090d" font-family="Outfit, sans-serif" font-weight="700" font-size="82">${initial}</text>
      <text x="${cx}" y="${height - 86}" text-anchor="middle" fill="${p.fg}" font-family="Outfit, sans-serif" font-weight="600" font-size="30" letter-spacing="3">${titleText.toUpperCase().slice(0, 22)}</text>
    `;
  } else if (style === 'poster') {
    const stripes = Array.from({ length: 8 }, (_, i) => {
      const y = 90 + i * 74;
      const op = (0.06 + rand() * 0.14).toFixed(2);
      return `<rect x="48" y="${y}" width="${width - 96}" height="${2 + rand() * 14}" rx="4" fill="${i % 2 === 0 ? p.accent : p.accent2}" fill-opacity="${op}"/>`;
    }).join('');
    artwork = `
      ${stripes}
      <circle cx="${cx}" cy="310" r="158" fill="url(#g2)" fill-opacity="0.28"/>
      <circle cx="${cx}" cy="310" r="108" fill="none" stroke="${p.accent2}" stroke-width="2" stroke-dasharray="10 8"/>
      <polygon points="${cx},190 ${cx + 96},360 ${cx - 96},360" fill="url(#g2)" fill-opacity="0.82"/>
      <text x="56" y="610" fill="${p.fg}" font-family="Outfit, sans-serif" font-weight="700" font-size="42">${titleText.slice(0, 20)}</text>
      <text x="56" y="655" fill="${p.accent2}" font-family="DM Sans, sans-serif" font-size="20">IMRAN Procedural Poster Studio</text>
      <line x1="56" y1="690" x2="${width - 56}" y2="690" stroke="${p.accent2}" stroke-opacity="0.35"/>
      <text x="56" y="726" fill="${p.fg}" fill-opacity="0.65" font-family="JetBrains Mono, monospace" font-size="14">SEED ${hashSeed}</text>
    `;
  } else if (style === 'karakter' || style === 'anime') {
    const hair = p.accent;
    const hair2 = p.accent2;
    artwork = `
      <circle cx="${cx}" cy="${cy - 30}" r="210" fill="url(#g2)" fill-opacity="0.16"/>
      ${Array.from({ length: 18 }, (_, i) => {
        const x = rand() * width;
        const y = rand() * height;
        const r = 1.5 + rand() * 3.5;
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${p.accent2}" fill-opacity="${(0.25 + rand() * 0.5).toFixed(2)}"/>`;
      }).join('')}
      <!-- Stylized character silhouette -->
      <path d="M${cx - 115} ${cy + 20} Q${cx} ${cy - 220} ${cx + 115} ${cy + 20} L${cx + 135} ${cy + 145} Q${cx} ${cy + 100} ${cx - 135} ${cy + 145} Z" fill="${hair}"/>
      <ellipse cx="${cx}" cy="${cy - 10}" rx="84" ry="96" fill="#f3e5dc"/>
      <!-- Bangs -->
      <path d="M${cx - 92} ${cy - 30} Q${cx - 50} ${cy - 132} ${cx} ${cy - 116} Q${cx + 55} ${cy - 132} ${cx + 94} ${cy - 26} Q${cx + 42} ${cy - 68} ${cx + 10} ${cy - 28} Q${cx - 22} ${cy - 76} ${cx - 52} ${cy - 24} Z" fill="${hair2}"/>
      <!-- Eyes -->
      <ellipse cx="${cx - 32}" cy="${cy - 4}" rx="${style === 'anime' ? 15 : 10}" ry="${style === 'anime' ? 20 : 12}" fill="#1a112b"/>
      <ellipse cx="${cx + 32}" cy="${cy - 4}" rx="${style === 'anime' ? 15 : 10}" ry="${style === 'anime' ? 20 : 12}" fill="#1a112b"/>
      <circle cx="${cx - 28}" cy="${cy - 10}" r="5" fill="#ffffff"/>
      <circle cx="${cx + 36}" cy="${cy - 10}" r="5" fill="#ffffff"/>
      <path d="M${cx - 18} ${cy + 36} Q${cx} ${cy + 48} ${cx + 18} ${cy + 36}" stroke="#7c4a55" stroke-width="3" fill="none" stroke-linecap="round"/>
      <!-- Jacket -->
      <path d="M${cx - 140} ${height} L${cx - 90} ${cy + 98} L${cx} ${cy + 132} L${cx + 90} ${cy + 98} L${cx + 140} ${height} Z" fill="#171426" stroke="${p.accent2}" stroke-width="2"/>
    `;
  } else if (style === 'produk') {
    artwork = `
      <ellipse cx="${cx}" cy="${cy + 140}" rx="200" ry="38" fill="#000000" fill-opacity="0.55"/>
      <ellipse cx="${cx}" cy="${cy + 138}" rx="170" ry="26" fill="none" stroke="${p.accent2}" stroke-opacity="0.35"/>
      <rect x="${cx - 90}" y="${cy - 150}" width="180" height="280" rx="28" fill="url(#g2)" fill-opacity="0.22" stroke="${p.accent2}" stroke-width="2.5"/>
      <rect x="${cx - 72}" y="${cy - 130}" width="144" height="218" rx="18" fill="#0c0b14"/>
      <circle cx="${cx}" cy="${cy - 30}" r="42" fill="url(#g2)"/>
      <circle cx="${cx}" cy="${cy - 30}" r="20" fill="#0c0b14"/>
      <text x="${cx}" y="${cy + 62}" text-anchor="middle" fill="${p.fg}" font-family="Outfit, sans-serif" font-weight="600" font-size="16">${titleText.slice(0, 14)}</text>
    `;
  } else {
    // Realistik layered horizon / Ilustrasi geometric scene
    const sunX = 240 + rand() * 320;
    const sunY = 175 + rand() * 85;
    const ridge1 = `M0,${height} L0,360 Q180,${260 + rand() * 80} 400,${330 + rand() * 50} T800,${310 + rand() * 70} L800,${height} Z`;
    const ridge2 = `M0,${height} L0,430 Q220,${360 + rand() * 50} 460,${415 + rand() * 40} T800,${390 + rand() * 60} L800,${height} Z`;
    const stars = Array.from({ length: 28 }, () => {
      const sx = rand() * width;
      const sy = rand() * 290;
      return `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${(0.8 + rand() * 2.1).toFixed(1)}" fill="${p.fg}" fill-opacity="${(0.25 + rand() * 0.65).toFixed(2)}"/>`;
    }).join('');
    artwork = `
      ${stars}
      <circle cx="${sunX.toFixed(1)}" cy="${sunY.toFixed(1)}" r="88" fill="url(#g2)" fill-opacity="0.28"/>
      <circle cx="${sunX.toFixed(1)}" cy="${sunY.toFixed(1)}" r="54" fill="url(#g2)"/>
      <path d="${ridge1}" fill="${p.accent}" fill-opacity="0.28"/>
      <path d="${ridge2}" fill="${p.bg2}" stroke="${p.accent2}" stroke-opacity="0.35" stroke-width="1.5"/>
      <text x="38" y="${height - 34}" fill="${p.fg}" fill-opacity="0.82" font-family="Outfit, sans-serif" font-weight="600" font-size="22">${titleText}</text>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${p.bg1}"/>
        <stop offset="100%" stop-color="${p.bg2}"/>
      </linearGradient>
      <linearGradient id="g2" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${p.accent}"/>
        <stop offset="100%" stop-color="${p.accent2}"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#bg)"/>
    ${artwork}
  </svg>`;

  const svgDataUrl = `data:image/svg+xml;base64,${Buffer.from(svg, 'utf8').toString('base64')}`;

  return {
    id: crypto.randomUUID(),
    prompt,
    style,
    svgDataUrl,
    width,
    height,
    seed: hashSeed,
    createdAt: new Date().toISOString(),
    source: 'generated',
    chatId,
    engineNote:
      'Dihasilkan oleh IMRAN Procedural Vector Engine (lokal, tanpa API penjana imej luar). Model difusi fotorealistik tempatan memerlukan GPU khusus dan belum dipasang.',
  };
}
