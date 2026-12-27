import JSZip from 'jszip';
import type { SkillSecurityReport } from '../../src/types';

const BLOCKED_EXTENSIONS = /\.(exe|dll|so|dylib|bat|cmd|ps1|sh|bin|msi|apk|jar)$/i;
const RISKY_PATTERNS: { pattern: RegExp; label: string }[] = [
  { pattern: /\beval\s*\(/, label: 'Penggunaan eval() dikesan' },
  { pattern: /new\s+Function\s*\(/, label: 'Penggunaan new Function() dikesan' },
  { pattern: /child_process|execSync|spawnSync/, label: 'Akses arahan sistem (child_process) dikesan' },
  { pattern: /rm\s+-rf|del\s+\/f/i, label: 'Arahan pemadaman agresif dikesan' },
  { pattern: /process\.env/, label: 'Cubaan membaca pemboleh ubah persekitaran pelayan' },
  { pattern: /<script[^>]*>/i, label: 'Tag <script> dalam kandungan skill' },
];

// Inspect uploaded ZIP strictly in memory without executing any file
export async function inspectSkillZip(base64Data: string): Promise<{
  files: { path: string; size: number; type: string }[];
  extractedInstructions: string;
  extractedName?: string;
  extractedDescription?: string;
  securityReport: SkillSecurityReport;
}> {
  const buf = Buffer.from(base64Data, 'base64');
  if (buf.length > 5 * 1024 * 1024) {
    throw new Error('Saiz ZIP melebihi had maksimum 5 MB.');
  }
  const zip = await JSZip.loadAsync(buf);
  const warnings: string[] = [];
  const blockedItems: string[] = [];
  const dependencies: string[] = [];
  const files: { path: string; size: number; type: string }[] = [];
  let extractedInstructions = '';
  let extractedName: string | undefined;
  let extractedDescription: string | undefined;
  let scanned = 0;

  const entries = Object.values(zip.files).slice(0, 60);
  for (const entry of entries) {
    if (entry.dir) continue;
    scanned++;

    // Zip-Slip path traversal protection
    if (entry.name.includes('..') || entry.name.startsWith('/') || entry.name.includes('\\')) {
      blockedItems.push(`Laluan tidak selamat (zip-slip): ${entry.name}`);
      continue;
    }

    if (BLOCKED_EXTENSIONS.test(entry.name)) {
      blockedItems.push(`Fail boleh laku disekat: ${entry.name}`);
      continue;
    }

    const isText = /\.(md|txt|json|js|ts|yaml|yml|csv)$/i.test(entry.name);
    let byteLen = 0;

    if (isText) {
      const content = await entry.async('string');
      byteLen = Buffer.byteLength(content, 'utf8');
      if (byteLen > 250_000) {
        warnings.push(`Fail besar (${entry.name}) dilangkau daripada imbasan teks penuh.`);
      } else {
        for (const rule of RISKY_PATTERNS) {
          if (rule.pattern.test(content)) {
            warnings.push(`${entry.name}: ${rule.label}`);
          }
        }
        if (/package\.json$/i.test(entry.name)) {
          try {
            const pkg = JSON.parse(content) as { dependencies?: Record<string, string> };
            if (pkg.dependencies) {
              dependencies.push(...Object.keys(pkg.dependencies).slice(0, 20));
            }
          } catch {
            warnings.push('package.json tidak dapat dibaca sebagai JSON sah.');
          }
        }
        if (/(skill\.md|readme\.md|instructions\.txt|manifest\.json)$/i.test(entry.name)) {
          if (entry.name.toLowerCase().endsWith('.json')) {
            try {
              const m = JSON.parse(content) as { name?: string; description?: string; instructions?: string };
              if (m.name) extractedName = String(m.name).slice(0, 60);
              if (m.description) extractedDescription = String(m.description).slice(0, 240);
              if (m.instructions) extractedInstructions = String(m.instructions).slice(0, 2000);
            } catch {
              warnings.push('Fail manifest JSON tidak sah.');
            }
          } else if (!extractedInstructions) {
            extractedInstructions = content.slice(0, 2000);
          }
        }
      }
    } else {
      const data = await entry.async('uint8array');
      byteLen = data.length;
    }

    files.push({
      path: entry.name.slice(0, 120),
      size: byteLen,
      type: entry.name.split('.').pop()?.toLowerCase() || 'unknown',
    });
  }

  const score = Math.max(0, 100 - blockedItems.length * 40 - warnings.length * 12);
  const safe = blockedItems.length === 0;

  return {
    files,
    extractedInstructions,
    extractedName,
    extractedDescription,
    securityReport: {
      safe,
      score,
      filesScanned: scanned,
      warnings,
      blockedItems,
      dependencies,
      scannedAt: new Date().toISOString(),
    },
  };
}
